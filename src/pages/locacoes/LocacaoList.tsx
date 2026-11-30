import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Table } from "../../components/Table";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Select } from "../../components/Select";
import { locacaoService } from "../../service/locacaoService";
import { clienteService } from "../../service/clienteService";
import { veiculoService } from "../../service/veiculoService";
import { modeloService } from "../../service/modeloService";
import type { Locacao, StatusLocacao } from "../../models/Locacao";
import type { Cliente } from "../../models/Cliente";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";

export function LocacaoList() {
    const navigate = useNavigate();

    const [locacoes, setLocacoes] = useState<Locacao[]>([]);
    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
    const [modelos, setModelos] = useState<Modelo[]>([]);

    const [filtroStatus, setFiltroStatus] =
        useState<StatusLocacao | "">("");

    const [filtroCliente, setFiltroCliente] =
        useState<string>("");

    const [erro, setErro] = useState<string>("");
    const [carregando, setCarregando] = useState<boolean>(true);

    useEffect(() => {
        Promise.all([
            locacaoService.listar(),
            clienteService.listar(),
            veiculoService.listar(),
            modeloService.listar()
        ])
            .then(([locacoes, clientes, veiculos, modelos]) => {
                setLocacoes(locacoes);
                setClientes(clientes);
                setVeiculos(veiculos);
                setModelos(modelos);
            })
            .catch(() => {
                setErro("Não foi possível carregar as locações.");
            })
            .finally(() => setCarregando(false));
    }, []);

    function buscarNomeCliente(clienteId: string): string {
        return clientes.find(
            cliente => cliente.id === clienteId
        )?.nome ?? "Cliente não encontrado";
    }

    function buscarNomeVeiculo(veiculoId: string): string {
        const veiculo = veiculos.find(
            veiculo => veiculo.id === veiculoId
        );

        if (!veiculo) {
            return "Veículo não encontrado";
        }

        const modelo = modelos.find(
            modelo => modelo.id === veiculo.modeloId
        );

        return `${veiculo.placa} - ${
            modelo?.nome ?? "Modelo desconhecido"
        }`;
    }

    function formatarData(data: string): string {
        return data.split("-").reverse().join("/");
    }

    function renderizarStatus(status: StatusLocacao) {
        switch (status) {
            case "ABERTA":
                return (
                    <span className="badge bg-primary">
                        Aberta
                    </span>
                );

            case "FINALIZADA":
                return (
                    <span className="badge bg-success">
                        Finalizada
                    </span>
                );

            case "CANCELADA":
                return (
                    <span className="badge bg-danger">
                        Cancelada
                    </span>
                );
        }
    }

    const locacoesFiltradas = locacoes
        .filter(locacao =>
            (!filtroStatus || locacao.status === filtroStatus) &&
            (!filtroCliente || locacao.clienteId === filtroCliente)
        )
        .sort((a, b) =>
            b.dataRetirada.localeCompare(a.dataRetirada)
        );

    function limparFiltros() {
        setFiltroStatus("");
        setFiltroCliente("");
    }

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1 className="mb-0">Locações</h1>

                <Button
                    label="Nova locação"
                    onClick={() => navigate("/locacoes/novo")}
                />
            </div>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {carregando ? (
                <p>Carregando locações...</p>
            ) : !erro && (
                <>
                    <div className="row align-items-center">
                        <div className="col-md-4">
                            <Select
                                label="Filtrar por status"
                                name="filtroStatus"
                                value={filtroStatus}
                                options={[
                                    {
                                        value: "ABERTA",
                                        label: "Aberta"
                                    },
                                    {
                                        value: "FINALIZADA",
                                        label: "Finalizada"
                                    },
                                    {
                                        value: "CANCELADA",
                                        label: "Cancelada"
                                    }
                                ]}
                                onChange={event =>
                                    setFiltroStatus(
                                        event.target.value as StatusLocacao | ""
                                    )
                                }
                            />
                        </div>

                        <div className="col-md-5">
                            <Select
                                label="Filtrar por cliente"
                                name="filtroCliente"
                                value={filtroCliente}
                                options={clientes.map(cliente => ({
                                    value: cliente.id!,
                                    label: cliente.nome
                                }))}
                                onChange={event =>
                                    setFiltroCliente(event.target.value)
                                }
                            />
                        </div>

                        <div className="col-md-auto">
                            <Button
                                label="Limpar filtros"
                                variant="secondary"
                                onClick={limparFiltros}
                            />
                        </div>
                    </div>

                    <Table<Locacao>
                        columns={[
                            {
                                header: "Cliente",
                                render: locacao =>
                                    buscarNomeCliente(locacao.clienteId)
                            },
                            {
                                header: "Veículo",
                                render: locacao =>
                                    buscarNomeVeiculo(locacao.veiculoId)
                            },
                            {
                                header: "Retirada",
                                render: locacao =>
                                    formatarData(locacao.dataRetirada)
                            },
                            {
                                header: "Devolução prevista",
                                render: locacao =>
                                    formatarData(
                                        locacao.dataDevolucaoPrevista
                                    )
                            },
                            {
                                header: "Devolução real",
                                render: locacao =>
                                    locacao.dataDevolucaoReal
                                        ? formatarData(
                                            locacao.dataDevolucaoReal
                                        )
                                        : "-"
                            },
                            {
                                header: "Valor total",
                                render: locacao =>
                                    locacao.valorTotal.toLocaleString(
                                        "pt-BR",
                                        {
                                            style: "currency",
                                            currency: "BRL"
                                        }
                                    )
                            },
                            {
                                header: "Status",
                                render: locacao =>
                                    renderizarStatus(locacao.status)
                            },
                            {
                                header: "Ações",
                                render: locacao => (
                                    <Button
                                        label="Detalhes"
                                        onClick={() => {
                                            if (locacao.id) {
                                                navigate(
                                                    `/locacoes/${locacao.id}`
                                                );
                                            }
                                        }}
                                    />
                                )
                            }
                        ]}
                        data={locacoesFiltradas}
                    />
                </>
            )}
        </div>
    );
}