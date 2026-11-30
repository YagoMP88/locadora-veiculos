import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";
import { Modal } from "../../components/Modal";
import type { Locacao } from "../../models/Locacao";
import type { NotaFiscal } from "../../models/NotaFiscal";
import { locacaoService } from "../../service/locacaoService";
import { notaFiscalService } from "../../service/notaFiscalService";

interface DadosNotaFiscal {
    locacao: Locacao;
    notaFiscal?: NotaFiscal;
}

async function carregarDados(
    id: string
): Promise<DadosNotaFiscal> {
    const [locacao, notasFiscais] = await Promise.all([
        locacaoService.buscarPorId(id),
        notaFiscalService.listar()
    ]);

    return {
        locacao,
        notaFiscal: notasFiscais.find(
            item => item.locacaoId === id
        )
    };
}

function formatarMoeda(valor: number): string {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

export function NotaFiscalForm() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    const [dados, setDados] =
        useState<DadosNotaFiscal | null>(null);

    const [erro, setErro] = useState<string>("");

    const [erroCarregamento, setErroCarregamento] =
        useState<string>("");

    const [carregando, setCarregando] =
        useState<boolean>(true);

    const [emitindo, setEmitindo] =
        useState<boolean>(false);

    const [confirmacao, setConfirmacao] =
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
                }
            })
            .catch(() => {
                if (ativo) {
                    setErroCarregamento(
                        "Não foi possível carregar os dados da nota fiscal."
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

    async function emitirNotaFiscal() {
        if (!id || !dados || emitindo) {
            return;
        }

        setErro("");

        try {
            setEmitindo(true);

            const dadosAtuais = await carregarDados(id);

            setDados(dadosAtuais);

            if (dadosAtuais.locacao.status !== "FINALIZADA") {
                setErro(
                    "Somente locações finalizadas podem emitir nota fiscal."
                );

                return;
            }

            if (dadosAtuais.notaFiscal) {
                setErro(
                    "Esta locação já possui uma nota fiscal."
                );

                return;
            }

            const dataEmissao =
                dadosAtuais.locacao.dataDevolucaoReal;

            if (!dataEmissao) {
                setErro(
                    "A locação não possui uma data de devolução registrada."
                );

                return;
            }

            if (
                !Number.isFinite(dadosAtuais.locacao.valorTotal) ||
                dadosAtuais.locacao.valorTotal <= 0
            ) {
                setErro("O valor da locação é inválido.");

                return;
            }

            if (
                dadosAtuais.locacao.valorTotal !==
                    dados.locacao.valorTotal ||
                dataEmissao !== dados.locacao.dataDevolucaoReal
            ) {
                setErro(
                    "Os dados da locação foram alterados. Confira as informações antes de emitir."
                );

                return;
            }

            const notaFiscal: NotaFiscal = {
                numero: `NF-${id}`,
                serie: "1",
                dataEmissao: dataEmissao,
                valor: dadosAtuais.locacao.valorTotal,
                locacaoId: id
            };

            await notaFiscalService.criar(notaFiscal);

            navigate(`/locacoes/${id}`);

        } catch {
            setErro(
                "Não foi possível emitir a nota fiscal."
            );
        } finally {
            setEmitindo(false);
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

    if (carregando || !dados) {
        return <p>Carregando dados da nota fiscal...</p>;
    }

    const { locacao, notaFiscal } = dados;

    if (
        locacao.status !== "FINALIZADA" ||
        notaFiscal ||
        !locacao.dataDevolucaoReal
    ) {
        return (
            <div>
                <Alert
                    type="warning"
                    message={
                        notaFiscal
                            ? "Esta locação já possui uma nota fiscal."
                            : locacao.status !== "FINALIZADA"
                                ? "Somente locações finalizadas podem emitir nota fiscal."
                                : "A locação não possui uma data de devolução registrada."
                    }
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
            <h1 className="mb-4">Emitir nota fiscal</h1>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            <Card title="Dados da nota fiscal">
                <div className="row">
                    <div className="col-md-6">
                        <p>
                            <strong>Número:</strong>{" "}
                            {`NF-${id}`}
                        </p>

                        <p>
                            <strong>Série:</strong> 1
                        </p>
                    </div>

                    <div className="col-md-6">
                        <p>
                            <strong>Data de emissão:</strong>{" "}
                            {locacao.dataDevolucaoReal
                                .split("-")
                                .reverse()
                                .join("/")}
                        </p>

                        <p>
                            <strong>Status da locação:</strong>{" "}
                            <span className="badge bg-success">
                                Finalizada
                            </span>
                        </p>
                    </div>
                </div>

                <div className="border rounded bg-light p-3">
                    <p className="mb-1">
                        Valor da nota fiscal
                    </p>

                    <strong className="text-success fs-4">
                        {formatarMoeda(locacao.valorTotal)}
                    </strong>
                </div>
            </Card>

            <div className="mt-3">
                <Alert
                    type="warning"
                    message="Após a emissão, não será possível emitir outra nota fiscal para esta locação."
                />
            </div>

            <div className="d-flex gap-2">
                <Button
                    label={
                        emitindo
                            ? "Emitindo..."
                            : "Emitir nota fiscal"
                    }
                    variant="success"
                    disabled={emitindo}
                    onClick={() => setConfirmacao(true)}
                />

                <Button
                    label="Cancelar"
                    variant="secondary"
                    disabled={emitindo}
                    onClick={() =>
                        navigate(`/locacoes/${id}`)
                    }
                />
            </div>

            <Modal
                show={confirmacao}
                title="Confirmar emissão"
                onClose={() => {
                    if (!emitindo) {
                        setConfirmacao(false);
                    }
                }}
                onConfirm={emitirNotaFiscal}
            >
                <p>
                    Deseja emitir a nota fiscal desta
                    locação no valor de{" "}
                    <strong>
                        {formatarMoeda(locacao.valorTotal)}
                    </strong>?
                </p>
            </Modal>
        </div>
    );
}