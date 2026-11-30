# Sistema de Locação de Veículos

**Aluno:** Yago Pereira Martins

## Descrição

Sistema web desenvolvido para o gerenciamento de uma locadora de veículos, permitindo controlar a frota, os clientes, as manutenções e todo o processo de locação, desde a retirada até a devolução do veículo.

O projeto foi desenvolvido como atividade acadêmica, utilizando React, TypeScript, Bootstrap e uma API REST simulada com JSON Server.

## Tecnologias utilizadas

- React
- TypeScript
- Vite
- Bootstrap
- React Router
- Axios
- JSON Server

## Funcionalidades

- Cadastro, edição, listagem e exclusão de marcas.
- Gerenciamento de categorias e valores das diárias.
- Gerenciamento de modelos e veículos.
- Cadastro e controle de manutenções.
- Cadastro de clientes e validação da CNH.
- Abertura, finalização e cancelamento de locações.
- Cálculo automático dos valores das locações.
- Geração de contratos.
- Vistorias de retirada e devolução.
- Registro e controle de pagamentos.
- Emissão simulada de notas fiscais.
- Consulta da disponibilidade dos veículos.
- Filtros de locações e manutenções.
- Validação das regras de negócio e dos relacionamentos.

## Como executar

### Pré-requisitos

- Node.js 24
- npm

### Instalação das dependências

Na raiz do projeto, instale as dependências com o comando abaixo.

```bash
npm install
```

### Iniciar a API

No primeiro terminal, inicie o JSON Server na raiz do projeto.

```bash
npm run server
```

A API usa a porta 3001 e fica disponível em [http://localhost:3001](http://localhost:3001).

### Iniciar a aplicação

No segundo terminal, inicie o Vite na raiz do projeto.

```bash
npm run dev
```

Abra [http://localhost:5173](http://localhost:5173) no navegador.

Os dois terminais devem permanecer em execução durante a utilização do sistema.

## Estrutura do projeto

```text
src/
├── components/
├── models/
├── pages/
├── service/
├── App.tsx
└── main.tsx
```

- components: componentes reutilizáveis da interface.
- models: interfaces, tipos e funções auxiliares.
- pages: páginas e formulários do sistema.
- service: comunicação com a API REST.

O arquivo db.json contém as coleções e os dados de exemplo utilizados pelo JSON Server.

## Capturas de tela

As imagens mostram a aplicação em execução com os registros de exemplo em db.json.

### Página inicial

![Página inicial](screenshots/inicio.png)

### Veículos

![Veículos](screenshots/veiculos.png)

### Clientes

![Clientes](screenshots/clientes.png)

### Manutenções

![Manutenções](screenshots/manutencoes.png)

### Locações

![Locações](screenshots/locacoes.png)

### Nova locação

![Nova locação](screenshots/nova-locacao.png)

### Detalhes da locação

![Detalhes da locação](screenshots/detalhes-locacao.png)

### Pagamentos e nota fiscal

A seção financeira fica na tela de detalhes de uma locação.

![Pagamentos e nota fiscal](screenshots/financeiro.png)