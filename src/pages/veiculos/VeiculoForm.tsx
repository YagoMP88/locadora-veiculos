import { useState, useEffect } from "react";
import type { SubmitEvent } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";
import { veiculoInicial } from "../../models/Veiculo";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import type { Marca } from "../../models/Marca";
import { veiculoService } from "../../service/veiculoService";
import { modeloService } from "../../service/modeloService";
import { marcaService } from "../../service/marcaService";

type VeiculoFormulario = Omit<
    Veiculo, "anoFabricacao" | "kmRodado"
> & {
    anoFabricacao: string;
    kmRodado: string;
};

export function VeiculoForm() {
    const navigate = useNavigate();
    const { id } = useParams<{ id: string }>();

    const [veiculo, setVeiculo] = useState<VeiculoFormulario>({
        ...veiculoInicial,
        anoFabricacao: "",
        kmRodado: ""
    });

    const [kmOriginal, setKmOriginal] =
        useState<number | null>(null);

    const [modelos, setModelos] = useState<Modelo[]>([]);
    const [marcas, setMarcas] = useState<Marca[]>([]);

    const [erroPlaca, setErroPlaca] = useState<string>("");
    const [erroChassi, setErroChassi] = useState<string>("");
    const [erroAno, setErroAno] = useState<string>("");
    const [erroCor, setErroCor] = useState<string>("");
    const [erroKm, setErroKm] = useState<string>("");
    const [erroModelo, setErroModelo] = useState<string>("");

    const [erro, setErro] = useState<string>("");
    const [salvando, setSalvando] = useState<boolean>(false);
    const [carregando, setCarregando] = useState<boolean>(true);
    const [erroCarregamento, setErroCarregamento] =
        useState<string>("");

    useEffect(() => {
        Promise.all([
            modeloService.listar(),
            marcaService.listar(),
            id ? veiculoService.buscarPorId(id) : Promise.resolve(null)
        ])
            .then(([modelos, marcas, dados]) => {
                setModelos(modelos);
                setMarcas(marcas);

                if (dados) {
                    setVeiculo({
                        ...dados,
                        anoFabricacao: String(dados.anoFabricacao),
                        kmRodado: String(dados.kmRodado)
                    });

                    setKmOriginal(dados.kmRodado);
                }
            })
            .catch(() => {
                setErroCarregamento(
                    "Não foi possível carregar os dados do formulário."
                );
            })
            .finally(() => setCarregando(false));
    }, [id]);

    function normalizarPlaca(placa: string): string {
        return placa.trim().toUpperCase().replace(/[\s-]/g, "");
    }

    async function salvar(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (salvando) {
            return;
        }

        setErroPlaca("");
        setErroChassi("");
        setErroAno("");
        setErroCor("");
        setErroKm("");
        setErroModelo("");
        setErro("");

        let valido = true;

        const placa = normalizarPlaca(veiculo.placa);
        const chassi = veiculo.chassi.trim().toUpperCase();
        const ano = Number(veiculo.anoFabricacao);
        const km = Number(veiculo.kmRodado);
        const anoMaximo = new Date().getFullYear();

        if (!/^[A-Z]{3}\d[A-Z0-9]\d{2}$/.test(placa)) {
            setErroPlaca("Informe uma placa válida.");
            valido = false;
        }

        if (!/^[A-HJ-NPR-Z0-9]{17}$/.test(chassi)) {
            setErroChassi(
                "Informe um chassi válido de 17 caracteres."
            );
            valido = false;
        }

        if (
            !/^\d{4}$/.test(veiculo.anoFabricacao.trim()) ||
            ano < 1900 ||
            ano > anoMaximo
        ) {
            setErroAno(
                `Informe um ano entre 1900 e ${anoMaximo}.`
            );
            valido = false;
        }

        if (!veiculo.cor.trim()) {
            setErroCor("Informe a cor do veículo.");
            valido = false;
        }

        if (
            !/^\d+$/.test(veiculo.kmRodado.trim()) ||
            !Number.isSafeInteger(km) ||
            km < 0
        ) {
            setErroKm(
                "Informe uma quilometragem inteira e não negativa."
            );
            valido = false;
        }

        if (!veiculo.modeloId || !modelos.some(
            modelo => modelo.id === veiculo.modeloId
        )) {
            setErroModelo("Selecione um modelo válido.");
            valido = false;
        }

        if (!valido) {
            return;
        }

        try {
            setSalvando(true);

            const [veiculos, modelosAtuais, marcasAtuais] =
                await Promise.all([
                    veiculoService.listar(),
                    modeloService.listar(),
                    marcaService.listar()
                ]);

            setModelos(modelosAtuais);
            setMarcas(marcasAtuais);

            if (id) {
                const veiculoAtual = veiculos.find(
                    item => item.id === id
                );

                if (!veiculoAtual) {
                    setErro(
                        "Este veículo não existe mais."
                    );

                    return;
                }

                if (veiculoAtual.kmRodado !== kmOriginal) {
                    setKmOriginal(veiculoAtual.kmRodado);

                    setVeiculo(anterior => ({
                        ...anterior,
                        kmRodado: String(veiculoAtual.kmRodado)
                    }));

                    setErroKm(
                        "A quilometragem foi atualizada desde a abertura do formulário. Confira o novo valor antes de salvar."
                    );

                    return;
                }
            }

            const modeloExiste = modelosAtuais.some(
                modelo => modelo.id === veiculo.modeloId
            );

            if (!modeloExiste) {
                setErroModelo(
                    "O modelo selecionado não existe mais. Selecione outro modelo."
                );

                setVeiculo(anterior => ({
                    ...anterior,
                    modeloId: ""
                }));

                return;
            }

            const placaDuplicada = veiculos.some(
                item =>
                    item.id !== id &&
                    normalizarPlaca(item.placa) === placa
            );

            const chassiDuplicado = veiculos.some(
                item =>
                    item.id !== id &&
                    item.chassi.trim().toUpperCase() === chassi
            );

            if (placaDuplicada) {
                setErroPlaca(
                    "Já existe um veículo com essa placa."
                );
            }

            if (chassiDuplicado) {
                setErroChassi(
                    "Já existe um veículo com esse chassi."
                );
            }

            if (placaDuplicada || chassiDuplicado) {
                return;
            }

            const dados: Veiculo = {
                ...veiculo,
                placa: placa,
                chassi: chassi,
                anoFabricacao: ano,
                kmRodado: km,
                cor: veiculo.cor.trim()
            };

            if (id) {
                await veiculoService.atualizar(id, dados);
            } else {
                await veiculoService.criar(dados);
            }

            navigate("/veiculos");
        } catch {
            setErro("Não foi possível salvar o veículo.");
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div>
            <h1 className="mb-4">
                {id ? "Editar veículo" : "Novo veículo"}
            </h1>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {carregando ? (
                <p>Carregando dados do formulário...</p>
            ) : erroCarregamento ? (
                <>
                    <Alert
                        type="danger"
                        message={erroCarregamento}
                    />

                    <Button
                        label="Voltar"
                        variant="secondary"
                        onClick={() => navigate("/veiculos")}
                    />
                </>
            ) : (
                <Card title="Dados do veículo">
                    <form onSubmit={salvar}>
                        <fieldset disabled={salvando}>
                            <Input
                                label="Placa"
                                name="placa"
                                value={veiculo.placa}
                                onChange={event => setVeiculo({
                                    ...veiculo,
                                    placa: event.target.value.toUpperCase()
                                })}
                                placeholder="Ex: ABC1D23"
                                error={erroPlaca}
                            />

                            <Input
                                label="Chassi"
                                name="chassi"
                                value={veiculo.chassi}
                                onChange={event => setVeiculo({
                                    ...veiculo,
                                    chassi: event.target.value.toUpperCase()
                                })}
                                placeholder="Digite os 17 caracteres do chassi"
                                error={erroChassi}
                            />

                            <Select
                                label="Modelo"
                                name="modeloId"
                                value={veiculo.modeloId}
                                options={modelos.map(modelo => ({
                                    value: modelo.id!,
                                    label: `${
                                        marcas.find(
                                            marca => marca.id === modelo.marcaId
                                        )?.nome ?? "Marca desconhecida"
                                    } - ${modelo.nome} (${modelo.ano})`
                                }))}
                                onChange={event => setVeiculo({
                                    ...veiculo,
                                    modeloId: event.target.value
                                })}
                                error={erroModelo}
                            />

                            <Input
                                label="Ano de fabricação"
                                name="anoFabricacao"
                                value={veiculo.anoFabricacao}
                                onChange={event => setVeiculo({
                                    ...veiculo,
                                    anoFabricacao: event.target.value
                                })}
                                placeholder="Ex: 2025"
                                error={erroAno}
                            />

                            <Input
                                label="Cor"
                                name="cor"
                                value={veiculo.cor}
                                onChange={event => setVeiculo({
                                    ...veiculo,
                                    cor: event.target.value
                                })}
                                error={erroCor}
                                placeholder="Ex: Branco"
                            />

                            <Input
                                label="Quilometragem (km)"
                                name="kmRodado"
                                value={veiculo.kmRodado}
                                onChange={event => setVeiculo({
                                    ...veiculo,
                                    kmRodado: event.target.value
                                })}
                                placeholder="Ex: 15000"
                                error={erroKm}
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
                                    onClick={() => navigate("/veiculos")}
                                />
                            </div>
                        </fieldset>
                    </form>
                </Card>
            )}
        </div>
    );
}