import type { ComponentType } from "react";
import {BrowserRouter,Routes,Route,useParams,useNavigate} from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Button } from "./components/Button";
import { Home } from "./pages/Home";
import { MarcaList } from "./pages/marcas/MarcaList";
import { MarcaForm } from "./pages/marcas/MarcaForm";
import { CategoriaList } from "./pages/categorias/CategoriaList";
import { CategoriaForm } from "./pages/categorias/CategoriaForm";
import { ModeloList } from "./pages/modelos/ModeloList";
import { ModeloForm } from "./pages/modelos/ModeloForm";
import { VeiculoList } from "./pages/veiculos/VeiculoList";
import { VeiculoForm } from "./pages/veiculos/VeiculoForm";
import { ManutencaoList } from "./pages/manutencoes/ManutencaoList";
import { ManutencaoForm } from "./pages/manutencoes/ManutencaoForm";
import { ClienteList } from "./pages/clientes/ClienteList";
import { ClienteForm } from "./pages/clientes/ClienteForm";
import { LocacaoList } from "./pages/locacoes/LocacaoList";
import { LocacaoForm } from "./pages/locacoes/LocacaoForm";
import { LocacaoDetalhe } from "./pages/locacoes/LocacaoDetalhe";
import { DevolucaoForm } from "./pages/locacoes/DevolucaoForm";
import { PagamentoForm } from "./pages/locacoes/PagamentoForm";
import { NotaFiscalForm } from "./pages/locacoes/NotaFiscalForm";
import { CancelamentoForm } from "./pages/locacoes/CancelamentoForm";

interface RotaPorIdProps {
    pagina: ComponentType;
}

function RotaPorId({ pagina: Pagina }: RotaPorIdProps) {
    const { id, pagamentoId } = useParams<{
        id: string;
        pagamentoId: string;
    }>();

    const chave = `${id ?? "novo"}:${pagamentoId ?? "novo"}`;

    return <Pagina key={chave} />;
}

function PaginaNaoEncontrada() {
    const navigate = useNavigate();

    return (
        <div className="text-center py-5">
            <h1 className="display-4 fw-bold">404</h1>

            <h2>Página não encontrada</h2>

            <p className="text-muted">
                A página que você tentou acessar não existe.
            </p>

            <Button
                label="Voltar ao início"
                onClick={() => navigate("/")}
            />
        </div>
    );
}

export function App() {
    return (
        <BrowserRouter>
            <Navbar />

            <main className="container mt-4">
                <Routes>
                    <Route
                        path="/"
                        element={<Home />}
                    />

                    <Route
                        path="/marcas"
                        element={<MarcaList />}
                    />

                    <Route
                        path="/marcas/novo"
                        element={<MarcaForm />}
                    />

                    <Route
                        path="/marcas/:id/editar"
                        element={<RotaPorId pagina={MarcaForm} />}
                    />

                    <Route
                        path="/categorias"
                        element={<CategoriaList />}
                    />

                    <Route
                        path="/categorias/novo"
                        element={<CategoriaForm />}
                    />

                    <Route
                        path="/categorias/:id/editar"
                        element={<RotaPorId pagina={CategoriaForm} />}
                    />

                    <Route
                        path="/modelos"
                        element={<ModeloList />}
                    />

                    <Route
                        path="/modelos/novo"
                        element={<ModeloForm />}
                    />

                    <Route
                        path="/modelos/:id/editar"
                        element={<RotaPorId pagina={ModeloForm} />}
                    />

                    <Route
                        path="/veiculos"
                        element={<VeiculoList />}
                    />

                    <Route
                        path="/veiculos/novo"
                        element={<VeiculoForm />}
                    />

                    <Route
                        path="/veiculos/:id/editar"
                        element={<RotaPorId pagina={VeiculoForm} />}
                    />

                    <Route
                        path="/clientes"
                        element={<ClienteList />}
                    />

                    <Route
                        path="/clientes/novo"
                        element={<ClienteForm />}
                    />

                    <Route
                        path="/clientes/:id/editar"
                        element={<RotaPorId pagina={ClienteForm} />}
                    />

                    <Route
                        path="/manutencoes"
                        element={<ManutencaoList />}
                    />

                    <Route
                        path="/manutencoes/novo"
                        element={<ManutencaoForm />}
                    />

                    <Route
                        path="/manutencoes/:id/editar"
                        element={<RotaPorId pagina={ManutencaoForm} />}
                    />

                    <Route
                        path="/locacoes"
                        element={<LocacaoList />}
                    />

                    <Route
                        path="/locacoes/novo"
                        element={<LocacaoForm />}
                    />

                    <Route
                        path="/locacoes/:id"
                        element={<RotaPorId pagina={LocacaoDetalhe} />}
                    />

                    <Route
                        path="/locacoes/:id/devolucao"
                        element={<RotaPorId pagina={DevolucaoForm} />}
                    />

                    <Route
                        path="/locacoes/:id/pagamentos/novo"
                        element={<RotaPorId pagina={PagamentoForm} />}
                    />

                    <Route
                        path="/locacoes/:id/pagamentos/:pagamentoId/editar"
                        element={<RotaPorId pagina={PagamentoForm} />}
                    />

                    <Route
                        path="/locacoes/:id/nota-fiscal"
                        element={<RotaPorId pagina={NotaFiscalForm} />}
                    />

                    <Route
                        path="/locacoes/:id/cancelamento"
                        element={<RotaPorId pagina={CancelamentoForm} />}
                    />

                    <Route
                        path="*"
                        element={<PaginaNaoEncontrada />}
                    />
                </Routes>
            </main>
        </BrowserRouter>
    );
}