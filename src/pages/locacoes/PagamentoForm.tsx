import { useEffect, useState } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";
import { pagamentoInicial } from "../../models/Pagamento";
import type {
    Pagamento,
    FormaPagamento,
    StatusPagamento
} from "../../models/Pagamento";
import type { Locacao } from "../../models/Locacao";
import { locacaoService } from "../../service/locacaoService";
import { pagamentoService } from "../../service/pagamentoService";

type DadosFormulario = Omit<Pagamento, "valor"> & {
    valor: string;
};

type ErrosPagamento = Partial<Record<
    "data" | "valor" | "forma" | "status",
    string
>>;

function formatarMoeda(valor: number): string {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

export function PagamentoForm() {
    const navigate = useNavigate();

    const { id, pagamentoId } = useParams<{
        id: string;
        pagamentoId: string;
    }>();

    const [locacao, setLocacao] =
        useState<Locacao | null>(null);

    const [pagamento, setPagamento] =
        useState<DadosFormulario>({
            ...pagamentoInicial,
            valor: ""
        });

    const [erros, setErros] =
        useState<ErrosPagamento>({});

    const [erro, setErro] = useState<string>("");
    const [erroCarregamento, setErroCarregamento] =
        useState<string>("");

    const [carregando, setCarregando] =
        useState<boolean>(true);

    const [salvando, setSalvando] =
        useState<boolean>(false);

    useEffect(() => {
        let ativo = true;

        if (!id) {
            return;
        }

        Promise.all([
            locacaoService.buscarPorId(id),
            pagamentoId
                ? pagamentoService.buscarPorId(pagamentoId)
                : Promise.resolve(null)
        ])
            .then(([locacaoEncontrada, pagamentoEncontrado]) => {
                if (!ativo) {
                    return;
                }

                if (
                    pagamentoEncontrado &&
                    pagamentoEncontrado.locacaoId !== id
                ) {
                    setErroCarregamento(
                        "O pagamento não pertence a esta locação."
                    );

                    return;
                }

                setLocacao(locacaoEncontrada);

                if (pagamentoEncontrado) {
                    setPagamento({
                        ...pagamentoEncontrado,
                        valor: String(
                            pagamentoEncontrado.valor
                        ).replace(".", ",")
                    });
                }
            })
            .catch(() => {
                if (ativo) {
                    setErroCarregamento(
                        "Não foi possível carregar os dados do pagamento."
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
    }, [id, pagamentoId]);

    async function salvar(
        event: SubmitEvent<HTMLFormElement>
    ) {
        event.preventDefault();

        if (!id || !locacao || salvando) {
            return;
        }

        setErro("");
        setErros({});

        const novosErros: ErrosPagamento = {};

        const valorTexto = pagamento.valor.trim();

        const valor = Number(
            valorTexto.replace(",", ".")
        );

        if (!pagamento.data) {
            novosErros.data =
                "Informe a data do pagamento.";
        }

        if (
            !/^\d+([,.]\d{1,2})?$/.test(valorTexto) ||
            !Number.isFinite(valor) ||
            valor <= 0 ||
            valor > 1000000
        ) {
            novosErros.valor =
                "Informe um valor maior que zero, com até duas casas decimais.";
        }

        const formasValidas: FormaPagamento[] = [
            "DINHEIRO",
            "PIX",
            "CREDITO",
            "DEBITO"
        ];

        if (!formasValidas.includes(pagamento.forma)) {
            novosErros.forma =
                "Selecione uma forma de pagamento válida.";
        }

        const statusValidos: StatusPagamento[] = [
            "PENDENTE",
            "PAGO",
            "CANCELADO"
        ];

        if (!statusValidos.includes(pagamento.status)) {
            novosErros.status =
                "Selecione um status válido.";
        }

        setErros(novosErros);

        if (Object.keys(novosErros).length > 0) {
            return;
        }

        try {
            setSalvando(true);

            const locacaoAtual =
                await locacaoService.buscarPorId(id);

            if (locacaoAtual.status === "CANCELADA") {
                setErro(
                    "Não é possível alterar pagamentos de uma locação cancelada."
                );

                return;
            }

            const dados: Pagamento = {
                data: pagamento.data,
                valor: Math.round(valor * 100) / 100,
                forma: pagamento.forma,
                status: pagamento.status,
                locacaoId: id
            };

            if (pagamentoId) {
                const pagamentoAtual =
                    await pagamentoService.buscarPorId(
                        pagamentoId
                    );

                if (pagamentoAtual.locacaoId !== id) {
                    setErro(
                        "O pagamento não pertence a esta locação."
                    );

                    return;
                }

                await pagamentoService.atualizar(
                    pagamentoId,
                    {
                        ...dados,
                        id: pagamentoId
                    }
                );
            } else {
                await pagamentoService.criar(dados);
            }

            navigate(`/locacoes/${id}`);

        } catch {
            setErro(
                "Não foi possível salvar o pagamento."
            );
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
                    onClick={() =>
                        navigate("/locacoes")
                    }
                />
            </div>
        );
    }

    if (carregando || !locacao) {
        return <p>Carregando dados do pagamento...</p>;
    }

    if (locacao.status === "CANCELADA") {
        return (
            <div>
                <Alert
                    type="warning"
                    message="Não é possível alterar pagamentos de uma locação cancelada."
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

    return (
        <div className="mb-4">
            <h1 className="mb-4">
                {pagamentoId
                    ? "Editar pagamento"
                    : "Novo pagamento"
                }
            </h1>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            <div className="mb-3">
                <Card title="Dados da locação">
                    <p className="mb-1">
                        <strong>Locação:</strong>{" "}
                        {id}
                    </p>

                    <p className="mb-0">
                        <strong>Valor total:</strong>{" "}
                        {formatarMoeda(locacao.valorTotal)}
                    </p>
                </Card>
            </div>

            <Card title="Dados do pagamento">
                <form
                    onSubmit={salvar}
                    onChange={() => setErros({})}
                    noValidate
                >
                    <fieldset disabled={salvando}>
                        <div className="row">
                            <div className="col-md-6">
                                <Input
                                    label="Data do pagamento"
                                    name="data"
                                    type="date"
                                    value={pagamento.data}
                                    onChange={event =>
                                        setPagamento({
                                            ...pagamento,
                                            data: event.target.value
                                        })
                                    }
                                    error={erros.data}
                                />
                            </div>

                            <div className="col-md-6">
                                <Input
                                    label="Valor (R$)"
                                    name="valor"
                                    value={pagamento.valor}
                                    onChange={event =>
                                        setPagamento({
                                            ...pagamento,
                                            valor: event.target.value
                                        })
                                    }
                                    placeholder="0,00"
                                    error={erros.valor}
                                />
                            </div>
                        </div>

                        <div className="row">
                            <div className="col-md-6">
                                <Select
                                    label="Forma de pagamento"
                                    name="forma"
                                    value={pagamento.forma}
                                    options={[
                                        {
                                            value: "DINHEIRO",
                                            label: "Dinheiro"
                                        },
                                        {
                                            value: "PIX",
                                            label: "Pix"
                                        },
                                        {
                                            value: "CREDITO",
                                            label: "Cartão de crédito"
                                        },
                                        {
                                            value: "DEBITO",
                                            label: "Cartão de débito"
                                        }
                                    ]}
                                    onChange={event =>
                                        setPagamento({
                                            ...pagamento,
                                            forma: event.target.value as FormaPagamento
                                        })
                                    }
                                    error={erros.forma}
                                />
                            </div>

                            <div className="col-md-6">
                                <Select
                                    label="Status"
                                    name="status"
                                    value={pagamento.status}
                                    options={[
                                        {
                                            value: "PENDENTE",
                                            label: "Pendente"
                                        },
                                        {
                                            value: "PAGO",
                                            label: "Pago"
                                        },
                                        {
                                            value: "CANCELADO",
                                            label: "Cancelado"
                                        }
                                    ]}
                                    onChange={event =>
                                        setPagamento({
                                            ...pagamento,
                                            status: event.target.value as StatusPagamento
                                        })
                                    }
                                    error={erros.status}
                                />
                            </div>
                        </div>
                    </fieldset>

                    <div className="d-flex gap-2">
                        <Button
                            label={
                                salvando
                                    ? "Salvando..."
                                    : "Salvar pagamento"
                            }
                            variant="success"
                            type="submit"
                            disabled={salvando}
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
            </Card>
        </div>
    );
}