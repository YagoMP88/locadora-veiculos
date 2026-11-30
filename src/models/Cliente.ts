export interface Cliente {
    id?: string;
    nome: string;
    cpf: string;
    cnh: string;
    validadeCnh: string;
    telefone: string;
    email: string;
    endereco: string;
}

export const clienteInicial: Cliente = {
    nome: "",
    cpf: "",
    cnh: "",
    validadeCnh: "",
    telefone: "",
    email: "",
    endereco: ""
};

export function cnhVencida(validade: string): boolean {
    const hoje = new Date();
    const vencimento = new Date(`${validade}T23:59:59.999`);

    return !Number.isFinite(vencimento.getTime()) ||
        vencimento < hoje;
}