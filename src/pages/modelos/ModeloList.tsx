import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Table } from "../../components/Table";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { modeloService } from "../../service/modeloService";
import { marcaService } from "../../service/marcaService";
import { categoriaService } from "../../service/categoriaService";
import { veiculoService } from "../../service/veiculoService";
import type { Modelo } from "../../models/Modelo";
import type { Marca } from "../../models/Marca";
import type { Categoria } from "../../models/Categoria";

export function ModeloList() {
    const navigate = useNavigate();

    const [modelos, setModelos] = useState<Modelo[]>([]);
    const [marcas, setMarcas] = useState<Marca[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);

    const [erro, setErro] = useState<string>("");
    const [carregando, setCarregando] = useState<boolean>(true);

    const [modeloSelecionado, setModeloSelecionado] =
        useState<Modelo | null>(null);

    const [excluindo, setExcluindo] = useState<boolean>(false);

    const [mensagem, setMensagem] = useState<string>("");
    const [tipoMensagem, setTipoMensagem] = useState<
        "success" | "danger" | "warning"
    >("success");

    useEffect(() => {
        Promise.all([
            modeloService.listar(),
            marcaService.listar(),
            categoriaService.listar()
        ])
            .then(([modelos, marcas, categorias]) => {
                setModelos(modelos);
                setMarcas(marcas);
                setCategorias(categorias);
            })
            .catch(() => {
                setErro("Não foi possível carregar os modelos.");
            })
            .finally(() => setCarregando(false));
    }, []);

    async function excluirModelo() {
        if (!modeloSelecionado?.id || excluindo) {
            return;
        }

        const id = modeloSelecionado.id;

        try {
            setExcluindo(true);

            const veiculos = await veiculoService.listar();

            const possuiDependentes = veiculos.some(
                veiculo => veiculo.modeloId === id
            );

            if (possuiDependentes) {
                setTipoMensagem("warning");
                setMensagem(
                    "Não é possível excluir um modelo que possui veículos vinculados."
                );
                return;
            }

            await modeloService.excluir(id);

            setModelos(anterior =>
                anterior.filter(modelo => modelo.id !== id)
            );

            setTipoMensagem("success");
            setMensagem("Modelo excluído com sucesso!");
        } catch {
            setTipoMensagem("danger");
            setMensagem("Não foi possível excluir o modelo.");
        } finally {
            setExcluindo(false);
            setModeloSelecionado(null);
        }
    }

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1 className="mb-0">Modelos</h1>

                <Button
                    label="Novo modelo"
                    onClick={() => navigate("/modelos/novo")}
                />
            </div>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {mensagem && (
                <Alert type={tipoMensagem} message={mensagem} />
            )}

            {carregando ? (
                <p>Carregando modelos...</p>
            ) : !erro && (
                <Table<Modelo>
                    columns={[
                        {
                            header: "Nome",
                            render: modelo => modelo.nome
                        },
                        {
                            header: "Ano",
                            render: modelo => modelo.ano
                        },
                        {
                            header: "Marca",
                            render: modelo =>
                                marcas.find(
                                    marca => marca.id === modelo.marcaId
                                )?.nome ?? "Não encontrada"
                        },
                        {
                            header: "Categoria",
                            render: modelo =>
                                categorias.find(
                                    categoria =>
                                        categoria.id === modelo.categoriaId
                                )?.nome ?? "Não encontrada"
                        }
                    ]}
                    data={modelos}
                    onEdit={modelo => {
                        if (modelo.id) {
                            navigate(`/modelos/${modelo.id}/editar`);
                        }
                    }}
                    onDelete={modelo => {
                        setMensagem("");
                        setModeloSelecionado(modelo);
                    }}
                />
            )}

            <Modal
                show={modeloSelecionado !== null}
                title="Confirmar exclusão"
                onClose={() => {
                    if (!excluindo) {
                        setModeloSelecionado(null);
                    }
                }}
                onConfirm={excluirModelo}
            >
                <p>
                    Deseja realmente excluir o modelo{" "}
                    <strong>{modeloSelecionado?.nome}</strong>?
                </p>
            </Modal>
        </div>
    );
}