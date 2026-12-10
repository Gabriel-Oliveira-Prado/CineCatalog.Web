# CineCatalog Web

Interface em React para descobrir, avaliar e favoritar filmes e consultar onde assistir no Brasil.

![Página inicial com destaque panorâmico e fileira de cartazes](docs/inicio.jpg)

Na home, a navegação transparente fica sobre a imagem. Explore **Recém-chegados** e **Em alta** em fileiras horizontais ou use **Ver em grade** para rolar para baixo. No celular em pé, o destaque prioriza o pôster do filme e preserva o enquadramento.

Quando você entra na conta e favorita o primeiro filme, a seção **Seus favoritos** aparece logo abaixo de **Em alta**. Remover o último favorito oculta a seção novamente.

Depois de entrar, abra **Quero assistir** no menu para ver os filmes que guardou para depois ou **Favoritos** para ver os que você curtiu. As listas são privadas e independentes: um filme pode estar em ambas. Na página do filme, **Na lista** indica que ele já foi salvo em **Quero assistir**.

![Catálogo com um cartaz em foco](docs/catalogo.png)

Os cartazes mostram título, ano e gêneros. Com mouse, clique diretamente no cartaz para abrir o filme. Em telas de toque, o primeiro toque revela a ficha e o link **Ver filme**. No perfil, **Minha atividade → Ver atividade** lista suas avaliações por data e permite voltar ao filme.

<img src="docs/catalogo-mobile.png" width="225" alt="Cartaz aberto no celular" /> <img src="docs/login.png" width="580" alt="Formulário de login centralizado sobre uma sala de cinema com o CC projetado na tela" />

Login e cadastro compartilham um [fundo de cinema original](docs/fundo-cinema.md), com um enquadramento próprio para telas em pé.

Para executar localmente, inicie a API no perfil `https`. Em `cinecatalog.web`, execute `npm ci` e `npm run dev`. Acesse [o catálogo local](http://localhost:52011/).

[Configuração, testes, Docker e privacidade](cinecatalog.web/README.md) · [Repositório da API](https://github.com/Gabriel-Oliveira-Prado/CineCatalog-API)
