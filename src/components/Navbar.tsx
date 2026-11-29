import { NavLink } from "react-router-dom";

interface NavbarProps {
    title?: string;
}

export function Navbar({
    title = "Locadora de Veículos"
}: NavbarProps) {
    return (
        <nav className="navbar navbar-dark bg-dark">
            <div className="container">
                <NavLink to="/" className="navbar-brand">
                    {title}
                </NavLink>

                <div className="navbar-nav flex-row flex-wrap gap-3">
                    <NavLink to="/" end className="nav-link">
                        Início
                    </NavLink>

                    <NavLink to="/marcas" className="nav-link">
                        Marcas
                    </NavLink>

                    <NavLink to="/categorias" className="nav-link">
                        Categorias
                    </NavLink>

                    <NavLink to="/modelos" className="nav-link">
                        Modelos
                    </NavLink>

                    <NavLink to="/veiculos" className="nav-link">
                        Veículos
                    </NavLink>

                    <NavLink to="/clientes" className="nav-link">
                        Clientes
                    </NavLink>

                    <NavLink to="/manutencoes" className="nav-link">
                        Manutenções
                    </NavLink>

                    <NavLink to="/locacoes" className="nav-link">
                        Locações
                    </NavLink>
                </div>
            </div>
        </nav>
    );
}