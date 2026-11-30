import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Table } from "../../components/Table";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { categoriaService } from "../../service/categoriaService";
import { modeloService } from "../../service/modeloService";
import type { Categoria } from "../../models/Categoria";

export function CategoriaList() {
    const navigate = useNavigate();

    const [categorias, setCategorias] = useState<Categoria[]>([]);
    const [erro, setErro] = useState<string>("");
    const [carregando, setCarregando] = useState<boolean>(true);

    const [categoriaSelecionada, setCategoriaSelecionada] =
        useState<Categoria | null>(null);

    const [excluindo, setExcluindo] = useState<boolean>(false);

    const [mensagem, setMensagem] = useState<string>("");
    const [tipoMensagem, setTipoMensagem] = useState<
        "success" | "danger" | "warning"
    >("success");

    useEffect(() => {
        categoriaService.listar()
            .then(setCategorias)
            .catch(() => setErro("Não foi possível carregar as categorias."))
            .finally(() => setCarregando(false));
    }, []);

    async function excluirCategoria() {
        if (!categoriaSelecionada?.id || excluindo) {
            return;
        }

        const id = categoriaSelecionada.id;

        try {
            setExcluindo(true);

            const modelos = await modeloService.listar();

            const possuiDependentes = modelos.some(
                modelo => modelo.categoriaId === id
            );

            if (possuiDependentes) {
                setTipoMensagem("warning");
                setMensagem(
                    "Não é possível excluir uma categoria que possui modelos vinculados."
                );
                return;
            }

            await categoriaService.excluir(id);

            setCategorias(anterior =>
                anterior.filter(categoria => categoria.id !== id)
            );

            setTipoMensagem("success");
            setMensagem("Categoria excluída com sucesso!");
        } catch {
            setTipoMensagem("danger");
            setMensagem("Não foi possível excluir a categoria.");
        } finally {
            setExcluindo(false);
            setCategoriaSelecionada(null);
        }
    }

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1 className="mb-0">Categorias</h1>

                <Button
                    label="Nova categoria"
                    onClick={() => navigate("/categorias/novo")}
                />
            </div>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {mensagem && (
                <Alert type={tipoMensagem} message={mensagem} />
            )}

            {carregando ? (
                <p>Carregando categorias...</p>
            ) : !erro && (
                <Table<Categoria>
                    columns={[
                        {
                            header: "Nome",
                            render: categoria => categoria.nome
                        },
                        {
                            header: "Valor da diária",
                            render: categoria =>
                                categoria.valorLocacao.toLocaleString("pt-BR", {
                                    style: "currency",
                                    currency: "BRL"
                                })
                        }
                    ]}
                    data={categorias}
                    onEdit={categoria => {
                        if (categoria.id) {
                            navigate(`/categorias/${categoria.id}/editar`);
                        }
                    }}
                    onDelete={categoria => {
                        setMensagem("");
                        setCategoriaSelecionada(categoria);
                    }}
                />
            )}

            <Modal
                show={categoriaSelecionada !== null}
                title="Confirmar exclusão"
                onClose={() => {
                    if (!excluindo) {
                        setCategoriaSelecionada(null);
                    }
                }}
                onConfirm={excluirCategoria}
            >
                <p>
                    Deseja realmente excluir a categoria{" "}
                    <strong>{categoriaSelecionada?.nome}</strong>?
                </p>
            </Modal>
        </div>
    );
}