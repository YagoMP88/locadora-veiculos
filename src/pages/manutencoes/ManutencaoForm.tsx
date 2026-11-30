import { useState, useEffect } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";
import { manutencaoInicial } from "../../models/Manutencao";
import type { Manutencao } from "../../models/Manutencao";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import { manutencaoService } from "../../service/manutencaoService";
import { veiculoService } from "../../service/veiculoService";
import { modeloService } from "../../service/modeloService";

type ManutencaoFormulario = Omit<Manutencao, "valor"> & {
    valor: string;
};

export function ManutencaoForm() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    const [manutencao, setManutencao] =
        useState<ManutencaoFormulario>({
            ...manutencaoInicial,
            valor: ""
        });

    const [veiculos, setVeiculos] = useState<Veiculo[]>([]);
    const [modelos, setModelos] = useState<Modelo[]>([]);

    const [erroVeiculo, setErroVeiculo] = useState<string>("");
    const [erroData, setErroData] = useState<string>("");
    const [erroDescricao, setErroDescricao] = useState<string>("");
    const [erroValor, setErroValor] = useState<string>("");

    const [erro, setErro] = useState<string>("");
    const [salvando, setSalvando] = useState<boolean>(false);
    const [carregando, setCarregando] = useState<boolean>(true);
    const [erroCarregamento, setErroCarregamento] = useState<string>("");

    useEffect(() => {
        Promise.all([
            veiculoService.listar(),
            modeloService.listar(),
            id ? manutencaoService.buscarPorId(id) : Promise.resolve(null)
        ])
            .then(([veiculos, modelos, dados]) => {
                setVeiculos(veiculos);
                setModelos(modelos);

                if (dados) {
                    setManutencao({
                        ...dados,
                        valor: dados.valor
                            .toFixed(2)
                            .replace(".", ",")
                    });
                }
            })
            .catch(() => {
                setErroCarregamento(
                    "Não foi possível carregar os dados do formulário."
                );
            })
            .finally(() => setCarregando(false));
    }, [id]);

    async function salvar(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (salvando) {
            return;
        }

        setErroVeiculo("");
        setErroData("");
        setErroDescricao("");
        setErroValor("");
        setErro("");

        let valido = true;

        if (!manutencao.veiculoId || !veiculos.some(
            veiculo => veiculo.id === manutencao.veiculoId
        )) {
            setErroVeiculo("Selecione um veículo válido.");
            valido = false;
        }

        if (!manutencao.data) {
            setErroData("Informe a data da manutenção.");
            valido = false;
        }

        if (!manutencao.descricao.trim()) {
            setErroDescricao("Informe a descrição da manutenção.");
            valido = false;
        }

        const valorTexto = manutencao.valor.trim();
        const valor = Number(valorTexto.replace(",", "."));

        if (
            !/^\d+([,.]\d{1,2})?$/.test(valorTexto) ||
            !Number.isFinite(valor) ||
            valor < 0
        ) {
            setErroValor("Informe um valor válido e não negativo.");
            valido = false;
        }

        if (!valido) {
            return;
        }

        try {
            setSalvando(true);

            const dados: Manutencao = {
                ...manutencao,
                descricao: manutencao.descricao.trim(),
                valor: valor
            };

            if (id) {
                await manutencaoService.atualizar(id, dados);
            } else {
                await manutencaoService.criar(dados);
            }

            navigate("/manutencoes");
        } catch {
            setErro("Não foi possível salvar a manutenção.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div>
            <h1 className="mb-4">
                {id ? "Editar manutenção" : "Nova manutenção"}
            </h1>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {carregando ? (
                <p>Carregando dados do formulário...</p>
            ) : erroCarregamento ? (
                <>
                    <Alert type="danger" message={erroCarregamento} />

                    <Button
                        label="Voltar"
                        variant="secondary"
                        onClick={() => navigate("/manutencoes")}
                    />
                </>
            ) : (
                <Card title="Dados da manutenção">
                    <form onSubmit={salvar}>
                        <Select
                            label="Veículo"
                            name="veiculoId"
                            value={manutencao.veiculoId}
                            options={veiculos.map(veiculo => ({
                                value: veiculo.id!,
                                label: `${veiculo.placa} - ${
                                    modelos.find(
                                        modelo => modelo.id === veiculo.modeloId
                                    )?.nome ?? "Modelo desconhecido"
                                }`
                            }))}
                            onChange={event => setManutencao({
                                ...manutencao,
                                veiculoId: event.target.value
                            })}
                            error={erroVeiculo}
                        />

                        <Input
                            label="Data"
                            name="data"
                            type="date"
                            value={manutencao.data}
                            onChange={event => setManutencao({
                                ...manutencao,
                                data: event.target.value
                            })}
                            error={erroData}
                        />

                        <TextArea
                            label="Descrição"
                            name="descricao"
                            value={manutencao.descricao}
                            onChange={event => setManutencao({
                                ...manutencao,
                                descricao: event.target.value
                            })}
                            placeholder="Descreva a manutenção"
                            rows={4}
                            error={erroDescricao}
                        />

                        <Input
                            label="Valor da manutenção (R$)"
                            name="valor"
                            value={manutencao.valor}
                            onChange={event => setManutencao({
                                ...manutencao,
                                valor: event.target.value
                            })}
                            placeholder="0,00"
                            error={erroValor}
                        />

                        <div className="d-flex gap-2">
                            <Button
                                label={salvando ? "Salvando..." : "Salvar"}
                                variant="success"
                                type="submit"
                                disabled={salvando}
                            />

                            <Button
                                label="Cancelar"
                                variant="secondary"
                                disabled={salvando}
                                onClick={() => navigate("/manutencoes")}
                            />
                        </div>
                    </form>
                </Card>
            )}
        </div>
    );
}