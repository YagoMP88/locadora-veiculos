import { api } from "./api";
import type { Pagamento } from "../models/Pagamento";

export const pagamentoService = {
    listar: async (): Promise<Pagamento[]> => {
        return (await api.get<Pagamento[]>("/pagamentos")).data;
    },

    buscarPorId: async (id: string): Promise<Pagamento> => {
        return (await api.get<Pagamento>(`/pagamentos/${id}`)).data;
    },

    criar: async (pagamento: Pagamento): Promise<Pagamento> => {
        return (await api.post<Pagamento>("/pagamentos", pagamento)).data;
    },

    atualizar: async (id: string, pagamento: Pagamento): Promise<Pagamento> => {
        return (await api.put<Pagamento>(`/pagamentos/${id}`, pagamento)).data;
    },

    excluir: async (id: string): Promise<void> => {
        await api.delete(`/pagamentos/${id}`);
    }
};