import { useState, useEffect } from "react";
import type { SubmitEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Input } from "../../components/Input";
import { Select } from "../../components/Select";
import { TextArea } from "../../components/TextArea";
import { Button } from "../../components/Button";
import { Card } from "../../components/Card";
import { Alert } from "../../components/Alert";
import {
    locacaoInicial,
    calcularDiarias,
    calcularValorLocacao
} from "../../models/Locacao";
import { cnhVencida } from "../../models/Cliente";
import type { Locacao } from "../../models/Locacao";
import type { Cliente } from "../../models/Cliente";
import type { Veiculo } from "../../models/Veiculo";
import type { Modelo } from "../../models/Modelo";
import type { Categoria } from "../../models/Categoria";
import type { Contrato } from "../../models/Contrato";
import type { Vistoria } from "../../models/Vistoria";
import type { Manutencao } from "../../models/Manutencao";
import { locacaoService } from "../../service/locacaoService";
import { clienteService } from "../../service/clienteService";
import { veiculoService } from "../../service/veiculoService";
import { modeloService } from "../../service/modeloService";
import { categoriaService } from "../../service/categoriaService";
import { contratoService } from "../../service/contratoService";
import { vistoriaService } from "../../service/vistoriaService";
import { manutencaoService } from "../../service/manutencaoService";

type ErrosLocacao = Partial<Record<
    "clienteId" |
    "veiculoId" |
    "dataRetirada" |
    "dataDevolucaoPrevista" |
    "kmRetirada" |
    "nivelCombustivel",
    string
>>;

interface DadosLocacao {
    clientes: Cliente[];
    veiculos: Veiculo[];
    modelos: Modelo[];
    categorias: Categoria[];
    locacoes: Locacao[];
    manutencoes: Manutencao[];
}

async function carregarDados(): Promise<DadosLocacao> {
    const [
        clientes,
        veiculos,
        modelos,
        categorias,
        locacoes,
        manutencoes
    ] = await Promise.all([
        clienteService.listar(),
        veiculoService.listar(),
        modeloService.listar(),
        categoriaService.listar(),
        locacaoService.listar(),
        manutencaoService.listar()
    ]);

    return {
        clientes,
        veiculos,
        modelos,
        categorias,
        locacoes,
        manutencoes
    };
}

function buscarCategoria(
    veiculo: Veiculo | undefined,
    dados: DadosLocacao
): Categoria | undefined {
    const modelo = dados.modelos.find(
        modelo => modelo.id === veiculo?.modeloId
    );

    return dados.categorias.find(
        categoria => categoria.id === modelo?.categoriaId
    );
}

function veiculoLocado(
    veiculoId: string,
    locacoes: Locacao[]
): boolean {
    return locacoes.some(
        item =>
            item.veiculoId === veiculoId &&
            item.status === "ABERTA"
    );
}

function veiculoEmManutencao(
    veiculoId: string,
    manutencoes: Manutencao[]
): boolean {
    return manutencoes.some(
        item =>
            item.veiculoId === veiculoId &&
            item.status === "EM_ANDAMENTO"
    );
}

export function LocacaoForm() {
    const navigate = useNavigate();

    const [locacao, setLocacao] =
        useState<Locacao>(locacaoInicial);

    const [dados, setDados] = useState<DadosLocacao>({
        clientes: [],
        veiculos: [],
        modelos: [],
        categorias: [],
        locacoes: [],
        manutencoes: []
    });

    const [kmRetirada, setKmRetirada] = useState<string>("");
    const [nivelCombustivel, setNivelCombustivel] =
        useState<string>("");
    const [observacoes, setObservacoes] = useState<string>("");

    const [erros, setErros] = useState<ErrosLocacao>({});
    const [erro, setErro] = useState<string>("");
    const [erroCarregamento, setErroCarregamento] =
        useState<string>("");
    const [carregando, setCarregando] = useState<boolean>(true);
    const [salvando, setSalvando] = useState<boolean>(false);
    const [falhaCritica, setFalhaCritica] =
        useState<boolean>(false);

    useEffect(() => {
        carregarDados()
            .then(setDados)
            .catch(() => {
                setErroCarregamento(
                    "Não foi possível carregar os dados da locação."
                );
            })
            .finally(() => setCarregando(false));
    }, []);

    const veiculosDisponiveis = dados.veiculos.filter(
        veiculo =>
            !!veiculo.id &&
            !veiculoLocado(veiculo.id, dados.locacoes) &&
            !veiculoEmManutencao(veiculo.id, dados.manutencoes)
    );

    const veiculoSelecionado = veiculosDisponiveis.find(
        veiculo => veiculo.id === locacao.veiculoId
    );

    const categoriaSelecionada = buscarCategoria(
        veiculoSelecionado,
        dados
    );

    const valorDiaria =
        categoriaSelecionada?.valorLocacao ?? 0;

    const quantidadeDiarias = calcularDiarias(
        locacao.dataRetirada,
        locacao.dataDevolucaoPrevista
    );

    const valorTotal = calcularValorLocacao(
        quantidadeDiarias,
        valorDiaria
    );

    function buscarNomeVeiculo(veiculo: Veiculo): string {
        const modelo = dados.modelos.find(
            modelo => modelo.id === veiculo.modeloId
        );

        const categoria = buscarCategoria(veiculo, dados);

        return `${veiculo.placa} - ${
            modelo?.nome ?? "Modelo desconhecido"
        } - ${
            categoria?.nome ?? "Categoria desconhecida"
        }`;
    }

    function selecionarVeiculo(veiculoId: string) {
        setLocacao(anterior => ({
            ...anterior,
            veiculoId
        }));

        const veiculo = dados.veiculos.find(
            item => item.id === veiculoId
        );

        setKmRetirada(
            veiculo ? String(veiculo.kmRodado) : ""
        );
    }

    function validarLocacao(dadosAtuais: DadosLocacao): boolean {
        const novosErros: ErrosLocacao = {};

        const cliente = dadosAtuais.clientes.find(
            item => item.id === locacao.clienteId
        );

        const veiculo = dadosAtuais.veiculos.find(
            item => item.id === locacao.veiculoId
        );

        const categoria = buscarCategoria(
            veiculo,
            dadosAtuais
        );

        if (!cliente) {
            novosErros.clienteId = "Selecione um cliente válido.";
        } else if (cnhVencida(cliente.validadeCnh)) {
            novosErros.clienteId =
                "O cliente possui uma CNH vencida.";
        } else if (
            locacao.dataRetirada &&
            cliente.validadeCnh < locacao.dataRetirada
        ) {
            novosErros.clienteId =
                "A CNH estará vencida na data da retirada.";
        }

        if (!veiculo) {
            novosErros.veiculoId = "Selecione um veículo válido.";
        } else if (
            veiculoLocado(
                locacao.veiculoId,
                dadosAtuais.locacoes
            )
        ) {
            novosErros.veiculoId =
                "O veículo já possui uma locação aberta.";
        } else if (
            veiculoEmManutencao(
                locacao.veiculoId,
                dadosAtuais.manutencoes
            )
        ) {
            novosErros.veiculoId =
                "O veículo está em manutenção e não pode ser locado.";
        } else if (
            !categoria ||
            !Number.isFinite(categoria.valorLocacao) ||
            categoria.valorLocacao <= 0
        ) {
            novosErros.veiculoId =
                "O veículo não possui uma diária válida.";
        }

        if (!locacao.dataRetirada) {
            novosErros.dataRetirada =
                "Informe a data de retirada.";
        }

        if (!locacao.dataDevolucaoPrevista) {
            novosErros.dataDevolucaoPrevista =
                "Informe a data de devolução prevista.";
        } else if (
            locacao.dataRetirada &&
            quantidadeDiarias <= 0
        ) {
            novosErros.dataDevolucaoPrevista =
                "A devolução deve ser posterior à retirada.";
        }

        const km = Number(kmRetirada);

        if (
            !/^\d+$/.test(kmRetirada.trim()) ||
            !Number.isSafeInteger(km) ||
            km < 0
        ) {
            novosErros.kmRetirada =
                "Informe uma quilometragem válida.";
        } else if (veiculo && km < veiculo.kmRodado) {
            novosErros.kmRetirada =
                `A quilometragem não pode ser inferior a ${veiculo.kmRodado} km.`;
        }

        if (!nivelCombustivel) {
            novosErros.nivelCombustivel =
                "Selecione o nível de combustível.";
        }

        setErros(novosErros);

        return Object.keys(novosErros).length === 0;
    }

    async function salvar(event: SubmitEvent<HTMLFormElement>) {
        event.preventDefault();

        if (salvando || falhaCritica) {
            return;
        }

        setErro("");
        setErros({});

        if (!validarLocacao(dados)) {
            return;
        }

        let locacaoCriadaId: string | undefined;

        try {
            setSalvando(true);

            const dadosAtuais = await carregarDados();

            setDados(dadosAtuais);

            if (!validarLocacao(dadosAtuais)) {
                return;
            }

            const veiculo = dadosAtuais.veiculos.find(
                item => item.id === locacao.veiculoId
            );

            const categoria = buscarCategoria(
                veiculo,
                dadosAtuais
            );

            if (!categoria) {
                return;
            }

            const totalAtualizado = calcularValorLocacao(
                quantidadeDiarias,
                categoria.valorLocacao
            );

            if (
                !Number.isFinite(totalAtualizado) ||
                totalAtualizado <= 0 ||
                totalAtualizado > 1000000
            ) {
                setErro(
                    "O valor total da locação deve ser maior que zero e de até R$ 1.000.000,00."
                );

                return;
            }

            if (totalAtualizado !== valorTotal) {
                setErro(
                    "O valor da diária foi alterado. Confira o novo valor antes de registrar."
                );
                return;
            }

            const novaLocacao: Locacao = {
                ...locacao,
                kmRetirada: Number(kmRetirada),
                valorTotal: totalAtualizado,
                status: "ABERTA"
            };

            const locacaoCriada =
                await locacaoService.criar(novaLocacao);

            locacaoCriadaId = locacaoCriada.id;

            if (!locacaoCriadaId) {
                throw new Error("Locação criada sem ID.");
            }

            const hoje = new Date();

            const dataEmissao = [
                hoje.getFullYear(),
                String(hoje.getMonth() + 1).padStart(2, "0"),
                String(hoje.getDate()).padStart(2, "0")
            ].join("-");

            const contrato: Contrato = {
                numero: `CTR-${locacaoCriadaId}`,
                dataEmissao,
                termos:
                    "O cliente compromete-se a devolver o veículo nas condições acordadas, respeitando o prazo e os valores estabelecidos na locação.",
                locacaoId: locacaoCriadaId
            };

            const contratoCriado =
                await contratoService.criar(contrato);

            if (!contratoCriado.id) {
                throw new Error("Contrato criado sem ID.");
            }

            const vistoria: Vistoria = {
                tipo: "RETIRADA",
                data: locacao.dataRetirada,
                km: Number(kmRetirada),
                nivelCombustivel,
                observacoes: observacoes.trim(),
                locacaoId: locacaoCriadaId
            };

            await vistoriaService.criar(vistoria);

            navigate("/locacoes");

        } catch {
            if (locacaoCriadaId) {
                try {
                    const [vistorias, contratos] =
                        await Promise.all([
                            vistoriaService.listar(),
                            contratoService.listar()
                        ]);

                    for (const vistoria of vistorias) {
                        if (
                            vistoria.locacaoId === locacaoCriadaId &&
                            vistoria.id
                        ) {
                            await vistoriaService.excluir(vistoria.id);
                        }
                    }

                    for (const contrato of contratos) {
                        if (
                            contrato.locacaoId === locacaoCriadaId &&
                            contrato.id
                        ) {
                            await contratoService.excluir(contrato.id);
                        }
                    }

                    await locacaoService.excluir(locacaoCriadaId);

                    setErro(
                        "Não foi possível concluir o registro. Os dados parciais foram removidos."
                    );
                } catch {
                    setFalhaCritica(true);

                    setErro(
                        "O registro ficou incompleto. Verifique os dados da locação antes de tentar novamente."
                    );
                }
            } else {
                setErro("Não foi possível registrar a locação.");
            }
        } finally {
            setSalvando(false);
        }
    }

    return (
        <div>
            <h1 className="mb-4">Nova locação</h1>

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
                        onClick={() => navigate("/locacoes")}
                    />
                </>
            ) : (
                <form
                    onSubmit={salvar}
                    onChange={() => setErros({})}
                    noValidate
                >
                    <fieldset disabled={salvando || falhaCritica}>
                        <Card title="Dados da locação">
                            <Select
                                label="Cliente"
                                name="clienteId"
                                value={locacao.clienteId}
                                options={dados.clientes.map(cliente => ({
                                    value: cliente.id!,
                                    label: cliente.nome
                                }))}
                                onChange={event => setLocacao({
                                    ...locacao,
                                    clienteId: event.target.value
                                })}
                                error={erros.clienteId}
                            />

                            <Select
                                label="Veículo"
                                name="veiculoId"
                                value={locacao.veiculoId}
                                options={veiculosDisponiveis.map(veiculo => ({
                                    value: veiculo.id!,
                                    label: buscarNomeVeiculo(veiculo)
                                }))}
                                onChange={event =>
                                    selecionarVeiculo(event.target.value)
                                }
                                error={erros.veiculoId}
                            />

                            {veiculosDisponiveis.length === 0 && (
                                <Alert
                                    type="warning"
                                    message="Nenhum veículo disponível para locação."
                                />
                            )}

                            <div className="row">
                                <div className="col-md-6">
                                    <Input
                                        label="Data de retirada"
                                        name="dataRetirada"
                                        type="date"
                                        value={locacao.dataRetirada}
                                        onChange={event => setLocacao({
                                            ...locacao,
                                            dataRetirada: event.target.value
                                        })}
                                        error={erros.dataRetirada}
                                    />
                                </div>

                                <div className="col-md-6">
                                    <Input
                                        label="Data de devolução prevista"
                                        name="dataDevolucaoPrevista"
                                        type="date"
                                        value={locacao.dataDevolucaoPrevista}
                                        onChange={event => setLocacao({
                                            ...locacao,
                                            dataDevolucaoPrevista:
                                                event.target.value
                                        })}
                                        error={erros.dataDevolucaoPrevista}
                                    />
                                </div>
                            </div>

                            <div className="border rounded bg-light p-3">
                                <h5 className="mb-3">
                                    Resumo da locação
                                </h5>

                                <div className="row">
                                    <div className="col-md-3">
                                        <p className="mb-1">
                                            Categoria
                                        </p>
                                        <strong>
                                            {categoriaSelecionada?.nome ?? "-"}
                                        </strong>
                                    </div>

                                    <div className="col-md-3">
                                        <p className="mb-1">
                                            Valor da diária
                                        </p>
                                        <strong>
                                            {valorDiaria.toLocaleString("pt-BR", {
                                                style: "currency",
                                                currency: "BRL"
                                            })}
                                        </strong>
                                    </div>

                                    <div className="col-md-3">
                                        <p className="mb-1">
                                            Quantidade de diárias
                                        </p>
                                        <strong>
                                            {quantidadeDiarias}
                                        </strong>
                                    </div>

                                    <div className="col-md-3">
                                        <p className="mb-1">
                                            Valor total previsto
                                        </p>
                                        <strong className="text-success fs-5">
                                            {valorTotal.toLocaleString("pt-BR", {
                                                style: "currency",
                                                currency: "BRL"
                                            })}
                                        </strong>
                                    </div>
                                </div>
                            </div>
                        </Card>

                        <div className="mt-3">
                            <Card title="Vistoria de retirada">
                                <div className="row">
                                    <div className="col-md-6">
                                        <Input
                                            label="Quilometragem de retirada (km)"
                                            name="kmRetirada"
                                            value={kmRetirada}
                                            onChange={event =>
                                                setKmRetirada(event.target.value)
                                            }
                                            error={erros.kmRetirada}
                                        />
                                    </div>

                                    <div className="col-md-6">
                                        <Select
                                            label="Nível de combustível"
                                            name="nivelCombustivel"
                                            value={nivelCombustivel}
                                            options={[
                                                { value: "Vazio", label: "Vazio" },
                                                { value: "1/4", label: "1/4" },
                                                { value: "1/2", label: "1/2" },
                                                { value: "3/4", label: "3/4" },
                                                { value: "Cheio", label: "Cheio" }
                                            ]}
                                            onChange={event =>
                                                setNivelCombustivel(
                                                    event.target.value
                                                )
                                            }
                                            error={erros.nivelCombustivel}
                                        />
                                    </div>
                                </div>

                                <TextArea
                                    label="Observações"
                                    name="observacoes"
                                    value={observacoes}
                                    onChange={event =>
                                        setObservacoes(event.target.value)
                                    }
                                    placeholder="Informe as condições do veículo na retirada"
                                    rows={4}
                                />
                            </Card>
                        </div>
                    </fieldset>

                    <div className="mt-3">
                        <Alert
                            type="warning"
                            message="O contrato será gerado automaticamente ao registrar a locação."
                        />
                    </div>

                    <div className="d-flex gap-2 mt-3 mb-4">
                        <Button
                            label={salvando
                                ? "Registrando..."
                                : "Registrar locação"
                            }
                            variant="success"
                            type="submit"
                            disabled={salvando || falhaCritica}
                        />

                        <Button
                            label="Cancelar"
                            variant="secondary"
                            disabled={salvando}
                            onClick={() => navigate("/locacoes")}
                        />
                    </div>
                </form>
            )}
        </div>
    );
}