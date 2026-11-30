import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";
import {
    calcularDiarias,
    calcularValorLocacao
} from "../../models/Locacao";
import type { Locacao } from "../../models/Locacao";
import type { Veiculo } from "../../models/Veiculo";
import type { Vistoria } from "../../models/Vistoria";
import { locacaoService } from "../../service/locacaoService";
import { veiculoService } from "../../service/veiculoService";
import { vistoriaService } from "../../service/vistoriaService";

interface DadosDevolucao {
    locacao: Locacao;
    veiculo: Veiculo;
    vistorias: Vistoria[];
}

type ErrosDevolucao = Partial<Record<
    "dataDevolucao" |
    "kmDevolucao" |
    "nivelCombustivel",
    string
>>;

async function carregarDados(id: string): Promise<DadosDevolucao> {
    const locacao = await locacaoService.buscarPorId(id);

    const [veiculo, vistorias] = await Promise.all([
        veiculoService.buscarPorId(locacao.veiculoId),
        vistoriaService.listar()
    ]);

    return {
        locacao,
        veiculo,
        vistorias: vistorias.filter(
            item => item.locacaoId === id
        )
    };
}

function calcularDiariaOriginal(locacao: Locacao): number {
    const diariasPrevistas = calcularDiarias(
        locacao.dataRetirada,
        locacao.dataDevolucaoPrevista
    );

    return diariasPrevistas > 0
        ? Math.round(
            locacao.valorTotal / diariasPrevistas * 100
        ) / 100
        : 0;
}

function calcularDiariasReais(
    dataRetirada: string,
    dataDevolucao: string
): number {
    if (!dataDevolucao || dataDevolucao < dataRetirada) {
        return 0;
    }

    return Math.max(
        1,
        calcularDiarias(dataRetirada, dataDevolucao)
    );
}

function formatarMoeda(valor: number): string {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function formatarData(data: string): string {
    return data.split("-").reverse().join("/");
}

export function DevolucaoForm() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    const [dados, setDados] =
        useState<DadosDevolucao | null>(null);

    const [dataDevolucao, setDataDevolucao] =
        useState<string>("");

    const [kmDevolucao, setKmDevolucao] =
        useState<string>("");

    const [nivelCombustivel, setNivelCombustivel] =
        useState<string>("");

    const [observacoes, setObservacoes] =
        useState<string>("");

    const [erros, setErros] =
        useState<ErrosDevolucao>({});

    const [erro, setErro] = useState<string>("");
    const [erroCarregamento, setErroCarregamento] =
        useState<string>("");

    const [carregando, setCarregando] =
        useState<boolean>(true);

    const [salvando, setSalvando] =
        useState<boolean>(false);

    const [falhaCritica, setFalhaCritica] =
        useState<boolean>(false);

    useEffect(() => {
        let ativo = true;

        if (!id) {
            return;
        }

        carregarDados(id)
            .then(resultado => {
                if (ativo) {
                    setDados(resultado);

                    setKmDevolucao(
                        String(Math.max(
                            resultado.locacao.kmRetirada,
                            resultado.veiculo.kmRodado
                        ))
                    );
                }
            })
            .catch(() => {
                if (ativo) {
                    setErroCarregamento(
                        "Não foi possível carregar os dados da devolução."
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

    const valorDiaria = dados
        ? calcularDiariaOriginal(dados.locacao)
        : 0;

    const quantidadeDiarias = dados
        ? calcularDiariasReais(
            dados.locacao.dataRetirada,
            dataDevolucao
        )
        : 0;

    const valorTotal = calcularValorLocacao(
        quantidadeDiarias,
        valorDiaria
    );

    function validarDevolucao(
        dadosAtuais: DadosDevolucao
    ): boolean {
        const novosErros: ErrosDevolucao = {};

        const { locacao, veiculo, vistorias } = dadosAtuais;

        if (locacao.status !== "ABERTA") {
            setErro(
                "Somente locações abertas podem ser finalizadas."
            );

            return false;
        }

        if (vistorias.some(
            item => item.tipo === "DEVOLUCAO"
        )) {
            setErro(
                "Esta locação já possui uma vistoria de devolução."
            );

            return false;
        }

        if (!Number.isFinite(calcularDiariaOriginal(locacao)) ||
            calcularDiariaOriginal(locacao) <= 0
        ) {
            setErro(
                "Não foi possível identificar o valor original da diária."
            );

            return false;
        }

        if (!dataDevolucao) {
            novosErros.dataDevolucao =
                "Informe a data de devolução.";
        } else if (
            dataDevolucao < locacao.dataRetirada
        ) {
            novosErros.dataDevolucao =
                "A devolução não pode ser anterior à retirada.";
        }

        const km = Number(kmDevolucao);

        const kmMinimo = Math.max(
            locacao.kmRetirada,
            veiculo.kmRodado
        );

        if (
            !/^\d+$/.test(kmDevolucao.trim()) ||
            !Number.isSafeInteger(km) ||
            km < 0
        ) {
            novosErros.kmDevolucao =
                "Informe uma quilometragem válida.";
        } else if (km < kmMinimo) {
            novosErros.kmDevolucao =
                `A quilometragem não pode ser inferior a ${kmMinimo} km.`;
        }

        if (!nivelCombustivel) {
            novosErros.nivelCombustivel =
                "Selecione o nível de combustível.";
        }

        setErros(novosErros);

        return Object.keys(novosErros).length === 0;
    }

    async function salvar(
        event: SubmitEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (!id || !dados || salvando || falhaCritica) {
            return;
        }

        setErro("");
        setErros({});

        if (!validarDevolucao(dados)) {
            return;
        }

        let dadosOriginais: DadosDevolucao | undefined;

        let tentouCriarVistoria = false;
        let tentouAtualizarVeiculo = false;
        let tentouFinalizarLocacao = false;

        try {
            setSalvando(true);

            const dadosAtuais = await carregarDados(id);

            setDados(dadosAtuais);

            if (!validarDevolucao(dadosAtuais)) {
                return;
            }

            dadosOriginais = dadosAtuais;

            const diariaAtual = calcularDiariaOriginal(
                dadosAtuais.locacao
            );

            const diariasReais = calcularDiariasReais(
                dadosAtuais.locacao.dataRetirada,
                dataDevolucao
            );

            const totalAtualizado = calcularValorLocacao(
                diariasReais,
                diariaAtual
            );

            if (totalAtualizado !== valorTotal) {
                setErro(
                    "Os dados da locação foram alterados. Confira o novo valor antes de finalizar."
                );

                return;
            }

            if (
                !Number.isFinite(totalAtualizado) ||
                totalAtualizado <= 0 ||
                totalAtualizado > 1000000
            ) {
                setErro(
                    "O valor final da locação deve ser maior que zero e de até R$ 1.000.000,00."
                );

                return;
            }

            const km = Number(kmDevolucao);

            const vistoria: Vistoria = {
                tipo: "DEVOLUCAO",
                data: dataDevolucao,
                km,
                nivelCombustivel,
                observacoes: observacoes.trim(),
                locacaoId: id
            };

            const veiculoAtualizado: Veiculo = {
                ...dadosAtuais.veiculo,
                kmRodado: km
            };

            const locacaoFinalizada: Locacao = {
                ...dadosAtuais.locacao,
                dataDevolucaoReal: dataDevolucao,
                kmDevolucao: km,
                valorTotal: totalAtualizado,
                status: "FINALIZADA"
            };

            tentouCriarVistoria = true;

            await vistoriaService.criar(vistoria);

            tentouAtualizarVeiculo = true;

            await veiculoService.atualizar(
                dadosAtuais.locacao.veiculoId,
                veiculoAtualizado
            );

            tentouFinalizarLocacao = true;

            await locacaoService.atualizar(
                id,
                locacaoFinalizada
            );

            navigate(`/locacoes/${id}`);

        } catch {
            if (dadosOriginais && tentouCriarVistoria) {
                try {
                    if (tentouFinalizarLocacao) {
                        await locacaoService.atualizar(
                            id,
                            dadosOriginais.locacao
                        );
                    }

                    if (tentouAtualizarVeiculo) {
                        await veiculoService.atualizar(
                            dadosOriginais.locacao.veiculoId,
                            dadosOriginais.veiculo
                        );
                    }

                    const vistorias =
                        await vistoriaService.listar();

                    for (const vistoria of vistorias) {
                        if (
                            vistoria.locacaoId === id &&
                            vistoria.tipo === "DEVOLUCAO" &&
                            vistoria.id
                        ) {
                            await vistoriaService.excluir(
                                vistoria.id
                            );
                        }
                    }

                    setErro(
                        "Não foi possível finalizar a locação. As alterações parciais foram revertidas."
                    );

                } catch {
                    setFalhaCritica(true);

                    setErro(
                        "A devolução ficou incompleta. Verifique os registros antes de tentar novamente."
                    );
                }
            } else {
                setErro(
                    "Não foi possível finalizar a locação."
                );
            }
        } finally {
            setSalvando(false);
        }
    }

    if (!id || erroCarregamento) {
        return (
            <div>
                <Alert
                    type="danger"
                    message={
                        erroCarregamento ||
                        "Locação não encontrada."
                    }
                />

                <Button
                    label="Voltar"
                    variant="secondary"
                    onClick={() => navigate("/locacoes")}
                />
            </div>
        );
    }

    if (carregando || !dados) {
        return <p>Carregando dados da devolução...</p>;
    }

    const { locacao, veiculo } = dados;

    if (locacao.status !== "ABERTA") {
        return (
            <div>
                <Alert
                    type="warning"
                    message="Somente locações abertas podem ser finalizadas."
                />

                <Button
                    label="Voltar"
                    variant="secondary"
                    onClick={() =>
                        navigate(`/locacoes/${id}`)
                    }
                />
            </div>
        );
    }

    const diferencaValor = Math.round(
        (valorTotal - locacao.valorTotal) * 100
    ) / 100;

    return (
        <div className="mb-4">
            <h1 className="mb-4">
                Registrar devolução
            </h1>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            <Card title="Dados da locação">
                <div className="row">
                    <div className="col-md-4">
                        <p>
                            <strong>Veículo:</strong>{" "}
                            {veiculo.placa}
                        </p>

                        <p>
                            <strong>Data de retirada:</strong>{" "}
                            {formatarData(locacao.dataRetirada)}
                        </p>
                    </div>

                    <div className="col-md-4">
                        <p>
                            <strong>Devolução prevista:</strong>{" "}
                            {formatarData(
                                locacao.dataDevolucaoPrevista
                            )}
                        </p>

                        <p>
                            <strong>Km de retirada:</strong>{" "}
                            {locacao.kmRetirada.toLocaleString(
                                "pt-BR"
                            )} km
                        </p>
                    </div>

                    <div className="col-md-4">
                        <p>
                            <strong>Valor da diária:</strong>{" "}
                            {formatarMoeda(valorDiaria)}
                        </p>

                        <p>
                            <strong>Valor previsto:</strong>{" "}
                            {formatarMoeda(locacao.valorTotal)}
                        </p>
                    </div>
                </div>
            </Card>

            <form
                className="mt-3"
                onSubmit={salvar}
                onChange={() => setErros({})}
                noValidate
            >
                <fieldset disabled={salvando || falhaCritica}>
                    <Card title="Vistoria de devolução">
                        <div className="row">
                            <div className="col-md-4">
                                <Input
                                    label="Data de devolução real"
                                    name="dataDevolucao"
                                    type="date"
                                    value={dataDevolucao}
                                    onChange={event =>
                                        setDataDevolucao(
                                            event.target.value
                                        )
                                    }
                                    error={erros.dataDevolucao}
                                />
                            </div>

                            <div className="col-md-4">
                                <Input
                                    label="Quilometragem de devolução (km)"
                                    name="kmDevolucao"
                                    value={kmDevolucao}
                                    onChange={event =>
                                        setKmDevolucao(
                                            event.target.value
                                        )
                                    }
                                    error={erros.kmDevolucao}
                                />
                            </div>

                            <div className="col-md-4">
                                <Select
                                    label="Nível de combustível"
                                    name="nivelCombustivel"
                                    value={nivelCombustivel}
                                    options={[
                                        {
                                            value: "Vazio",
                                            label: "Vazio"
                                        },
                                        {
                                            value: "1/4",
                                            label: "1/4"
                                        },
                                        {
                                            value: "1/2",
                                            label: "1/2"
                                        },
                                        {
                                            value: "3/4",
                                            label: "3/4"
                                        },
                                        {
                                            value: "Cheio",
                                            label: "Cheio"
                                        }
                                    ]}
                                    onChange={event =>
                                        setNivelCombustivel(
                                            event.target.value
                                        )
                                    }
                                    error={erros.nivelCombustivel}
                                />
                            </div>
                        </div>

                        <TextArea
                            label="Observações"
                            name="observacoes"
                            value={observacoes}
                            onChange={event =>
                                setObservacoes(
                                    event.target.value
                                )
                            }
                            placeholder="Informe as condições do veículo na devolução"
                            rows={4}
                        />
                    </Card>
                </fieldset>

                <div className="mt-3">
                    <Card title="Resumo da devolução">
                        <div className="row">
                            <div className="col-md-3">
                                <p className="mb-1">
                                    Diárias realizadas
                                </p>

                                <strong>
                                    {quantidadeDiarias || "-"}
                                </strong>
                            </div>

                            <div className="col-md-3">
                                <p className="mb-1">
                                    Valor previsto
                                </p>

                                <strong>
                                    {formatarMoeda(
                                        locacao.valorTotal
                                    )}
                                </strong>
                            </div>

                            <div className="col-md-3">
                                <p className="mb-1">
                                    Diferença de valor
                                </p>

                                <strong className={
                                    diferencaValor > 0
                                        ? "text-danger"
                                        : diferencaValor < 0
                                            ? "text-success"
                                            : ""
                                }>
                                    {quantidadeDiarias
                                        ? formatarMoeda(
                                            diferencaValor
                                        )
                                        : "-"
                                    }
                                </strong>
                            </div>

                            <div className="col-md-3">
                                <p className="mb-1">
                                    Valor total final
                                </p>

                                <strong className="text-success fs-5">
                                    {quantidadeDiarias
                                        ? formatarMoeda(valorTotal)
                                        : "-"
                                    }
                                </strong>
                            </div>
                        </div>
                    </Card>
                </div>

                <div className="mt-3">
                    <Alert
                        type="warning"
                        message="Ao confirmar a devolução, a locação será finalizada e a quilometragem do veículo será atualizada."
                    />
                </div>

                <div className="d-flex gap-2 mt-3">
                    <Button
                        label={
                            salvando
                                ? "Finalizando..."
                                : "Finalizar locação"
                        }
                        variant="success"
                        type="submit"
                        disabled={salvando || falhaCritica}
                    />

                    <Button
                        label="Cancelar"
                        variant="secondary"
                        disabled={salvando}
                        onClick={() =>
                            navigate(`/locacoes/${id}`)
                        }
                    />
                </div>
            </form>
        </div>
    );
}