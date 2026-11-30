import { useState, useEffect } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Input } from "../../components/Input";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";
import { categoriaInicial } from "../../models/Categoria";
import type { Categoria } from "../../models/Categoria";
import { categoriaService } from "../../service/categoriaService";

type CategoriaFormulario = Omit<Categoria, "valorLocacao"> & {
    valorLocacao: string;
};

export function CategoriaForm() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    const [categoria, setCategoria] = useState<CategoriaFormulario>({
        ...categoriaInicial,
        valorLocacao: ""
    });

    const [erroNome, setErroNome] = useState<string>("");
    const [erroValor, setErroValor] = useState<string>("");
    const [erro, setErro] = useState<string>("");
    const [salvando, setSalvando] = useState<boolean>(false);
    const [carregando, setCarregando] = useState<boolean>(!!id);
    const [erroCarregamento, setErroCarregamento] = useState<string>("");

    useEffect(() => {
        if (id) {
            categoriaService.buscarPorId(id)
                .then(dados => {
                    setCategoria({
                        ...dados,
                        valorLocacao: dados.valorLocacao
                            .toFixed(2)
                            .replace(".", ",")
                    });
                })
                .catch(() => {
                    setErroCarregamento(
                        "Não foi possível carregar a categoria."
                    );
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
        setErroValor("");
        setErro("");

        let valido = true;

        if (!categoria.nome.trim()) {
            setErroNome("Informe o nome da categoria.");
            valido = false;
        }

        const valorTexto = categoria.valorLocacao.trim();
        const valor = Number(valorTexto.replace(",", "."));

        if (
            !/^\d+([,.]\d{1,2})?$/.test(valorTexto) ||
            !Number.isFinite(valor) ||
            valor <= 0 ||
            valor > 1000000
        ) {
            setErroValor("Informe um valor válido maior que zero.");
            valido = false;
        }

        if (!valido) {
            return;
        }

        try {
            setSalvando(true);

            const dados: Categoria = {
                ...categoria,
                nome: categoria.nome.trim(),
                valorLocacao: valor
            };

            if (id) {
                await categoriaService.atualizar(id, dados);
            } else {
                await categoriaService.criar(dados);
            }

            navigate("/categorias");
        } catch {
            setErro("Não foi possível salvar a categoria.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div>
            <h1 className="mb-4">
                {id ? "Editar categoria" : "Nova categoria"}
            </h1>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {carregando ? (
                <p>Carregando categoria...</p>
            ) : erroCarregamento ? (
                <>
                    <Alert type="danger" message={erroCarregamento} />

                    <Button
                        label="Voltar"
                        variant="secondary"
                        onClick={() => navigate("/categorias")}
                    />
                </>
            ) : (
                <Card title="Dados da categoria">
                    <form onSubmit={salvar}>
                        <Input
                            label="Nome"
                            name="nome"
                            value={categoria.nome}
                            onChange={event => setCategoria({
                                ...categoria,
                                nome: event.target.value
                            })}
                            placeholder="Digite o nome da categoria"
                            error={erroNome}
                        />

                        <Input
                            label="Valor da diária (R$)"
                            name="valorLocacao"
                            value={categoria.valorLocacao}
                            onChange={event => setCategoria({
                                ...categoria,
                                valorLocacao: event.target.value
                            })}
                            placeholder="0,00"
                            error={erroValor}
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
                                onClick={() => navigate("/categorias")}
                            />
                        </div>
                    </form>
                </Card>
            )}
        </div>
    );
}