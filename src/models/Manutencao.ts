export type StatusManutencao =
    "EM_ANDAMENTO" | "CONCLUIDA";

export interface Manutencao {
    id?: string;
    data: string;
    dataConclusao?: string;
    descricao: string;
    valor: number;
    veiculoId: string;
    status: StatusManutencao;
}

export const manutencaoInicial: Manutencao = {
    data: "",
    descricao: "",
    valor: 0,
    veiculoId: "",
    status: "EM_ANDAMENTO"
};

export function veiculoEmManutencao(
    veiculoId: string,
    manutencoes: Manutencao[]
): boolean {
    return manutencoes.some(
        manutencao =>
            manutencao.veiculoId === veiculoId &&
            manutencao.status === "EM_ANDAMENTO"
    );
}