import { api } from "./api";
import type { Contrato } from "../models/Contrato";

export const contratoService = {
    listar: async (): Promise<Contrato[]> => {
        return (await api.get<Contrato[]>("/contratos")).data;
    },

    buscarPorId: async (id: string): Promise<Contrato> => {
        return (await api.get<Contrato>(`/contratos/${id}`)).data;
    },

    criar: async (contrato: Contrato): Promise<Contrato> => {
        return (await api.post<Contrato>("/contratos", contrato)).data;
    },

    atualizar: async (id: string, contrato: Contrato): Promise<Contrato> => {
        return (await api.put<Contrato>(`/contratos/${id}`, contrato)).data;
    },

    excluir: async (id: string): Promise<void> => {
        await api.delete(`/contratos/${id}`);
    }
};