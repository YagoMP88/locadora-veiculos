import { useState, useEffect } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Input } from "../../components/Input";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";
import { marcaInicial } from "../../models/Marca";
import type { Marca } from "../../models/Marca";
import { marcaService } from "../../service/marcaService";

export function MarcaForm() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    const [marca, setMarca] = useState<Marca>(marcaInicial);
    const [erroNome, setErroNome] = useState<string>("");
    const [erro, setErro] = useState<string>("");
    const [salvando, setSalvando] = useState<boolean>(false);
    const [carregando, setCarregando] = useState<boolean>(!!id);
    const [erroCarregamento, setErroCarregamento] = useState<string>("");

    useEffect(() => {
        if (id) {
            marcaService.buscarPorId(id)
                .then(setMarca)
                .catch(() => {
                    setErroCarregamento("Não foi possível carregar a marca.");
                })
                .finally(() => setCarregando(false));
        }
    }, [id]);

    async function salvar(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (salvando) {
            return;
        }

        setErroNome("");
        setErro("");

        if (!marca.nome.trim()) {
            setErroNome("Informe o nome da marca.");
            return;
        }

        try {
            setSalvando(true);

            const dados: Marca = {
                ...marca,
                nome: marca.nome.trim()
            };

            if (id) {
                await marcaService.atualizar(id, dados);
            } else {
                await marcaService.criar(dados);
            }

            navigate("/marcas");
        } catch {
            setErro("Não foi possível salvar a marca.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div>
            <h1 className="mb-4">
                {id ? "Editar marca" : "Nova marca"}
            </h1>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {carregando ? (
                <p>Carregando marca...</p>
            ) : erroCarregamento ? (
                <>
                    <Alert type="danger" message={erroCarregamento} />

                    <Button
                        label="Voltar"
                        variant="secondary"
                        onClick={() => navigate("/marcas")}
                    />
                </>
            ) : (
                <Card title="Dados da marca">
                    <form onSubmit={salvar}>
                        <Input
                            label="Nome"
                            name="nome"
                            value={marca.nome}
                            onChange={event => setMarca({
                                ...marca,
                                nome: event.target.value
                            })}
                            placeholder="Digite o nome da marca"
                            error={erroNome}
                        />

                        <div className="d-flex gap-2">
                            <Button
                                label={salvando ? "Salvando..." : "Salvar"}
                                variant="success"
                                type="submit"
                                disabled={salvando}
                            />

                            <Button
                                label="Cancelar"
                                variant="secondary"
                                disabled={salvando}
                                onClick={() => navigate("/marcas")}
                            />
                        </div>
                    </form>
                </Card>
            )}
        </div>
    );
}