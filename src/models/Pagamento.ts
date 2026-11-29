export type FormaPagamento = "DINHEIRO" | "PIX" | "CREDITO" | "DEBITO";

export type StatusPagamento = "PENDENTE" | "PAGO" | "CANCELADO";

export interface Pagamento {
    id?: string;
    data: string;
    valor: number;
    forma: FormaPagamento;
    status: StatusPagamento;
    locacaoId: string;
}

export const pagamentoInicial: Pagamento = {
    data: "",
    valor: 0,
    forma: "PIX",
    status: "PENDENTE",
    locacaoId: ""
};