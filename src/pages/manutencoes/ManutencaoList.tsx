import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Table } from "../../components/Table";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { Select } from "../../components/Select";
import { manutencaoService } from "../../service/manutencaoService";
import { veiculoService } from "../../service/veiculoService";
import { modeloService } from "../../service/modeloService";
import type {
    Manutencao,
    StatusManutencao
} from "../../models/Manutencao";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";

export function ManutencaoList() {
    const navigate = useNavigate();

    const [manutencoes, setManutencoes] =
        useState<Manutencao[]>([]);

    const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
    const [modelos, setModelos] = useState<Modelo[]>([]);

    const [filtroVeiculo, setFiltroVeiculo] =
        useState<string>("");

    const [filtroStatus, setFiltroStatus] =
        useState<StatusManutencao | "">("");

    const [erro, setErro] = useState<string>("");
    const [carregando, setCarregando] =
        useState<boolean>(true);

    const [manutencaoSelecionada, setManutencaoSelecionada] =
        useState<Manutencao | null>(null);

    const [excluindo, setExcluindo] =
        useState<boolean>(false);

    const [mensagem, setMensagem] =
        useState<string>("");

    const [tipoMensagem, setTipoMensagem] =
        useState<"success" | "danger" | "warning">("success");

    useEffect(() => {
        Promise.all([
            manutencaoService.listar(),
            veiculoService.listar(),
            modeloService.listar()
        ])
            .then(([manutencoes, veiculos, modelos]) => {
                setManutencoes(manutencoes);
                setVeiculos(veiculos);
                setModelos(modelos);
            })
            .catch(() => {
                setErro("Não foi possível carregar as manutenções.");
            })
            .finally(() => setCarregando(false));
    }, []);

    function buscarNomeVeiculo(veiculoId: string): string {
        const veiculo = veiculos.find(
            item => item.id === veiculoId
        );

        if (!veiculo) {
            return "Veículo não encontrado";
        }

        const modelo = modelos.find(
            item => item.id === veiculo.modeloId
        );

        return `${veiculo.placa} - ${
            modelo?.nome ?? "Modelo desconhecido"
        }`;
    }

    function formatarData(data?: string): string {
        return data
            ? data.split("-").reverse().join("/")
            : "-";
    }

    const manutencoesFiltradas = manutencoes
        .filter(manutencao =>
            (!filtroVeiculo ||
                manutencao.veiculoId === filtroVeiculo) &&
            (!filtroStatus ||
                manutencao.status === filtroStatus)
        )
        .sort((a, b) => b.data.localeCompare(a.data));

    function limparFiltros() {
        setFiltroVeiculo("");
        setFiltroStatus("");
    }

    async function excluirManutencao() {
        if (!manutencaoSelecionada?.id || excluindo) {
            return;
        }

        const id = manutencaoSelecionada.id;

        try {
            setExcluindo(true);

            await manutencaoService.excluir(id);

            setManutencoes(anterior =>
                anterior.filter(manutencao => manutencao.id !== id)
            );

            setTipoMensagem("success");
            setMensagem("Manutenção excluída com sucesso!");

        } catch {
            setTipoMensagem("danger");
            setMensagem("Não foi possível excluir a manutenção.");
        } finally {
            setExcluindo(false);
            setManutencaoSelecionada(null);
        }
    }

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                <h1 className="mb-0">Manutenções</h1>

                <Button
                    label="Nova manutenção"
                    onClick={() => navigate("/manutencoes/novo")}
                />
            </div>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {mensagem && (
                <Alert type={tipoMensagem} message={mensagem} />
            )}

            {carregando ? (
                <p>Carregando manutenções...</p>
            ) : !erro && (
                <>
                    <div className="row align-items-center">
                        <div className="col-md-5">
                            <Select
                                label="Filtrar por veículo"
                                name="filtroVeiculo"
                                value={filtroVeiculo}
                                options={veiculos.map(veiculo => ({
                                    value: veiculo.id!,
                                    label: buscarNomeVeiculo(veiculo.id!)
                                }))}
                                onChange={event =>
                                    setFiltroVeiculo(event.target.value)
                                }
                            />
                        </div>

                        <div className="col-md-4">
                            <Select
                                label="Filtrar por status"
                                name="filtroStatus"
                                value={filtroStatus}
                                options={[
                                    {
                                        value: "EM_ANDAMENTO",
                                        label: "Em andamento"
                                    },
                                    {
                                        value: "CONCLUIDA",
                                        label: "Concluída"
                                    }
                                ]}
                                onChange={event =>
                                    setFiltroStatus(
                                        event.target.value as StatusManutencao | ""
                                    )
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

                    <Table<Manutencao>
                        columns={[
                            {
                                header: "Veículo",
                                render: manutencao =>
                                    buscarNomeVeiculo(manutencao.veiculoId)
                            },
                            {
                                header: "Início",
                                render: manutencao =>
                                    formatarData(manutencao.data)
                            },
                            {
                                header: "Conclusão",
                                render: manutencao =>
                                    formatarData(manutencao.dataConclusao)
                            },
                            {
                                header: "Descrição",
                                render: manutencao =>
                                    manutencao.descricao
                            },
                            {
                                header: "Valor",
                                render: manutencao =>
                                    manutencao.valor.toLocaleString(
                                        "pt-BR",
                                        {
                                            style: "currency",
                                            currency: "BRL"
                                        }
                                    )
                            },
                            {
                                header: "Status",
                                render: manutencao =>
                                    manutencao.status === "EM_ANDAMENTO"
                                        ? (
                                            <span className="badge bg-warning text-dark">
                                                Em andamento
                                            </span>
                                        )
                                        : (
                                            <span className="badge bg-success">
                                                Concluída
                                            </span>
                                        )
                            }
                        ]}
                        data={manutencoesFiltradas}
                        onEdit={manutencao => {
                            if (manutencao.id) {
                                navigate(
                                    `/manutencoes/${manutencao.id}/editar`
                                );
                            }
                        }}
                        onDelete={manutencao => {
                            setMensagem("");
                            setManutencaoSelecionada(manutencao);
                        }}
                    />
                </>
            )}

            <Modal
                show={manutencaoSelecionada !== null}
                title="Confirmar exclusão"
                onClose={() => {
                    if (!excluindo) {
                        setManutencaoSelecionada(null);
                    }
                }}
                onConfirm={excluirManutencao}
            >
                <p>
                    Deseja realmente excluir a manutenção{" "}
                    <strong>
                        {manutencaoSelecionada?.descricao}
                    </strong>?
                </p>
            </Modal>
        </div>
    );
}