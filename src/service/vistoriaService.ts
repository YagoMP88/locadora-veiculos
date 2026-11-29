import { api } from "./api";
import type { Vistoria } from "../models/Vistoria";

export const vistoriaService = {
    listar: async (): Promise<Vistoria[]> => {
        return (await api.get<Vistoria[]>("/vistorias")).data;
    },

    buscarPorId: async (id: string): Promise<Vistoria> => {
        return (await api.get<Vistoria>(`/vistorias/${id}`)).data;
    },

    criar: async (vistoria: Vistoria): Promise<Vistoria> => {
        return (await api.post<Vistoria>("/vistorias", vistoria)).data;
    },

    atualizar: async (id: string, vistoria: Vistoria): Promise<Vistoria> => {
        return (await api.put<Vistoria>(`/vistorias/${id}`, vistoria)).data;
    },

    excluir: async (id: string): Promise<void> => {
        await api.delete(`/vistorias/${id}`);
    }
};