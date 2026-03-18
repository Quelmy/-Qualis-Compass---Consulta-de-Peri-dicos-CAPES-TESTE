# Qualis Compass - Consulta de Periódicos CAPES

Esta aplicação é um protótipo desenvolvido para ajudar coordenadores de pós-graduação a consultar e analisar as classificações de periódicos científicos da CAPES (QUALIS) referentes ao Quadriênio 2021-2024.

## Funcionalidades

- **Backend (API)**
  - Endpoint para listar todas as áreas de avaliação disponíveis.
  - Endpoint para buscar periódicos por área (retornando título, ISSN e classificação Qualis).
  - Filtro opcional por classificação (ex: listar apenas periódicos 'A1' de uma área).

- **Frontend**
  - Interface intuitiva para seleção de área de avaliação usando um `ComboBox` com busca.
  - Tabela completa e paginada para visualização dos resultados.
  - Cards interativos ("chips") para filtrar os resultados da tabela por estrato (A1, A2, B1, etc.).
  - Gráfico de barras demonstrando a distribuição quantitativa de periódicos por estrato na área selecionada.
  - Opção para exportação rápida dos resultados filtrados para formato `.csv`.
  - Suporte nativo a Light Mode e Dark Mode.

## Estrutura de Pastas

```text
├── server/                  # Backend (API local via Vite plugin)
│   └── api-plugin.ts        # Plugin Vite com endpoints REST
├── src/                     # Frontend (React + TypeScript)
│   ├── components/          # Componentes reutilizáveis
│   │   ├── AreaSelector.tsx  # Seletor de área de avaliação
│   │   ├── JournalTable.tsx  # Tabela de periódicos (TanStack Table)
│   │   ├── RankChips.tsx     # Chips de classificação com distribuição
│   │   ├── SearchInput.tsx   # Campo de busca
│   │   └── ui/              # Componentes shadcn/ui
│   ├── data/
│   │   ├── api.ts           # Camada de consumo da API (com fallback client-side)
│   │   └── qualis.ts        # Tipos e parsing do Excel (fallback)
│   ├── lib/
│   │   └── exportCsv.ts     # Exportação para CSV
│   ├── pages/
│   │   └── Index.tsx         # Página principal
│   └── index.css            # Design tokens e estilos globais
├── public/data/
│   └── classificacoes.xlsx   # Base de dados Qualis (fonte)
└── vite.config.ts           # Configuração Vite + plugin de API
```

## Decisões Técnicas e Arquitetura

1. **Vite + React + TypeScript:** Escolhidos pela velocidade de desenvolvimento, build rápido, facilidade em criar uma arquitetura componentizada (usando shadcn-ui e Tailwind CSS) e tipagem segura.
2. **Backend "Serverless-like" integrado no Vite:** Para manter a aplicação simples de implantar e rodar sem a necessidade de um servidor Node/Express separado, o backend foi construído através de um Middleware do Vite (`server/api-plugin.ts`). Ele expõe os endpoints `/api/areas` e `/api/periodicos`, carregando e pesquisando diretamente o `.xlsx` dos dados em memória com a biblioteca `xlsx`.
3. **Gerenciamento de Estado Async:** Utilizou-se o `@tanstack/react-query` para "cachear" as chamadas ao backend e gerenciar estados de *loading* de forma elegante.
4. **Armazenamento Local:** A base de dados principal `classificacoes.xlsx` está armazenada em `public/data/`, o que facilita a operação sem banco de dados externo para este protótipo.

### Endpoints da API

A aplicação consome a API pelo caminho local `/api/` antes de realizar um "fallback" para leitura no browser de forma client-side.

| Método | Rota | Descrição |
|--------|------|-----------|
| `GET`  | `/api/areas` | Lista todas as áreas de avaliação disponíveis no Qualis |
| `GET`  | `/api/periodicos?area=X` | Lista periódicos de uma área X. Retorna título, ISSN e classificação |
| `GET`  | `/api/periodicos?area=X&classificacao=A1` | Filtra os periódicos da área apenas para o estrato `A1` |

### O que eu faria diferente com mais tempo
- Substituiria a leitura em memória do `.xlsx` por um banco de dados real (como PostgreSQL usando Prisma ORM). Com a base crescendo, carregar dezenas de MB em memória e filtrar na hora (mesmo que com cache) pode não escalar perfeitamente.
- Adicionaria testes automatizados E2E (com Cypress ou Playwright, que já tem uma estrutura inicial no código) e testes unitários para a API.
- Adicionaria uma tela de comparação entre duas ou mais áreas para o coordenador visualizar discrepâncias de distribuição.

## Como Executar a Aplicação Localmente

**Pré-requisitos:** Node.js v18 ou superior instalado.

1. **Clone do Repositório**
   ```sh
   git clone https://github.com/Quelmy/-Qualis-Compass---Consulta-de-Peri-dicos-CAPES-TESTE.git
   cd qualis-compass-main
   ```

2. **Instalação de Dependências**
   ```sh
   npm install
   ```

3. **Iniciando o Servidor de Desenvolvimento**
   ```sh
   npm run dev
   ```

4. **Acesso**
   Abra no seu navegador o endereço: `http://localhost:8080` (A porta pode ser diferente dependendo da disponibilidade; o CLI do Vite informará o link exato).

## Tecnologias Utilizadas

- **Frontend:** React 18, Vite, TypeScript, Tailwind CSS, shadcn/ui, Recharts.
- **Backend/API:** Node.js, Vite Server Middleware.
- **Data processing:** SheetJS (xlsx)
- **Tooling:** ESLint, Prettier, TypeScript.
