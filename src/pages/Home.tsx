import { Card } from "../components/Card";

export function Home() {
    return (
        <div>
            <h1 className="mb-4">Sistema de Locação de Veículos</h1>

            <Card title="Bem-vindo">
                <p>
                    Sistema destinado ao gerenciamento de veículos,
                    clientes e locações.
                </p>

                <p className="mb-0">
                    Utilize o menu de navegação para acessar
                    as funcionalidades do sistema.
                </p>
            </Card>
        </div>
    );
}