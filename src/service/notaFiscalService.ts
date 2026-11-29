import { api } from "./api";
import type { NotaFiscal } from "../models/NotaFiscal";

export const notaFiscalService = {
    listar: async (): Promise<NotaFiscal[]> => {
        return (await api.get<NotaFiscal[]>("/notasFiscais")).data;
    },

    buscarPorId: async (id: string): Promise<NotaFiscal> => {
        return (await api.get<NotaFiscal>(`/notasFiscais/${id}`)).data;
    },

    criar: async (notaFiscal: NotaFiscal): Promise<NotaFiscal> => {
        return (await api.post<NotaFiscal>("/notasFiscais", notaFiscal)).data;
    },

    atualizar: async (id: string, notaFiscal: NotaFiscal): Promise<NotaFiscal> => {
        return (await api.put<NotaFiscal>(`/notasFiscais/${id}`, notaFiscal)).data;
    },

    excluir: async (id: string): Promise<void> => {
        await api.delete(`/notasFiscais/${id}`);
    }
};