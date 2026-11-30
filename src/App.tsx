import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Home } from "./pages/Home";
import { MarcaList } from "./pages/marcas/MarcaList";
import { MarcaForm } from "./pages/marcas/MarcaForm";
import { CategoriaList } from "./pages/categorias/CategoriaList";
import { CategoriaForm } from "./pages/categorias/CategoriaForm";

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

                    <Route path="/modelos" element={<h1>Modelos</h1>} />

                    <Route path="/veiculos" element={<h1>Veículos</h1>} />

                    <Route path="/clientes" element={<h1>Clientes</h1>} />

                    <Route path="/manutencoes" element={<h1>Manutenções</h1>} />

                    <Route path="/locacoes" element={<h1>Locações</h1>} />
                </Routes>
            </main>
        </BrowserRouter>
    );
}