import { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";
import { Modal } from "../../components/Modal";
import type { Locacao } from "../../models/Locacao";
import type { Pagamento } from "../../models/Pagamento";
import { locacaoService } from "../../service/locacaoService";
import { pagamentoService } from "../../service/pagamentoService";

interface DadosCancelamento {
    locacao: Locacao;
    pagamentos: Pagamento[];
}

async function carregarDados(
    id: string
): Promise<DadosCancelamento> {
    const [locacao, pagamentos] = await Promise.all([
        locacaoService.buscarPorId(id),
        pagamentoService.listar()
    ]);

    return {
        locacao,
        pagamentos: pagamentos.filter(
            pagamento => pagamento.locacaoId === id
        )
    };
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

function possuiPagamentoPago(
    pagamentos: Pagamento[]
): boolean {
    return pagamentos.some(
        pagamento => pagamento.status === "PAGO"
    );
}

export function CancelamentoForm() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    const [dados, setDados] =
        useState<DadosCancelamento | null>(null);

    const [erro, setErro] = useState<string>("");

    const [erroCarregamento, setErroCarregamento] =
        useState<string>("");

    const [carregando, setCarregando] =
        useState<boolean>(true);

    const [cancelando, setCancelando] =
        useState<boolean>(false);

    const [confirmacao, setConfirmacao] =
        useState<boolean>(false);

    const [falhaCritica, setFalhaCritica] =
        useState<boolean>(false);

    const operacaoEmAndamento = useRef(false);

    useEffect(() => {
        let ativo = true;

        if (!id) {
            return;
        }

        carregarDados(id)
            .then(resultado => {
                if (ativo) {
                    setDados(resultado);
                }
            })
            .catch(() => {
                if (ativo) {
                    setErroCarregamento(
                        "Não foi possível carregar os dados da locação."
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

    async function cancelarLocacao() {
        if (
            !id ||
            !dados ||
            dados.locacao.id !== id ||
            operacaoEmAndamento.current ||
            falhaCritica
        ) {
            return;
        }

        setErro("");

        let dadosOriginais: DadosCancelamento | undefined;

        const pagamentosAlterados: Pagamento[] = [];

        let tentouCancelarLocacao = false;

        try {
            operacaoEmAndamento.current = true;
            setCancelando(true);

            const dadosAtuais = await carregarDados(id);

            setDados(dadosAtuais);

            if (dadosAtuais.locacao.status !== "ABERTA") {
                setErro(
                    "Somente locações abertas podem ser canceladas."
                );

                return;
            }

            if (possuiPagamentoPago(dadosAtuais.pagamentos)) {
                setErro(
                    "Não é possível cancelar uma locação que possui pagamentos pagos."
                );

                return;
            }

            dadosOriginais = dadosAtuais;

            const pagamentosPendentes =
                dadosAtuais.pagamentos.filter(
                    pagamento => pagamento.status === "PENDENTE"
                );

            for (const pagamento of pagamentosPendentes) {
                if (!pagamento.id) {
                    throw new Error("Pagamento sem ID.");
                }

                pagamentosAlterados.push(pagamento);

                await pagamentoService.atualizar(
                    pagamento.id,
                    {
                        ...pagamento,
                        status: "CANCELADO"
                    }
                );
            }

            const locacaoCancelada: Locacao = {
                ...dadosAtuais.locacao,
                status: "CANCELADA"
            };

            tentouCancelarLocacao = true;

            await locacaoService.atualizar(
                id,
                locacaoCancelada
            );

            navigate(`/locacoes/${id}`);

        } catch {
            if (
                dadosOriginais &&
                (
                    pagamentosAlterados.length > 0 ||
                    tentouCancelarLocacao
                )
            ) {
                try {
                    if (tentouCancelarLocacao) {
                        await locacaoService.atualizar(
                            id,
                            dadosOriginais.locacao
                        );
                    }

                    for (const pagamento of pagamentosAlterados) {
                        if (pagamento.id) {
                            await pagamentoService.atualizar(
                                pagamento.id,
                                pagamento
                            );
                        }
                    }

                    setDados(dadosOriginais);

                    setErro(
                        "Não foi possível cancelar a locação. As alterações parciais foram revertidas."
                    );

                } catch {
                    setFalhaCritica(true);

                    setErro(
                        "O cancelamento ficou incompleto. Verifique os registros antes de tentar novamente."
                    );
                }
            } else {
                setErro(
                    "Não foi possível cancelar a locação."
                );
            }
        } finally {
            operacaoEmAndamento.current = false;
            setCancelando(false);
            setConfirmacao(false);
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

    if (
        carregando ||
        !dados ||
        dados.locacao.id !== id
    ) {
        return <p>Carregando dados da locação...</p>;
    }

    const { locacao, pagamentos } = dados;

    if (locacao.status !== "ABERTA") {
        return (
            <div>
                <Alert
                    type="warning"
                    message="Somente locações abertas podem ser canceladas."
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

    const possuiPagamentosPagos =
        possuiPagamentoPago(pagamentos);

    const pagamentosPendentes = pagamentos.filter(
        pagamento => pagamento.status === "PENDENTE"
    );

    const totalPago = pagamentos
        .filter(pagamento => pagamento.status === "PAGO")
        .reduce(
            (total, pagamento) => total + pagamento.valor,
            0
        );

    const totalPendente = pagamentosPendentes.reduce(
        (total, pagamento) => total + pagamento.valor,
        0
    );

    return (
        <div className="mb-4">
            <h1 className="mb-4">Cancelar locação</h1>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            <Card title="Dados da locação">
                <div className="row">
                    <div className="col-md-6">
                        <p>
                            <strong>Locação:</strong>{" "}
                            {id}
                        </p>

                        <p>
                            <strong>Data de retirada:</strong>{" "}
                            {formatarData(locacao.dataRetirada)}
                        </p>
                    </div>

                    <div className="col-md-6">
                        <p>
                            <strong>Devolução prevista:</strong>{" "}
                            {formatarData(
                                locacao.dataDevolucaoPrevista
                            )}
                        </p>

                        <p>
                            <strong>Status:</strong>{" "}
                            <span className="badge bg-primary">
                                Aberta
                            </span>
                        </p>
                    </div>
                </div>

                <div className="border rounded bg-light p-3">
                    <div className="row">
                        <div className="col-md-4">
                            <p className="mb-1">
                                Valor contratado
                            </p>

                            <strong className="fs-5">
                                {formatarMoeda(locacao.valorTotal)}
                            </strong>
                        </div>

                        <div className="col-md-4">
                            <p className="mb-1">Total pago</p>

                            <strong className="text-success fs-5">
                                {formatarMoeda(totalPago)}
                            </strong>
                        </div>

                        <div className="col-md-4">
                            <p className="mb-1">
                                Pagamentos pendentes
                            </p>

                            <strong className="fs-5">
                                {formatarMoeda(totalPendente)}
                            </strong>
                        </div>
                    </div>
                </div>
            </Card>

            <div className="mt-3">
                {possuiPagamentosPagos ? (
                    <Alert
                        type="danger"
                        message="A locação possui pagamentos pagos e não pode ser cancelada."
                    />
                ) : (
                    <Alert
                        type="warning"
                        message="O cancelamento é definitivo. Os pagamentos pendentes serão cancelados, o veículo será liberado e o histórico será preservado."
                    />
                )}
            </div>

            <div className="d-flex gap-2">
                <Button
                    label={
                        cancelando
                            ? "Cancelando..."
                            : "Cancelar locação"
                    }
                    variant="danger"
                    disabled={
                        cancelando ||
                        possuiPagamentosPagos ||
                        falhaCritica
                    }
                    onClick={() =>
                        setConfirmacao(true)
                    }
                />

                <Button
                    label="Voltar"
                    variant="secondary"
                    disabled={cancelando}
                    onClick={() =>
                        navigate(`/locacoes/${id}`)
                    }
                />
            </div>

            <Modal
                show={confirmacao}
                title="Confirmar cancelamento"
                onClose={() => {
                    if (!operacaoEmAndamento.current) {
                        setConfirmacao(false);
                    }
                }}
                onConfirm={cancelarLocacao}
            >
                <p>
                    Deseja realmente cancelar esta locação?
                </p>

                <p>
                    Pagamentos pendentes que serão cancelados:{" "}
                    <strong>
                        {pagamentosPendentes.length}
                    </strong>
                </p>
            </Modal>
        </div>
    );
}