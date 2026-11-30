import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Table } from "../../components/Table";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { marcaService } from "../../service/marcaService";
import { modeloService } from "../../service/modeloService";
import type { Marca } from "../../models/Marca";

export function MarcaList() {
    const navigate = useNavigate();

    const [marcas, setMarcas] = useState<Marca[]>([]);
    const [erro, setErro] = useState<string>("");
    const [carregando, setCarregando] = useState<boolean>(true);

    const [marcaSelecionada, setMarcaSelecionada] = useState<Marca | null>(null);
    const [excluindo, setExcluindo] = useState<boolean>(false);

    const [mensagem, setMensagem] = useState<string>("");
    const [tipoMensagem, setTipoMensagem] = useState<
        "success" | "danger" | "warning"
    >("success");

    useEffect(() => {
        marcaService.listar()
            .then(setMarcas)
            .catch(() => setErro("Não foi possível carregar as marcas."))
            .finally(() => setCarregando(false));
    }, []);

    async function excluirMarca() {
        if (!marcaSelecionada?.id || excluindo) {
            return;
        }

        const id = marcaSelecionada.id;

        try {
            setExcluindo(true);

            const modelos = await modeloService.listar();

            const possuiDependentes = modelos.some(
                modelo => modelo.marcaId === id
            );

            if (possuiDependentes) {
                setTipoMensagem("warning");
                setMensagem(
                    "Não é possível excluir uma marca que possui modelos vinculados."
                );
                return;
            }

            await marcaService.excluir(id);

            setMarcas(anterior =>
                anterior.filter(marca => marca.id !== id)
            );

            setTipoMensagem("success");
            setMensagem("Marca excluída com sucesso!");
        } catch {
            setTipoMensagem("danger");
            setMensagem("Não foi possível excluir a marca.");
        } finally {
            setExcluindo(false);
            setMarcaSelecionada(null);
        }
    }

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1 className="mb-0">Marcas</h1>

                <Button
                    label="Nova marca"
                    onClick={() => navigate("/marcas/novo")}
                />
            </div>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {mensagem && (
                <Alert type={tipoMensagem} message={mensagem} />
            )}

            {carregando ? (
                <p>Carregando marcas...</p>
            ) : !erro && (
                <Table<Marca>
                    columns={[
                        {
                            header: "Nome",
                            render: marca => marca.nome
                        }
                    ]}
                    data={marcas}
                    onEdit={marca => {
                        if (marca.id) {
                            navigate(`/marcas/${marca.id}/editar`);
                        }
                    }}
                    onDelete={marca => {
                        setMensagem("");
                        setMarcaSelecionada(marca);
                    }}
                />
            )}

            <Modal
                show={marcaSelecionada !== null}
                title="Confirmar exclusão"
                onClose={() => {
                    if (!excluindo) {
                        setMarcaSelecionada(null);
                    }
                }}
                onConfirm={excluirMarca}
            >
                <p>
                    Deseja realmente excluir a marca{" "}
                    <strong>{marcaSelecionada?.nome}</strong>?
                </p>
            </Modal>
        </div>
    );
}