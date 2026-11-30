import { useState, useEffect } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";
import { manutencaoInicial } from "../../models/Manutencao";
import type {
    Manutencao,
    StatusManutencao
} from "../../models/Manutencao";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import type { Locacao } from "../../models/Locacao";
import { manutencaoService } from "../../service/manutencaoService";
import { veiculoService } from "../../service/veiculoService";
import { modeloService } from "../../service/modeloService";
import { locacaoService } from "../../service/locacaoService";

type ManutencaoFormulario = Omit<Manutencao, "valor"> & {
    valor: string;
};

type ErrosManutencao = Partial<Record<
    "veiculoId" |
    "data" |
    "dataConclusao" |
    "descricao" |
    "valor" |
    "status",
    string
>>;

export function ManutencaoForm() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    const [manutencao, setManutencao] =
        useState<ManutencaoFormulario>({
            ...manutencaoInicial,
            valor: ""
        });

    const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
    const [modelos, setModelos] = useState<Modelo[]>([]);
    const [locacoes, setLocacoes] = useState<Locacao[]>([]);

    const [erros, setErros] =
        useState<ErrosManutencao>({});

    const [erro, setErro] = useState<string>("");
    const [salvando, setSalvando] = useState<boolean>(false);
    const [carregando, setCarregando] = useState<boolean>(true);
    const [erroCarregamento, setErroCarregamento] =
        useState<string>("");

    useEffect(() => {
        let ativo = true;

        Promise.all([
            veiculoService.listar(),
            modeloService.listar(),
            locacaoService.listar(),
            id
                ? manutencaoService.buscarPorId(id)
                : Promise.resolve(null)
        ])
            .then(([veiculos, modelos, locacoes, dados]) => {
                if (!ativo) {
                    return;
                }

                setVeiculos(veiculos);
                setModelos(modelos);
                setLocacoes(locacoes);

                if (dados) {
                    setManutencao({
                        ...dados,
                        valor: dados.valor
                            .toFixed(2)
                            .replace(".", ",")
                    });
                }
            })
            .catch(() => {
                if (ativo) {
                    setErroCarregamento(
                        "Não foi possível carregar os dados do formulário."
                    );
                }
            })
            .finally(() => {
                if (ativo) {
                    setCarregando(false);
                }
            });

        return () => {
            ativo = false;
        };
    }, [id]);

    function veiculoLocado(
        veiculoId: string,
        locacoesAtuais: Locacao[]
    ): boolean {
        return locacoesAtuais.some(
            locacao =>
                locacao.veiculoId === veiculoId &&
                locacao.status === "ABERTA"
        );
    }

    function buscarNomeVeiculo(veiculo: Veiculo): string {
        const modelo = modelos.find(
            item => item.id === veiculo.modeloId
        );

        const locado = veiculoLocado(
            veiculo.id ?? "",
            locacoes
        );

        return `${veiculo.placa} - ${
            modelo?.nome ?? "Modelo desconhecido"
        }${locado ? " (Locado)" : ""}`;
    }

    function alterarStatus(status: StatusManutencao) {
        setManutencao(anterior => ({
            ...anterior,
            status,
            dataConclusao:
                status === "EM_ANDAMENTO"
                    ? undefined
                    : anterior.dataConclusao
        }));
    }

    function validarManutencao(
        veiculosAtuais: Veiculo[],
        locacoesAtuais: Locacao[]
    ): boolean {
        const novosErros: ErrosManutencao = {};

        const veiculoExiste = veiculosAtuais.some(
            veiculo => veiculo.id === manutencao.veiculoId
        );

        if (!manutencao.veiculoId || !veiculoExiste) {
            novosErros.veiculoId =
                "Selecione um veículo válido.";
        } else if (
            manutencao.status === "EM_ANDAMENTO" &&
            veiculoLocado(
                manutencao.veiculoId,
                locacoesAtuais
            )
        ) {
            novosErros.veiculoId =
                "Um veículo locado não pode entrar em manutenção.";
        }

        if (!manutencao.data) {
            novosErros.data =
                "Informe a data de início da manutenção.";
        }

        if (
            manutencao.status !== "EM_ANDAMENTO" &&
            manutencao.status !== "CONCLUIDA"
        ) {
            novosErros.status =
                "Selecione um status válido.";
        }

        if (manutencao.status === "CONCLUIDA") {
            if (!manutencao.dataConclusao) {
                novosErros.dataConclusao =
                    "Informe a data de conclusão.";
            } else if (
                manutencao.data &&
                manutencao.dataConclusao < manutencao.data
            ) {
                novosErros.dataConclusao =
                    "A conclusão não pode ser anterior ao início.";
            }
        }

        if (!manutencao.descricao.trim()) {
            novosErros.descricao =
                "Informe a descrição da manutenção.";
        }

        const valorTexto = manutencao.valor.trim();
        const valor = Number(valorTexto.replace(",", "."));

        if (
            !/^\d+([,.]\d{1,2})?$/.test(valorTexto) ||
            !Number.isFinite(valor) ||
            valor < 0  ||
            valor > 1000000
        ) {
            novosErros.valor =
                "Informe um valor válido e não negativo.";
        }

        setErros(novosErros);

        return Object.keys(novosErros).length === 0;
    }

    async function salvar(
        event: SubmitEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (salvando) {
            return;
        }

        setErro("");
        setErros({});

        if (!validarManutencao(veiculos, locacoes)) {
            return;
        }

        try {
            setSalvando(true);

            const [veiculosAtuais, locacoesAtuais] =
                await Promise.all([
                    veiculoService.listar(),
                    locacaoService.listar()
                ]);

            setVeiculos(veiculosAtuais);
            setLocacoes(locacoesAtuais);

            if (
                !validarManutencao(
                    veiculosAtuais,
                    locacoesAtuais
                )
            ) {
                return;
            }

            const dados: Manutencao = {
                ...manutencao,
                descricao: manutencao.descricao.trim(),
                valor: Number(
                    manutencao.valor.trim().replace(",", ".")
                ),
                dataConclusao:
                    manutencao.status === "CONCLUIDA"
                        ? manutencao.dataConclusao
                        : undefined
            };

            if (id) {
                await manutencaoService.atualizar(id, dados);
            } else {
                await manutencaoService.criar(dados);
            }

            navigate("/manutencoes");

        } catch {
            setErro("Não foi possível salvar a manutenção.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div className="mb-4">
            <h1 className="mb-4">
                {id ? "Editar manutenção" : "Nova manutenção"}
            </h1>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {carregando ? (
                <p>Carregando dados do formulário...</p>
            ) : erroCarregamento ? (
                <>
                    <Alert
                        type="danger"
                        message={erroCarregamento}
                    />

                    <Button
                        label="Voltar"
                        variant="secondary"
                        onClick={() => navigate("/manutencoes")}
                    />
                </>
            ) : (
                <Card title="Dados da manutenção">
                    <form
                        onSubmit={salvar}
                        onChange={() => setErros({})}
                        noValidate
                    >
                        <fieldset disabled={salvando}>
                            <Select
                                label="Veículo"
                                name="veiculoId"
                                value={manutencao.veiculoId}
                                options={veiculos.map(veiculo => ({
                                    value: veiculo.id!,
                                    label: buscarNomeVeiculo(veiculo)
                                }))}
                                onChange={event => setManutencao({
                                    ...manutencao,
                                    veiculoId: event.target.value
                                })}
                                error={erros.veiculoId}
                            />

                            <Select
                                label="Status"
                                name="status"
                                value={manutencao.status}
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
                                    alterarStatus(
                                        event.target.value as StatusManutencao
                                    )
                                }
                                error={erros.status}
                            />

                            <div className="row">
                                <div className="col-md-6">
                                    <Input
                                        label="Data de início"
                                        name="data"
                                        type="date"
                                        value={manutencao.data}
                                        onChange={event => setManutencao({
                                            ...manutencao,
                                            data: event.target.value
                                        })}
                                        error={erros.data}
                                    />
                                </div>

                                {manutencao.status === "CONCLUIDA" && (
                                    <div className="col-md-6">
                                        <Input
                                            label="Data de conclusão"
                                            name="dataConclusao"
                                            type="date"
                                            value={
                                                manutencao.dataConclusao ?? ""
                                            }
                                            onChange={event =>
                                                setManutencao({
                                                    ...manutencao,
                                                    dataConclusao:
                                                        event.target.value
                                                })
                                            }
                                            error={erros.dataConclusao}
                                        />
                                    </div>
                                )}
                            </div>

                            <TextArea
                                label="Descrição"
                                name="descricao"
                                value={manutencao.descricao}
                                onChange={event => setManutencao({
                                    ...manutencao,
                                    descricao: event.target.value
                                })}
                                placeholder="Descreva a manutenção"
                                rows={4}
                                error={erros.descricao}
                            />

                            <Input
                                label="Valor da manutenção (R$)"
                                name="valor"
                                value={manutencao.valor}
                                onChange={event => setManutencao({
                                    ...manutencao,
                                    valor: event.target.value
                                })}
                                placeholder="0,00"
                                error={erros.valor}
                            />
                        </fieldset>

                        {manutencao.status === "EM_ANDAMENTO" && (
                            <Alert
                                type="warning"
                                message="O veículo ficará indisponível para locações enquanto a manutenção estiver em andamento."
                            />
                        )}

                        <div className="d-flex gap-2">
                            <Button
                                label={
                                    salvando ? "Salvando..." : "Salvar"
                                }
                                variant="success"
                                type="submit"
                                disabled={salvando}
                            />

                            <Button
                                label="Cancelar"
                                variant="secondary"
                                disabled={salvando}
                                onClick={() => navigate("/manutencoes")}
                            />
                        </div>
                    </form>
                </Card>
            )}
        </div>
    );
}