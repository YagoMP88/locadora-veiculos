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
import type { Manutencao } from "../../models/Manutencao";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";

export function ManutencaoList() {
    const navigate = useNavigate();

    const [manutencoes, setManutencoes] = useState<Manutencao[]>([]);
    const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
    const [modelos, setModelos] = useState<Modelo[]>([]);

    const [filtroVeiculo, setFiltroVeiculo] = useState<string>("");

    const [erro, setErro] = useState<string>("");
    const [carregando, setCarregando] = useState<boolean>(true);

    const [manutencaoSelecionada, setManutencaoSelecionada] =
        useState<Manutencao | null>(null);

    const [excluindo, setExcluindo] = useState<boolean>(false);

    const [mensagem, setMensagem] = useState<string>("");
    const [tipoMensagem, setTipoMensagem] = useState<
        "success" | "danger" | "warning"
    >("success");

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
            veiculo => veiculo.id === veiculoId
        );

        if (!veiculo) {
            return "Veículo não encontrado";
        }

        const modelo = modelos.find(
            modelo => modelo.id === veiculo.modeloId
        );

        return `${veiculo.placa} - ${modelo?.nome ?? "Modelo desconhecido"}`;
    }

    const manutencoesFiltradas = manutencoes
        .filter(manutencao =>
            !filtroVeiculo ||
            manutencao.veiculoId === filtroVeiculo
        )
        .sort((a, b) => b.data.localeCompare(a.data));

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
            <div className="d-flex justify-content-between align-items-center mb-4">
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
                        <div className="col-md-6">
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

                        <div className="col-md-auto">
                            <Button
                                label="Limpar filtro"
                                variant="secondary"
                                onClick={() => setFiltroVeiculo("")}
                            />
                        </div>
                    </div>

                    <Table<Manutencao>
                        columns={[
                            {
                                header: "Data",
                                render: manutencao =>
                                    manutencao.data.split("-").reverse().join("/")
                            },
                            {
                                header: "Veículo",
                                render: manutencao =>
                                    buscarNomeVeiculo(manutencao.veiculoId)
                            },
                            {
                                header: "Descrição",
                                render: manutencao => manutencao.descricao
                            },
                            {
                                header: "Valor",
                                render: manutencao =>
                                    manutencao.valor.toLocaleString("pt-BR", {
                                        style: "currency",
                                        currency: "BRL"
                                    })
                            }
                        ]}
                        data={manutencoesFiltradas}
                        onEdit={manutencao => {
                            if (manutencao.id) {
                                navigate(`/manutencoes/${manutencao.id}/editar`);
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
                    <strong>{manutencaoSelecionada?.descricao}</strong>?
                </p>
            </Modal>
        </div>
    );
}