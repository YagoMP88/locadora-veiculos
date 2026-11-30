import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Navbar } from "./components/Navbar";
import { Home } from "./pages/Home";

export function App() {
    return (
        <BrowserRouter>
            <Navbar />

            <main className="container mt-4">
                <Routes>
                    <Route path="/" element={<Home />} />

                    <Route path="/marcas" element={<h1>Marcas</h1>} />

                    <Route path="/categorias" element={<h1>Categorias</h1>} />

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