<div align="center">

![CineCatalog Web](docs/banner.svg)

[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![TanStack Query](https://img.shields.io/badge/TanStack%20Query-v5-FF4154?logo=reactquery&logoColor=white)](https://tanstack.com/query)
[![React Router](https://img.shields.io/badge/React%20Router-v7-CA4245?logo=reactrouter&logoColor=white)](https://reactrouter.com/)
[![Zod](https://img.shields.io/badge/Zod-validation-3E67B1)](https://zod.dev/)
[![Vitest](https://img.shields.io/badge/Vitest-tested-6E9F18?logo=vitest&logoColor=white)](https://vitest.dev/)

**Interface React (SPA) do CineCatalog — descubra, avalie e favorite filmes, com dados enriquecidos pelo TMDb.**

</div>

---

## Índice

- [Visão geral](#visão-geral)
- [Funcionalidades](#funcionalidades)
- [Rotas](#rotas)
- [Fluxo de dados](#fluxo-de-dados)
- [Design system](#design-system)
- [Estrutura de pastas](#estrutura-de-pastas)
- [Como executar](#como-executar)
- [Testes](#testes)
- [Decisões técnicas](#decisões-técnicas)
- [Roadmap](#roadmap--próximos-passos)
- [Licença](#licença)

---

## Visão geral

O **CineCatalog.Web** é a SPA em React que consome a [CineCatalog API](../CineCatalog-API/README.md). Permite explorar um catálogo de filmes, ler e escrever avaliações, favoritar títulos e consultar onde assistir a cada um deles no Brasil. É gerenciado pelo **Vite**, com estado de servidor sincronizado via **TanStack Query v5** e formulários validados com **React Hook Form + Zod**.

---

## Funcionalidades

- **Carrossel de destaque** na Home, com filmes em alta (TMDb) usados como banner.
- **Catálogo paginado** (24 itens/página) com busca dinâmica e filtros avançados: gênero, diretor, ano, nota mínima e duração mínima — mantendo os resultados anteriores visíveis enquanto os filtros mudam (evita telas em branco durante a transição).
- **Página de detalhes** com sinopse, elenco, trailer, avaliações da comunidade e "onde assistir" — carregado sob demanda apenas quando o modal é aberto, sem atrasar o carregamento inicial do filme.
- **Avaliações**: o usuário autenticado escreve, edita e remove sua própria crítica; o card do filme exibe um badge **Avaliado** quando aplicável.
- **Favoritos** por usuário, com sincronização otimista via TanStack Query.
- **Perfil**: edição de nome, e-mail, avatar e troca de senha, com as mesmas regras de validação usadas no backend.
- **Cards com dimensões reservadas** antes das imagens carregarem (evita *layout shift* enquanto os pôsteres carregam).
- **Renovação automática de sessão**: um interceptor do Axios troca o `accessToken` expirado pelo `refreshToken` de forma transparente, sem deslogar o usuário no meio do uso.
- **Rotas com carregamento sob demanda** (`React.lazy`), reduzindo o tamanho do bundle inicial.

---

## Rotas

| Rota | Página | Acesso | Descrição |
|---|---|---|---|
| `/` | `Home` | Pública | Hero com filmes em alta + grade dos filmes mais recentes |
| `/login` | `Login` | Pública | Autenticação |
| `/cadastro` | `Register` | Pública | Criação de conta |
| `/catalogo` | `Catalog` | Pública | Listagem paginada com filtros |
| `/filme/:id/:slug?` | `MovieDetails` | Pública | Detalhes, avaliações, trailer e onde assistir |
| `/favoritos` | `Favorites` | **Privada** | Filmes favoritados pelo usuário logado |
| `/perfil` | `Profile` | **Privada** | Edição de dados e senha |
| `*` | `NotFound` | Pública | Página 404 |

```mermaid
flowchart LR
    subgraph Públicas
        HOME["/"] --> H[Home]
        LOGIN["/login"] --> L[Login]
        REG["/cadastro"] --> R[Register]
        CAT["/catalogo"] --> C[Catalog]
        DET["/filme/:id/:slug?"] --> D[MovieDetails]
    end
    subgraph Privadas["Protegidas por PrivateRoute"]
        FAV["/favoritos"] --> F[Favorites]
        PROF["/perfil"] --> P[Profile]
    end
    NF["*"] --> N[NotFound]
```

`PrivateRoute` verifica `isAuthenticated` no `AuthContext`; se o usuário não estiver logado, redireciona para `/login` guardando a rota de origem para retornar automaticamente após a autenticação.

---

## Fluxo de dados

```mermaid
flowchart TB
    UI[Páginas e componentes] -->|useQuery / useMutation| RQ[TanStack Query - cache de servidor]
    RQ --> AX["Axios (services/api.js)"]
    AX -->|Authorization: Bearer accessToken| API[(CineCatalog API)]
    AX -.401 → tenta renovar.-> REFRESH[Interceptor de refresh token]
    REFRESH -->|POST /api/Auth/refresh| API
    AX --> AUTH[AuthContext]
    AUTH -->|isAuthenticated, dados do usuário| UI
```

- O cliente Axios centraliza a `baseURL` (via `VITE_API_URL`), injeta o token JWT em toda requisição e converte erros da API (incluindo `ProblemDetails` e falhas de validação do FluentValidation) em um formato único e amigável para a interface.
- Requisições simultâneas que recebem `401` durante uma renovação de token são enfileiradas e reexecutadas automaticamente após o novo `accessToken` chegar — evita múltiplas chamadas de refresh em paralelo.

---

## Design system

A identidade visual "Cinema à noite" é definida inteiramente em CSS custom properties (`src/index.css`), sem depender de um framework de UI:

| Token | Cor | Uso |
|---|---|---|
| `--bg-color` | `#0A0D14` | Fundo da aplicação |
| `--surface-color` | `#141B29` | Cards e superfícies elevadas |
| `--primary-color` | `#4C5FD5` | Ações primárias, links e destaques |
| `--accent-color` | `#E8A33D` | Avaliações, badges e detalhes de destaque |
| `--text-main` | `#F2F3F7` | Texto principal |
| `--text-muted` | `#9BA3B7` | Texto secundário |

Tipografia: **Bebas Neue** para títulos de impacto (`h1`, `h2`) e **Manrope** para o corpo do texto. Os componentes de UI (`Button`, `Card`, `Input`, `Modal`, `Skeleton`, `Spinner`) ficam isolados em `components/ui`, cada um com seu próprio CSS Module, permitindo reuso consistente entre páginas.

---

## Estrutura de pastas

```text
cinecatalog.web/
├── src/
│   ├── components/
│   │   ├── ui/            # Button, Card, Input, Modal, Skeleton, Spinner
│   │   ├── Layout/         # Header, Footer, Outlet
│   │   ├── MovieCard/       # Card de filme reutilizável
│   │   └── ScrollToTop/     # Reset de scroll entre rotas
│   ├── context/            # AuthContext (sessão, tokens, perfil)
│   ├── hooks/               # Hooks reutilizáveis (ex.: useDebounce)
│   ├── pages/                # Home, Catalog, MovieDetails, Favorites, Profile, Login, Register, NotFound
│   ├── routes/                # PrivateRoute
│   ├── services/               # Cliente Axios + interceptors
│   ├── test/                    # Testes de integração (Vitest + Testing Library)
│   └── utils/                    # slugify e outros utilitários
├── .env.example
└── vite.config.js
```

Detalhamento arquivo a arquivo em [`WEB_STRUCTURE.md`](WEB_STRUCTURE.md).

---

## Como executar

### Pré-requisitos

- Node.js 20 ou superior
- A [CineCatalog API](../CineCatalog-API/README.md) em execução

### Configuração

Crie um `.env` na raiz do projeto (ou copie `.env.example`):

```env
VITE_API_URL=http://localhost:5298
```

### Executar

```bash
npm install
npm run dev
```

O Vite mostra a URL local no terminal (por padrão, `http://localhost:52011`).

### Build e lint

```bash
npm run lint
npm run build
```

---

## Testes

```bash
npm run test        # roda uma vez
npm run test:watch  # modo watch
```

Cobertura com **Vitest** + **React Testing Library** + **MSW** (mock de rede): autenticação e `AuthContext`, o cliente Axios e seus interceptors, esquemas de validação Zod, proteção de rotas privadas e componentes-chave como `MovieCard`.

---

## Decisões técnicas

### Autenticação

O token de acesso é armazenado em `localStorage` por simplicidade de implementação com a API stateless via header `Authorization: Bearer`. Em um cenário de produção real, a alternativa mais segura seria usar cookies `httpOnly` (protege contra roubo de token via XSS), o que exigiria a API devolver `Set-Cookie` no login/refresh em vez de JSON, além de configurar `SameSite`/CSRF — uma mudança de arquitetura maior que ficou fora do escopo deste projeto de portfólio (está listada no [roadmap](#roadmap--próximos-passos) de ambos os projetos).

### Cache de dados

`staleTime: 0` no `QueryClient` garante que o catálogo e os detalhes de filme fiquem sempre atualizados entre navegações, priorizando consistência sobre número mínimo de requisições — uma troca deliberada para um catálogo que muda com avaliações de outros usuários em tempo real.

---

## Roadmap / próximos passos

- Migrar armazenamento de sessão para cookies `httpOnly` + CSRF token.
- Testes end-to-end (Playwright/Cypress) cobrindo os fluxos de login → avaliação → favorito.
- Tela de administração para cadastro manual de filmes/gêneros (hoje possível só via API/Swagger).
- Internacionalização (hoje 100% pt-BR, incluindo mensagens de erro vindas da API).

---

## Licença

Projeto pessoal de portfólio. Nenhuma licença formal definida até o momento — adicione uma (por exemplo, MIT) caso pretenda que terceiros reutilizem o código.