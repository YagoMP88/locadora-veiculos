import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card } from "../../components/Card";
import { Button } from "../../components/Button";
import { Alert } from "../../components/Alert";
import { Table } from "../../components/Table";
import type { Locacao, StatusLocacao } from "../../models/Locacao";
import type { Cliente } from "../../models/Cliente";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import type { Categoria } from "../../models/Categoria";
import type { Contrato } from "../../models/Contrato";
import type { Vistoria } from "../../models/Vistoria";
import type { Pagamento } from "../../models/Pagamento";
import type { NotaFiscal } from "../../models/NotaFiscal";
import { locacaoService } from "../../service/locacaoService";
import { clienteService } from "../../service/clienteService";
import { veiculoService } from "../../service/veiculoService";
import { modeloService } from "../../service/modeloService";
import { categoriaService } from "../../service/categoriaService";
import { contratoService } from "../../service/contratoService";
import { vistoriaService } from "../../service/vistoriaService";
import { pagamentoService } from "../../service/pagamentoService";
import { notaFiscalService } from "../../service/notaFiscalService";

interface DadosDetalhe {
    locacao: Locacao;
    cliente: Cliente;
    veiculo: Veiculo;
    modelo: Modelo;
    categoria: Categoria;
    contrato?: Contrato;
    vistorias: Vistoria[];
    pagamentos: Pagamento[];
    notaFiscal?: NotaFiscal;
}

async function carregarDetalhes(id: string): Promise<DadosDetalhe> {
    const locacao = await locacaoService.buscarPorId(id);

    const [
        cliente,
        veiculo,
        contratos,
        vistorias,
        pagamentos,
        notasFiscais
    ] = await Promise.all([
        clienteService.buscarPorId(locacao.clienteId),
        veiculoService.buscarPorId(locacao.veiculoId),
        contratoService.listar(),
        vistoriaService.listar(),
        pagamentoService.listar(),
        notaFiscalService.listar()
    ]);

    const modelo = await modeloService.buscarPorId(
        veiculo.modeloId
    );

    const categoria = await categoriaService.buscarPorId(
        modelo.categoriaId
    );

    return {
        locacao,
        cliente,
        veiculo,
        modelo,
        categoria,
        contrato: contratos.find(
            item => item.locacaoId === id
        ),
        vistorias: vistorias.filter(
            item => item.locacaoId === id
        ),
        pagamentos: pagamentos.filter(
            item => item.locacaoId === id
        ),
        notaFiscal: notasFiscais.find(
            item => item.locacaoId === id
        )
    };
}

function formatarData(data?: string): string {
    return data
        ? data.split("-").reverse().join("/")
        : "-";
}

function formatarMoeda(valor: number): string {
    return valor.toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL"
    });
}

function formatarKm(km?: number): string {
    return km !== undefined
        ? `${km.toLocaleString("pt-BR")} km`
        : "-";
}

function renderizarStatus(status: StatusLocacao) {
    switch (status) {
        case "ABERTA":
            return (
                <span className="badge bg-primary">
                    Aberta
                </span>
            );

        case "FINALIZADA":
            return (
                <span className="badge bg-success">
                    Finalizada
                </span>
            );

        case "CANCELADA":
            return (
                <span className="badge bg-danger">
                    Cancelada
                </span>
            );
    }
}

export function LocacaoDetalhe() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    const [dados, setDados] =
        useState<DadosDetalhe | null>(null);

    const [erro, setErro] = useState<string>("");
    const [carregando, setCarregando] =
        useState<boolean>(true);

    useEffect(() => {
        let ativo = true;

        if (!id) {
            return;
        }

        carregarDetalhes(id)
            .then(resultado => {
                if (ativo) {
                    setDados(resultado);
                }
            })
            .catch(() => {
                if (ativo) {
                    setErro(
                        "Não foi possível carregar os detalhes da locação."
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

    if (!id || erro) {
        return (
            <div>
                <Alert
                    type="danger"
                    message={erro || "Locação não encontrada."}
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
        return <p>Carregando detalhes da locação...</p>;
    }

    const {
        locacao,
        cliente,
        veiculo,
        modelo,
        categoria,
        contrato,
        vistorias,
        pagamentos,
        notaFiscal
    } = dados;

    const totalPago = Math.round(
        pagamentos
            .filter(pagamento => pagamento.status === "PAGO")
            .reduce(
                (total, pagamento) => total + pagamento.valor,
                0
            ) * 100
    ) / 100;

    const saldoRestante = locacao.status === "CANCELADA" ? 0
        : Math.max(0,Math.round((locacao.valorTotal - totalPago) * 100) / 100
        );

    return (
        <div className="mb-4">
            <div className="d-flex justify-content-between align-items-center flex-wrap gap-2 mb-4">
                <div>
                    <h1 className="mb-1">
                        Detalhes da locação
                    </h1>

                    <div className="fs-5">
                        {renderizarStatus(locacao.status)}
                    </div>
                </div>

                <div className="d-flex gap-2 flex-wrap">
                    {locacao.status === "ABERTA" && (
                        <>
                            <Button
                                label="Registrar devolução"
                                variant="success"
                                onClick={() =>
                                    navigate(`/locacoes/${id}/devolucao`)
                                }
                            />

                            <Button
                                label="Cancelar locação"
                                variant="danger"
                                onClick={() =>
                                    navigate(`/locacoes/${id}/cancelamento`)
                                }
                            />
                        </>
                    )}

                    <Button
                        label="Voltar"
                        variant="secondary"
                        onClick={() => navigate("/locacoes")}
                    />
                </div>
            </div>

            {locacao.status === "CANCELADA" && (
                <Alert
                    type="warning"
                    message="Esta locação foi cancelada. Os dados abaixo foram preservados para consulta do histórico."
                />
            )}

            <Card title="Dados da locação">
                <div className="row">
                    <div className="col-md-4">
                        <p>
                            <strong>Data de retirada:</strong>{" "}
                            {formatarData(locacao.dataRetirada)}
                        </p>

                        <p>
                            <strong>Devolução prevista:</strong>{" "}
                            {formatarData(
                                locacao.dataDevolucaoPrevista
                            )}
                        </p>

                        <p>
                            <strong>Devolução real:</strong>{" "}
                            {formatarData(
                                locacao.dataDevolucaoReal
                            )}
                        </p>
                    </div>

                    <div className="col-md-4">
                        <p>
                            <strong>Km de retirada:</strong>{" "}
                            {formatarKm(locacao.kmRetirada)}
                        </p>

                        <p>
                            <strong>Km de devolução:</strong>{" "}
                            {formatarKm(locacao.kmDevolucao)}
                        </p>

                        <p>
                            <strong>Valor total:</strong>{" "}
                            <span className="text-success fw-bold">
                                {formatarMoeda(locacao.valorTotal)}
                            </span>
                        </p>
                    </div>

                    <div className="col-md-4">
                        <p>
                            <strong>Número do contrato:</strong>{" "}
                            {contrato?.numero ?? "-"}
                        </p>

                        <p>
                            <strong>Status:</strong>{" "}
                            {renderizarStatus(locacao.status)}
                        </p>
                    </div>
                </div>
            </Card>

            <div className="row g-3 mt-1">
                <div className="col-md-6">
                    <Card title="Cliente">
                        <p>
                            <strong>Nome:</strong>{" "}
                            {cliente.nome}
                        </p>

                        <p>
                            <strong>CPF:</strong>{" "}
                            {cliente.cpf.replace(
                                /^(\d{3})(\d{3})(\d{3})(\d{2})$/,
                                "$1.$2.$3-$4"
                            )}
                        </p>

                        <p>
                            <strong>CNH:</strong>{" "}
                            {cliente.cnh}
                        </p>

                        <p>
                            <strong>Validade da CNH:</strong>{" "}
                            {formatarData(cliente.validadeCnh)}
                        </p>

                        <p>
                            <strong>Telefone:</strong>{" "}
                            {cliente.telefone}
                        </p>

                        <p className="text-break">
                            <strong>E-mail:</strong>{" "}
                            {cliente.email}
                        </p>

                        <p className="mb-0 text-break">
                            <strong>Endereço:</strong>{" "}
                            {cliente.endereco}
                        </p>
                    </Card>
                </div>

                <div className="col-md-6">
                    <Card title="Veículo">
                        <p>
                            <strong>Modelo:</strong>{" "}
                            {modelo.nome}
                        </p>

                        <p>
                            <strong>Placa:</strong>{" "}
                            {veiculo.placa}
                        </p>

                        <p>
                            <strong>Chassi:</strong>{" "}
                            {veiculo.chassi}
                        </p>

                        <p>
                            <strong>Ano de fabricação:</strong>{" "}
                            {veiculo.anoFabricacao}
                        </p>

                        <p>
                            <strong>Cor:</strong>{" "}
                            {veiculo.cor}
                        </p>

                        <p>
                            <strong>Categoria:</strong>{" "}
                            {categoria.nome}
                        </p>

                        <p className="mb-0">
                            <strong>Quilometragem atual:</strong>{" "}
                            {formatarKm(veiculo.kmRodado)}
                        </p>
                    </Card>
                </div>
            </div>

            <div className="mt-3">
                <Card title="Contrato">
                    {contrato ? (
                        <>
                            <p>
                                <strong>Número:</strong>{" "}
                                {contrato.numero}
                            </p>

                            <p>
                                <strong>Data de emissão:</strong>{" "}
                                {formatarData(
                                    contrato.dataEmissao
                                )}
                            </p>

                            <p className="mb-1">
                                <strong>Termos do contrato:</strong>
                            </p>

                            <p className="mb-0 text-break">
                                {contrato.termos}
                            </p>
                        </>
                    ) : (
                        <Alert
                            type="warning"
                            message="Contrato não encontrado."
                        />
                    )}
                </Card>
            </div>

            <div className="mt-3">
                <Card title="Vistorias">
                    <Table<Vistoria>
                        columns={[
                            {
                                header: "Tipo",
                                render: vistoria =>
                                    vistoria.tipo === "RETIRADA"
                                        ? "Retirada"
                                        : "Devolução"
                            },
                            {
                                header: "Data",
                                render: vistoria =>
                                    formatarData(vistoria.data)
                            },
                            {
                                header: "Quilometragem",
                                render: vistoria =>
                                    formatarKm(vistoria.km)
                            },
                            {
                                header: "Combustível",
                                render: vistoria =>
                                    vistoria.nivelCombustivel
                            },
                            {
                                header: "Observações",
                                render: vistoria => (
                                    <span className="text-break">
                                        {vistoria.observacoes || "-"}
                                    </span>
                                )
                            }
                        ]}
                        data={vistorias}
                    />
                </Card>
            </div>

            <div className="mt-3">
                <Card title="Pagamentos">
                    <div className="row mb-3">
                        <div className="col-md-4">
                            <p className="mb-1">Valor total</p>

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
                            <p className="mb-1">Saldo restante</p>

                            <strong className="text-danger fs-5">
                                {formatarMoeda(saldoRestante)}
                            </strong>
                        </div>
                    </div>

                    {totalPago > locacao.valorTotal && (
                        <Alert
                            type="warning"
                            message={`Valor pago a mais: ${
                                formatarMoeda(
                                    totalPago - locacao.valorTotal
                                )
                            }.`}
                        />
                    )}

                    {locacao.status !== "CANCELADA" && (
                        <div className="d-flex justify-content-end mb-3">
                            <Button
                                label="Novo pagamento"
                                variant="success"
                                onClick={() =>
                                    navigate(`/locacoes/${id}/pagamentos/novo`)
                                }
                            />
                        </div>
                    )}

                    <Table<Pagamento>
                        columns={[
                            {
                                header: "Data",
                                render: pagamento =>
                                    formatarData(pagamento.data)
                            },
                            {
                                header: "Valor",
                                render: pagamento =>
                                    formatarMoeda(pagamento.valor)
                            },
                            {
                                header: "Forma de pagamento",
                                render: pagamento =>
                                    ({
                                        DINHEIRO: "Dinheiro",
                                        PIX: "Pix",
                                        CREDITO: "Cartão de crédito",
                                        DEBITO: "Cartão de débito"
                                    })[pagamento.forma]
                            },
                            {
                                header: "Status",
                                render: pagamento => (
                                    <span className={`badge ${
                                        pagamento.status === "PAGO"
                                            ? "bg-success"
                                            : pagamento.status === "PENDENTE"
                                                ? "bg-warning text-dark"
                                                : "bg-danger"
                                    }`}>
                                        {({
                                            PAGO: "Pago",
                                            PENDENTE: "Pendente",
                                            CANCELADO: "Cancelado"
                                        })[pagamento.status]}
                                    </span>
                                )
                            }
                        ]}
                        data={pagamentos}
                        onEdit={
                            locacao.status !== "CANCELADA"
                                ? pagamento => {
                                    if (pagamento.id) {
                                        navigate(
                                            `/locacoes/${id}/pagamentos/${pagamento.id}/editar`
                                        );
                                    }
                                }
                                : undefined
                        }
                    />
                </Card>
            </div>

            <div className="mt-3">
                <Card title="Nota fiscal">
                    {notaFiscal ? (
                        <div className="row">
                            <div className="col-md-6">
                                <p>
                                    <strong>Número:</strong>{" "}
                                    {notaFiscal.numero}
                                </p>

                                <p>
                                    <strong>Série:</strong>{" "}
                                    {notaFiscal.serie}
                                </p>
                            </div>

                            <div className="col-md-6">
                                <p>
                                    <strong>Data de emissão:</strong>{" "}
                                    {formatarData(
                                        notaFiscal.dataEmissao
                                    )}
                                </p>

                                <p>
                                    <strong>Valor:</strong>{" "}
                                    {formatarMoeda(notaFiscal.valor)}
                                </p>
                            </div>

                            <div className="col-12">
                                <span className="badge bg-success">
                                    Nota fiscal emitida
                                </span>
                            </div>
                        </div>
                    ) : locacao.status === "FINALIZADA" ? (
                        <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
                            <p className="text-muted mb-0">
                                Nenhuma nota fiscal emitida.
                            </p>

                            <Button
                                label="Emitir nota fiscal"
                                variant="success"
                                onClick={() =>
                                    navigate(`/locacoes/${id}/nota-fiscal`)
                                }
                            />
                        </div>
                    ) : (
                        <p className="text-muted mb-0">
                            {locacao.status === "CANCELADA"
                                ? "Locações canceladas não podem emitir nota fiscal."
                                : "A nota fiscal poderá ser emitida após a finalização da locação."
                            }
                        </p>
                    )}
                </Card>
            </div>
        </div>
    );
}