import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navbar } from "./components/Navbar";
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

export function App() {
    return (
        <BrowserRouter>
            <Navbar />

            <main className="container mt-4">
                <Routes>
                    <Route path="/" element={<Home />} />

                    <Route path="/marcas" element={<MarcaList />} />

                    <Route path="/marcas/novo" element={<MarcaForm />} />

                    <Route path="/marcas/:id/editar" element={<MarcaForm key="editar" />} />

                    <Route path="/categorias" element={<CategoriaList />} />

                    <Route path="/categorias/novo" element={<CategoriaForm key="novo" />} />

                    <Route path="/categorias/:id/editar" element={<CategoriaForm key="editar" />} />

                    <Route path="/modelos" element={<ModeloList />} />

                    <Route path="/modelos/novo" element={<ModeloForm key="novo" />} />

                    <Route path="/modelos/:id/editar" element={<ModeloForm key="editar" />} />

                    <Route path="/veiculos" element={<VeiculoList />} />

                    <Route path="/veiculos/novo" element={<VeiculoForm key="novo" />} />

                    <Route path="/veiculos/:id/editar" element={<VeiculoForm key="editar" />} />

                    <Route path="/clientes" element={<ClienteList />} />

                    <Route path="/clientes/novo" element={<ClienteForm key="novo" />} />

                    <Route path="/clientes/:id/editar" element={<ClienteForm key="editar" />} />

                    <Route path="/manutencoes" element={<ManutencaoList />} />

                    <Route path="/manutencoes/novo" element={<ManutencaoForm key="novo" />} />

                    <Route path="/manutencoes/:id/editar" element={<ManutencaoForm key="editar" />} />

                    <Route path="/locacoes" element={<LocacaoList />} />

                    <Route path="/locacoes/novo" element={<LocacaoForm />} />

                    <Route path="/locacoes/:id" element={<LocacaoDetalhe />} />

                    <Route path="/locacoes/:id/devolucao" element={<DevolucaoForm />} />

                    <Route path="/locacoes/:id/pagamentos/novo" element={<PagamentoForm key="novo" />} />

                    <Route path="/locacoes/:id/pagamentos/:pagamentoId/editar" element={<PagamentoForm key="editar" />} />

                    <Route path="/locacoes/:id/nota-fiscal" element={<NotaFiscalForm />} />

                    <Route path="/locacoes/:id/cancelamento" element={<CancelamentoForm />} />
                </Routes>
            </main>
        </BrowserRouter>
    );
}