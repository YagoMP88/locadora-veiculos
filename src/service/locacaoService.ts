import { api } from "./api";
import type { Locacao } from "../models/Locacao";

export const locacaoService = {
    listar: async (): Promise<Locacao[]> => {
        return (await api.get<Locacao[]>("/locacoes")).data;
    },

    buscarPorId: async (id: string): Promise<Locacao> => {
        return (await api.get<Locacao>(`/locacoes/${id}`)).data;
    },

    criar: async (locacao: Locacao): Promise<Locacao> => {
        return (await api.post<Locacao>("/locacoes", locacao)).data;
    },

    atualizar: async (id: string, locacao: Locacao): Promise<Locacao> => {
        return (await api.put<Locacao>(`/locacoes/${id}`, locacao)).data;
    },

    excluir: async (id: string): Promise<void> => {
        await api.delete(`/locacoes/${id}`);
    }
};