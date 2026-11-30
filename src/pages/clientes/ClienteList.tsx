import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Table } from "../../components/Table";
import { Alert } from "../../components/Alert";
import { Button } from "../../components/Button";
import { Modal } from "../../components/Modal";
import { clienteService } from "../../service/clienteService";
import { locacaoService } from "../../service/locacaoService";
import type { Cliente } from "../../models/Cliente";

export function ClienteList() {
    const navigate = useNavigate();

    const [clientes, setClientes] = useState<Cliente[]>([]);
    const [erro, setErro] = useState<string>("");
    const [carregando, setCarregando] = useState<boolean>(true);

    const [clienteSelecionado, setClienteSelecionado] =
        useState<Cliente | null>(null);

    const [excluindo, setExcluindo] = useState<boolean>(false);

    const [mensagem, setMensagem] = useState<string>("");
    const [tipoMensagem, setTipoMensagem] = useState<
        "success" | "danger" | "warning"
    >("success");

    useEffect(() => {
        clienteService.listar()
            .then(setClientes)
            .catch(() => {
                setErro("Não foi possível carregar os clientes.");
            })
            .finally(() => setCarregando(false));
    }, []);

    function formatarCpf(cpf: string): string {
        return cpf.replace(
            /^(\d{3})(\d{3})(\d{3})(\d{2})$/,
            "$1.$2.$3-$4"
        );
    }

    function cnhVencida(validade: string): boolean {
        const hoje = new Date();
        const vencimento = new Date(`${validade}T23:59:59.999`);

        return vencimento < hoje;
    }

    async function excluirCliente() {
        if (!clienteSelecionado?.id || excluindo) {
            return;
        }

        const id = clienteSelecionado.id;

        try {
            setExcluindo(true);

            const locacoes = await locacaoService.listar();

            const possuiDependentes = locacoes.some(
                locacao => locacao.clienteId === id
            );

            if (possuiDependentes) {
                setTipoMensagem("warning");
                setMensagem(
                    "Não é possível excluir um cliente que possui locações vinculadas."
                );
                return;
            }

            await clienteService.excluir(id);

            setClientes(anterior =>
                anterior.filter(cliente => cliente.id !== id)
            );

            setTipoMensagem("success");
            setMensagem("Cliente excluído com sucesso!");
        } catch {
            setTipoMensagem("danger");
            setMensagem("Não foi possível excluir o cliente.");
        } finally {
            setExcluindo(false);
            setClienteSelecionado(null);
        }
    }

    return (
        <div>
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h1 className="mb-0">Clientes</h1>

                <Button
                    label="Novo cliente"
                    onClick={() => navigate("/clientes/novo")}
                />
            </div>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {mensagem && (
                <Alert type={tipoMensagem} message={mensagem} />
            )}

            {carregando ? (
                <p>Carregando clientes...</p>
            ) : !erro && (
                <Table<Cliente>
                    columns={[
                        {
                            header: "Nome",
                            render: cliente => cliente.nome
                        },
                        {
                            header: "CPF",
                            render: cliente =>
                                formatarCpf(cliente.cpf)
                        },
                        {
                            header: "CNH",
                            render: cliente => cliente.cnh
                        },
                        {
                            header: "Validade da CNH",
                            render: cliente =>
                                cliente.validadeCnh
                                    .split("-")
                                    .reverse()
                                    .join("/")
                        },
                        {
                            header: "Situação da CNH",
                            render: cliente =>
                                cnhVencida(cliente.validadeCnh) ? (
                                    <span className="badge bg-danger">
                                        Vencida
                                    </span>
                                ) : (
                                    <span className="badge bg-success">
                                        Válida
                                    </span>
                                )
                        },
                        {
                            header: "Telefone",
                            render: cliente => cliente.telefone
                        },
                        {
                            header: "E-mail",
                            render: cliente => cliente.email
                        },
                        {
                            header: "Endereço",
                            render: cliente => cliente.endereco
                        }
                    ]}
                    data={clientes}
                    onEdit={cliente => {
                        if (cliente.id) {
                            navigate(`/clientes/${cliente.id}/editar`);
                        }
                    }}
                    onDelete={cliente => {
                        setMensagem("");
                        setClienteSelecionado(cliente);
                    }}
                />
            )}

            <Modal
                show={clienteSelecionado !== null}
                title="Confirmar exclusão"
                onClose={() => {
                    if (!excluindo) {
                        setClienteSelecionado(null);
                    }
                }}
                onConfirm={excluirCliente}
            >
                <p>
                    Deseja realmente excluir o cliente{" "}
                    <strong>{clienteSelecionado?.nome}</strong>?
                </p>
            </Modal>
        </div>
    );
}