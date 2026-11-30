import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Table } from "../../components/Table";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { veiculoService } from "../../service/veiculoService";
import { modeloService } from "../../service/modeloService";
import { marcaService } from "../../service/marcaService";
import { manutencaoService } from "../../service/manutencaoService";
import { locacaoService } from "../../service/locacaoService";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import type { Marca } from "../../models/Marca";

export function VeiculoList() {
    const navigate = useNavigate();

    const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
    const [modelos, setModelos] = useState<Modelo[]>([]);
    const [marcas, setMarcas] = useState<Marca[]>([]);

    const [erro, setErro] = useState<string>("");
    const [carregando, setCarregando] = useState<boolean>(true);

    const [veiculoSelecionado, setVeiculoSelecionado] =
        useState<Veiculo | null>(null);

    const [excluindo, setExcluindo] = useState<boolean>(false);

    const [mensagem, setMensagem] = useState<string>("");
    const [tipoMensagem, setTipoMensagem] = useState<
        "success" | "danger" | "warning"
    >("success");

    useEffect(() => {
        Promise.all([
            veiculoService.listar(),
            modeloService.listar(),
            marcaService.listar()
        ])
            .then(([veiculos, modelos, marcas]) => {
                setVeiculos(veiculos);
                setModelos(modelos);
                setMarcas(marcas);
            })
            .catch(() => {
                setErro("Não foi possível carregar os veículos.");
            })
            .finally(() => setCarregando(false));
    }, []);

    function buscarNomeModelo(modeloId: string): string {
        return modelos.find(
            modelo => modelo.id === modeloId
        )?.nome ?? "Não encontrado";
    }

    function buscarNomeMarca(modeloId: string): string {
        const modelo = modelos.find(
            modelo => modelo.id === modeloId
        );

        return marcas.find(
            marca => marca.id === modelo?.marcaId
        )?.nome ?? "Não encontrada";
    }

    async function excluirVeiculo() {
        if (!veiculoSelecionado?.id || excluindo) {
            return;
        }

        const id = veiculoSelecionado.id;

        try {
            setExcluindo(true);

            const [manutencoes, locacoes] = await Promise.all([
                manutencaoService.listar(),
                locacaoService.listar()
            ]);

            const possuiManutencoes = manutencoes.some(
                manutencao => manutencao.veiculoId === id
            );

            const possuiLocacoes = locacoes.some(
                locacao => locacao.veiculoId === id
            );

            if (possuiManutencoes || possuiLocacoes) {
                setTipoMensagem("warning");
                setMensagem(
                    "Não é possível excluir um veículo que possui manutenções ou locações vinculadas."
                );
                return;
            }

            await veiculoService.excluir(id);

            setVeiculos(anterior =>
                anterior.filter(veiculo => veiculo.id !== id)
            );

            setTipoMensagem("success");
            setMensagem("Veículo excluído com sucesso!");
        } catch {
            setTipoMensagem("danger");
            setMensagem("Não foi possível excluir o veículo.");
        } finally {
            setExcluindo(false);
            setVeiculoSelecionado(null);
        }
    }

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1 className="mb-0">Veículos</h1>

                <Button
                    label="Novo veículo"
                    onClick={() => navigate("/veiculos/novo")}
                />
            </div>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {mensagem && (
                <Alert type={tipoMensagem} message={mensagem} />
            )}

            {carregando ? (
                <p>Carregando veículos...</p>
            ) : !erro && (
                <Table<Veiculo>
                    columns={[
                        {
                            header: "Placa",
                            render: veiculo => veiculo.placa
                        },
                        {
                            header: "Marca",
                            render: veiculo =>
                                buscarNomeMarca(veiculo.modeloId)
                        },
                        {
                            header: "Modelo",
                            render: veiculo =>
                                buscarNomeModelo(veiculo.modeloId)
                        },
                        {
                            header: "Ano",
                            render: veiculo => veiculo.anoFabricacao
                        },
                        {
                            header: "Cor",
                            render: veiculo => veiculo.cor
                        },
                        {
                            header: "Quilometragem",
                            render: veiculo =>
                                `${veiculo.kmRodado.toLocaleString("pt-BR")} km`
                        },
                        {
                            header: "Chassi",
                            render: veiculo => veiculo.chassi
                        }
                    ]}
                    data={veiculos}
                    onEdit={veiculo => {
                        if (veiculo.id) {
                            navigate(`/veiculos/${veiculo.id}/editar`);
                        }
                    }}
                    onDelete={veiculo => {
                        setMensagem("");
                        setVeiculoSelecionado(veiculo);
                    }}
                />
            )}

            <Modal
                show={veiculoSelecionado !== null}
                title="Confirmar exclusão"
                onClose={() => {
                    if (!excluindo) {
                        setVeiculoSelecionado(null);
                    }
                }}
                onConfirm={excluirVeiculo}
            >
                <p>
                    Deseja realmente excluir o veículo de placa{" "}
                    <strong>{veiculoSelecionado?.placa}</strong>?
                </p>
            </Modal>
        </div>
    );
}