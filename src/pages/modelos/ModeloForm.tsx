import { useState, useEffect } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";
import { modeloInicial } from "../../models/Modelo";
import type { Modelo } from "../../models/Modelo";
import type { Marca } from "../../models/Marca";
import type { Categoria } from "../../models/Categoria";
import { modeloService } from "../../service/modeloService";
import { marcaService } from "../../service/marcaService";
import { categoriaService } from "../../service/categoriaService";

type ModeloFormulario = Omit<Modelo, "ano"> & {
    ano: string;
};

export function ModeloForm() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    const [modelo, setModelo] = useState<ModeloFormulario>({
        ...modeloInicial,
        ano: ""
    });

    const [marcas, setMarcas] = useState<Marca[]>([]);
    const [categorias, setCategorias] = useState<Categoria[]>([]);

    const [erroNome, setErroNome] = useState<string>("");
    const [erroAno, setErroAno] = useState<string>("");
    const [erroMarca, setErroMarca] = useState<string>("");
    const [erroCategoria, setErroCategoria] = useState<string>("");

    const [erro, setErro] = useState<string>("");
    const [salvando, setSalvando] = useState<boolean>(false);
    const [carregando, setCarregando] = useState<boolean>(true);
    const [erroCarregamento, setErroCarregamento] = useState<string>("");

    useEffect(() => {
        Promise.all([
            marcaService.listar(),
            categoriaService.listar(),
            id ? modeloService.buscarPorId(id) : Promise.resolve(null)
        ])
            .then(([marcas, categorias, dados]) => {
                setMarcas(marcas);
                setCategorias(categorias);

                if (dados) {
                    setModelo({
                        ...dados,
                        ano: String(dados.ano)
                    });
                }
            })
            .catch(() => {
                setErroCarregamento(
                    "Não foi possível carregar os dados do formulário."
                );
            })
            .finally(() => setCarregando(false));
    }, [id]);

    async function salvar(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (salvando) {
            return;
        }

        setErroNome("");
        setErroAno("");
        setErroMarca("");
        setErroCategoria("");
        setErro("");

        let valido = true;

        if (!modelo.nome.trim()) {
            setErroNome("Informe o nome do modelo.");
            valido = false;
        }

        const ano = Number(modelo.ano);
        const anoMaximo = new Date().getFullYear() + 1;

        if (
            !/^\d{4}$/.test(modelo.ano.trim()) ||
            ano < 1900 ||
            ano > anoMaximo
        ) {
            setErroAno(`Informe um ano entre 1900 e ${anoMaximo}.`);
            valido = false;
        }

        if (!modelo.marcaId || !marcas.some(
            marca => marca.id === modelo.marcaId
        )) {
            setErroMarca("Selecione uma marca válida.");
            valido = false;
        }

        if (!modelo.categoriaId || !categorias.some(
            categoria => categoria.id === modelo.categoriaId
        )) {
            setErroCategoria("Selecione uma categoria válida.");
            valido = false;
        }

        if (!valido) {
            return;
        }

        try {
            setSalvando(true);

            const [marcasAtuais, categoriasAtuais] =
                await Promise.all([
                    marcaService.listar(),
                    categoriaService.listar()
                ]);

            setMarcas(marcasAtuais);
            setCategorias(categoriasAtuais);

            const marcaExiste = marcasAtuais.some(
                marca => marca.id === modelo.marcaId
            );

            const categoriaExiste = categoriasAtuais.some(
                categoria => categoria.id === modelo.categoriaId
            );

            if (!marcaExiste) {
                setErroMarca(
                    "A marca selecionada não existe mais. Selecione outra marca."
                );
            }

            if (!categoriaExiste) {
                setErroCategoria(
                    "A categoria selecionada não existe mais. Selecione outra categoria."
                );
            }

            if (!marcaExiste || !categoriaExiste) {
                setModelo(anterior => ({
                    ...anterior,
                    marcaId: marcaExiste ? anterior.marcaId : "",
                    categoriaId: categoriaExiste
                        ? anterior.categoriaId
                        : ""
                }));

                return;
            }

            const dados: Modelo = {
                ...modelo,
                nome: modelo.nome.trim(),
                ano: ano
            };

            if (id) {
                await modeloService.atualizar(id, dados);
            } else {
                await modeloService.criar(dados);
            }

            navigate("/modelos");
        } catch {
            setErro("Não foi possível salvar o modelo.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div>
            <h1 className="mb-4">
                {id ? "Editar modelo" : "Novo modelo"}
            </h1>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {carregando ? (
                <p>Carregando dados do formulário...</p>
            ) : erroCarregamento ? (
                <>
                    <Alert type="danger" message={erroCarregamento} />

                    <Button
                        label="Voltar"
                        variant="secondary"
                        onClick={() => navigate("/modelos")}
                    />
                </>
            ) : (
                <Card title="Dados do modelo">
                    <form onSubmit={salvar}>
                        <Input
                            label="Nome"
                            name="nome"
                            value={modelo.nome}
                            onChange={event => setModelo({
                                ...modelo,
                                nome: event.target.value
                            })}
                            placeholder="Digite o nome do modelo"
                            error={erroNome}
                        />

                        <Input
                            label="Ano"
                            name="ano"
                            value={modelo.ano}
                            onChange={event => setModelo({
                                ...modelo,
                                ano: event.target.value
                            })}
                            placeholder="Ex: 2025"
                            error={erroAno}
                        />

                        <Select
                            label="Marca"
                            name="marcaId"
                            value={modelo.marcaId}
                            options={marcas.map(marca => ({
                                value: marca.id!,
                                label: marca.nome
                            }))}
                            onChange={event => setModelo({
                                ...modelo,
                                marcaId: event.target.value
                            })}
                            error={erroMarca}
                        />

                        <Select
                            label="Categoria"
                            name="categoriaId"
                            value={modelo.categoriaId}
                            options={categorias.map(categoria => ({
                                value: categoria.id!,
                                label: categoria.nome
                            }))}
                            onChange={event => setModelo({
                                ...modelo,
                                categoriaId: event.target.value
                            })}
                            error={erroCategoria}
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
                                onClick={() => navigate("/modelos")}
                            />
                        </div>
                    </form>
                </Card>
            )}
        </div>
    );
}