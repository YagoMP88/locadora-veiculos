export type StatusLocacao = "ABERTA" | "FINALIZADA" | "CANCELADA";

export interface Locacao {
    id?: string;
    dataRetirada: string;
    dataDevolucaoPrevista: string;
    dataDevolucaoReal?: string;
    kmRetirada: number;
    kmDevolucao?: number;
    valorTotal: number;
    status: StatusLocacao;
    clienteId: string;
    veiculoId: string;
}

export const locacaoInicial: Locacao = {
    dataRetirada: "",
    dataDevolucaoPrevista: "",
    kmRetirada: 0,
    valorTotal: 0,
    status: "ABERTA",
    clienteId: "",
    veiculoId: ""
};

export function calcularDiarias(
    dataRetirada: string,
    dataDevolucao: string
): number {
    if (!dataRetirada || !dataDevolucao) {
        return 0;
    }

    const retirada = new Date(dataRetirada);
    const devolucao = new Date(dataDevolucao);

    const diferenca = devolucao.getTime() - retirada.getTime();

    if (!Number.isFinite(diferenca) || diferenca <= 0) {
        return 0;
    }

    const milissegundosPorDia = 1000 * 60 * 60 * 24;

    return Math.ceil(diferenca / milissegundosPorDia);
}

export function calcularValorLocacao(
    quantidadeDiarias: number,
    valorDiaria: number
): number {
    const total = Math.round(
        quantidadeDiarias * valorDiaria * 100
    ) / 100;

    return Number.isFinite(total) ? total : 0;
}