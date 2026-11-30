import { useState, useEffect } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Input } from "../../components/Input";
import { TextArea } from "../../components/TextArea";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";
import { clienteInicial } from "../../models/Cliente";
import type { Cliente } from "../../models/Cliente";
import { clienteService } from "../../service/clienteService";

export function ClienteForm() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    const [cliente, setCliente] = useState<Cliente>(clienteInicial);

    const [erroNome, setErroNome] = useState<string>("");
    const [erroCpf, setErroCpf] = useState<string>("");
    const [erroCnh, setErroCnh] = useState<string>("");
    const [erroValidade, setErroValidade] = useState<string>("");
    const [erroTelefone, setErroTelefone] = useState<string>("");
    const [erroEmail, setErroEmail] = useState<string>("");
    const [erroEndereco, setErroEndereco] = useState<string>("");

    const [erro, setErro] = useState<string>("");
    const [salvando, setSalvando] = useState<boolean>(false);
    const [carregando, setCarregando] = useState<boolean>(!!id);
    const [erroCarregamento, setErroCarregamento] = useState<string>("");

    useEffect(() => {
        if (id) {
            clienteService.buscarPorId(id)
                .then(setCliente)
                .catch(() => {
                    setErroCarregamento(
                        "Não foi possível carregar o cliente."
                    );
                })
                .finally(() => setCarregando(false));
        }
    }, [id]);

    function normalizarDocumento(valor: string): string {
        return valor.replace(/[\s.-]/g, "");
    }

    function normalizarTelefone(valor: string): string {
        return valor.replace(/[\s()-]/g, "");
    }

    function cpfValido(cpf: string): boolean {
        if (!/^\d{11}$/.test(cpf) || /^(\d)\1{10}$/.test(cpf)) {
            return false;
        }

        for (let tamanho = 9; tamanho <= 10; tamanho++) {
            let soma = 0;

            for (let i = 0; i < tamanho; i++) {
                soma += Number(cpf[i]) * (tamanho + 1 - i);
            }

            const resto = soma % 11;
            const digito = resto < 2 ? 0 : 11 - resto;

            if (digito !== Number(cpf[tamanho])) {
                return false;
            }
        }

        return true;
    }

    async function salvar(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (salvando) {
            return;
        }

        setErroNome("");
        setErroCpf("");
        setErroCnh("");
        setErroValidade("");
        setErroTelefone("");
        setErroEmail("");
        setErroEndereco("");
        setErro("");

        let valido = true;

        const cpf = normalizarDocumento(cliente.cpf);
        const cnh = normalizarDocumento(cliente.cnh);
        const telefone = normalizarTelefone(cliente.telefone);
        const email = cliente.email.trim().toLowerCase();

        if (!cliente.nome.trim()) {
            setErroNome("Informe o nome do cliente.");
            valido = false;
        }

        if (!cpfValido(cpf)) {
            setErroCpf("Informe um CPF válido.");
            valido = false;
        }

        if (!/^\d{11}$/.test(cnh)) {
            setErroCnh("Informe uma CNH com 11 dígitos.");
            valido = false;
        }

        if (!cliente.validadeCnh) {
            setErroValidade("Informe a validade da CNH.");
            valido = false;
        }

        if (!/^\d{10,11}$/.test(telefone)) {
            setErroTelefone("Informe um telefone válido com DDD.");
            valido = false;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            setErroEmail("Informe um e-mail válido.");
            valido = false;
        }

        if (!cliente.endereco.trim()) {
            setErroEndereco("Informe o endereço do cliente.");
            valido = false;
        }

        if (!valido) {
            return;
        }

        try {
            setSalvando(true);

            const clientes = await clienteService.listar();

            const cpfDuplicado = clientes.some(
                item =>
                    item.id !== id &&
                    normalizarDocumento(item.cpf) === cpf
            );

            const cnhDuplicada = clientes.some(
                item =>
                    item.id !== id &&
                    normalizarDocumento(item.cnh) === cnh
            );

            if (cpfDuplicado) {
                setErroCpf("Já existe um cliente com esse CPF.");
            }

            if (cnhDuplicada) {
                setErroCnh("Já existe um cliente com essa CNH.");
            }

            if (cpfDuplicado || cnhDuplicada) {
                return;
            }

            const dados: Cliente = {
                ...cliente,
                nome: cliente.nome.trim(),
                cpf: cpf,
                cnh: cnh,
                telefone: telefone,
                email: email,
                endereco: cliente.endereco.trim()
            };

            if (id) {
                await clienteService.atualizar(id, dados);
            } else {
                await clienteService.criar(dados);
            }

            navigate("/clientes");
        } catch {
            setErro("Não foi possível salvar o cliente.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div>
            <h1 className="mb-4">
                {id ? "Editar cliente" : "Novo cliente"}
            </h1>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {carregando ? (
                <p>Carregando cliente...</p>
            ) : erroCarregamento ? (
                <>
                    <Alert type="danger" message={erroCarregamento} />

                    <Button
                        label="Voltar"
                        variant="secondary"
                        onClick={() => navigate("/clientes")}
                    />
                </>
            ) : (
                <Card title="Dados do cliente">
                    <form onSubmit={salvar} noValidate>
                        <Input
                            label="Nome"
                            name="nome"
                            value={cliente.nome}
                            onChange={event => setCliente({
                                ...cliente,
                                nome: event.target.value
                            })}
                            placeholder="Digite o nome completo"
                            error={erroNome}
                        />

                        <div className="row">
                            <div className="col-md-6">
                                <Input
                                    label="CPF"
                                    name="cpf"
                                    value={cliente.cpf}
                                    onChange={event => setCliente({
                                        ...cliente,
                                        cpf: event.target.value
                                    })}
                                    placeholder="000.000.000-00"
                                    error={erroCpf}
                                />
                            </div>

                            <div className="col-md-6">
                                <Input
                                    label="CNH"
                                    name="cnh"
                                    value={cliente.cnh}
                                    onChange={event => setCliente({
                                        ...cliente,
                                        cnh: event.target.value
                                    })}
                                    placeholder="Digite os 11 dígitos"
                                    error={erroCnh}
                                />
                            </div>
                        </div>

                        <Input
                            label="Validade da CNH"
                            name="validadeCnh"
                            type="date"
                            value={cliente.validadeCnh}
                            onChange={event => setCliente({
                                ...cliente,
                                validadeCnh: event.target.value
                            })}
                            error={erroValidade}
                        />

                        <div className="row">
                            <div className="col-md-6">
                                <Input
                                    label="Telefone"
                                    name="telefone"
                                    type="tel"
                                    value={cliente.telefone}
                                    onChange={event => setCliente({
                                        ...cliente,
                                        telefone: event.target.value
                                    })}
                                    placeholder="(62) 99999-9999"
                                    error={erroTelefone}
                                />
                            </div>

                            <div className="col-md-6">
                                <Input
                                    label="E-mail"
                                    name="email"
                                    type="email"
                                    value={cliente.email}
                                    onChange={event => setCliente({
                                        ...cliente,
                                        email: event.target.value
                                    })}
                                    placeholder="cliente@example.com"
                                    error={erroEmail}
                                />
                            </div>
                        </div>

                        <TextArea
                            label="Endereço"
                            name="endereco"
                            value={cliente.endereco}
                            onChange={event => setCliente({
                                ...cliente,
                                endereco: event.target.value
                            })}
                            placeholder="Rua, número, bairro, cidade e estado"
                            rows={3}
                            error={erroEndereco}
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
                                onClick={() => navigate("/clientes")}
                            />
                        </div>
                    </form>
                </Card>
            )}
        </div>
    );
}