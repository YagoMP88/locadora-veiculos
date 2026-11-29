import { api } from "./api";
import type { Veiculo } from "../models/Veiculo";

export const veiculoService = {
    listar: async (): Promise<Veiculo[]> => {
        return (await api.get<Veiculo[]>("/veiculos")).data;
    },

    buscarPorId: async (id: string): Promise<Veiculo> => {
        return (await api.get<Veiculo>(`/veiculos/${id}`)).data;
    },

    criar: async (veiculo: Veiculo): Promise<Veiculo> => {
        return (await api.post<Veiculo>("/veiculos", veiculo)).data;
    },

    atualizar: async (id: string, veiculo: Veiculo): Promise<Veiculo> => {
        return (await api.put<Veiculo>(`/veiculos/${id}`, veiculo)).data;
    },

    excluir: async (id: string): Promise<void> => {
        await api.delete(`/veiculos/${id}`);
    }
};