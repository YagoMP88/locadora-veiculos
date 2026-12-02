import { useEffect, useState } from "react";
import { Card } from "../components/Card";
import { Alert } from "../components/Alert";
import { veiculoService } from "../service/veiculoService";
import { clienteService } from "../service/clienteService";
import { locacaoService } from "../service/locacaoService";
import { manutencaoService } from "../service/manutencaoService";
import { veiculoEmManutencao } from "../models/Manutencao";

interface Resumo {
    totalVeiculos: number;
    disponiveis: number;
    locados: number;
    emManutencao: number;
    totalClientes: number;
    locacoesAbertas: number;
}

export function Home() {
    const [resumo, setResumo] = useState<Resumo | null>(null);
    const [erro, setErro] = useState("");
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        Promise.all([
            veiculoService.listar(),
            clienteService.listar(),
            locacaoService.listar(),
            manutencaoService.listar()
        ])
            .then(([veiculos, clientes, locacoes, manutencoes]) => {
                const locacoesAbertas = locacoes.filter(
                    locacao => locacao.status === "ABERTA"
                );

                const locados = veiculos.filter(
                    veiculo => locacoesAbertas.some(
                        locacao => locacao.veiculoId === veiculo.id
                    )
                );

                const emManutencao = veiculos.filter(
                    veiculo =>
                        !locados.some(item => item.id === veiculo.id) &&
                        veiculoEmManutencao(
                            veiculo.id ?? "",
                            manutencoes
                        )
                );

                setResumo({
                    totalVeiculos: veiculos.length,
                    disponiveis:
                        veiculos.length -
                        locados.length -
                        emManutencao.length,
                    locados: locados.length,
                    emManutencao: emManutencao.length,
                    totalClientes: clientes.length,
                    locacoesAbertas: locacoesAbertas.length
                });
            })
            .catch(() => {
                setErro("Não foi possível carregar o resumo.");
            })
            .finally(() => setCarregando(false));
    }, []);

    return (
        <div>
            <h1 className="mb-2">Sistema de Locação de Veículos</h1>

            <p className="text-muted mb-4">
                Resumo geral da locadora.
            </p>

            {erro && (
                <Alert type="danger" message={erro} />
            )}

            {carregando && <p>Carregando informações...</p>}

            {resumo && (
                <div className="row">
                    <div className="col-md-6 col-lg-3">
                        <Card title="Total de veículos">
                            <h2 className="mb-0">
                                {resumo.totalVeiculos}
                            </h2>
                        </Card>
                    </div>

                    <div className="col-md-6 col-lg-3">
                        <Card title="Disponíveis">
                            <h2 className="text-success mb-0">
                                {resumo.disponiveis}
                            </h2>
                        </Card>
                    </div>

                    <div className="col-md-6 col-lg-3">
                        <Card title="Locados">
                            <h2 className="text-primary mb-0">
                                {resumo.locados}
                            </h2>
                        </Card>
                    </div>

                    <div className="col-md-6 col-lg-3">
                        <Card title="Em manutenção">
                            <h2 className="text-warning mb-0">
                                {resumo.emManutencao}
                            </h2>
                        </Card>
                    </div>

                    <div className="col-md-6">
                        <Card title="Clientes cadastrados">
                            <h2 className="mb-0">
                                {resumo.totalClientes}
                            </h2>
                        </Card>
                    </div>

                    <div className="col-md-6">
                        <Card title="Locações em aberto">
                            <h2 className="text-primary mb-0">
                                {resumo.locacoesAbertas}
                            </h2>
                        </Card>
                    </div>
                </div>
            )}
        </div>
    );
}