# CineCatalog Web

Interface em React para descobrir, avaliar e favoritar filmes e consultar onde assistir no Brasil.

![Página inicial com destaque panorâmico e fileira de cartazes](docs/inicio.jpg)

Na home, a navegação transparente fica sobre a imagem. Explore **Recém-chegados** e **Em alta** em fileiras horizontais ou use **Ver em grade** para rolar para baixo. No celular em pé, o destaque prioriza o pôster do filme e preserva o enquadramento.

Quando você entra na conta e favorita o primeiro filme, a seção **Seus favoritos** aparece logo abaixo de **Em alta**. Remover o último favorito oculta a seção novamente.

Depois de entrar, **Quero assistir** guarda, em particular, os filmes para ver depois. **Favoritos** é uma lista independente, privada por padrão. Para compartilhá-la, abra o menu lateral → **Configurações da conta** → **Mostrar meus favoritos no perfil público** → **Salvar Alterações**.

![Catálogo com um cartaz em foco](docs/catalogo.png)

Os cartazes mostram título, ano e gêneros. Com mouse, clique no cartaz para abrir o filme. No toque, o primeiro toque revela a ficha e o link **Ver filme**. Clique no autor de uma avaliação para ver seu perfil. Os cartazes avaliados aparecem por atividade recente, com filtro de uma a cinco estrelas. Use a busca na navbar para encontrar filmes e o menu lateral para abrir Minha atividade. Configurações, e-mail, senha e histórico pessoal ficam separados da página pública.

<img src="docs/catalogo-mobile.png" width="225" alt="Cartaz aberto no celular" /> <img src="docs/login.png" width="580" alt="Formulário de login centralizado sobre uma sala de cinema com o CC projetado na tela" />

Login e cadastro compartilham um [fundo de cinema original](docs/fundo-cinema.md), com um enquadramento próprio para telas em pé.

Para executar localmente, inicie a API no perfil `https`. Em `cinecatalog.web`, execute `npm ci` e `npm run dev`. Acesse [o catálogo local](http://localhost:52011/).

[Configuração, testes, Docker e privacidade](cinecatalog.web/README.md) · [Repositório da API](https://github.com/Gabriel-Oliveira-Prado/CineCatalog-API)
