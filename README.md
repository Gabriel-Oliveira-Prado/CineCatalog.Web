# CineCatalog Web

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="cinecatalog.web/public/brand/cinecatalog.svg">
  <img src="cinecatalog.web/public/brand/variacoes/cinecatalog-clara.svg" width="240" alt="CineCatalog">
</picture>

[Guia da marca](docs/brand/README.md) · [Variações da logo](cinecatalog.web/public/brand/variacoes) · [Elementos de apoio](cinecatalog.web/public/brand/apoio)

Interface em React para descobrir, avaliar e favoritar filmes e consultar onde assistir no Brasil.

<img src="docs/screenshots/inicio.jpg" width="100%" alt="Página inicial com destaque panorâmico e fileira de cartazes" />

Na home, a navegação transparente fica sobre a imagem. Explore **Recém-chegados** e **Em alta** em fileiras horizontais ou use **Ver em grade** para rolar para baixo. No celular em pé, o destaque prioriza o pôster do filme e preserva o enquadramento.

Depois de **Em alta**, aparecem **Para você**, quando há recomendações, e **Seus favoritos**, a partir do primeiro filme favoritado. Cada fileira só aparece quando tem conteúdo.

Depois de entrar, **Quero assistir** guarda, em particular, os filmes para ver depois. **Favoritos** é uma lista independente, privada por padrão. Para compartilhá-la, abra o menu lateral → **Configurações da conta** → **Preferências → Quem pode ver meus favoritos no perfil? → Todos → Salvar preferências**.

<img src="docs/screenshots/catalogo.png" width="100%" alt="Catálogo com um cartaz em foco" />

Os cartazes mostram título, ano e gêneros. Com mouse, clique no cartaz para abrir o filme. No toque, o primeiro toque revela a ficha e o link **Ver filme**. Clique no autor de uma avaliação para ver seu perfil. Os cartazes avaliados aparecem por atividade recente, com filtro por nota, de S a F. Use a busca na navbar para encontrar filmes. Nas fileiras de filmes e do elenco, use a roda do mouse ou arraste os cartões. **Minha atividade** fica em Configurações e **Seguindo** fica no perfil. Configurações, e-mail, senha e histórico pessoal ficam separados da página pública.

O destaque usa o ranking sincronizado pela API, sem aguardar a importação de filmes. A ficha prioriza a imagem do filme e carrega os comentários separadamente. Veja [como funcionam o cache e a atualização automática](https://github.com/Gabriel-Oliveira-Prado/CineCatalog-API/blob/main/README.md#cache-e-atualização-automática).

## Experiência e componentes

A [matriz de UX](docs/ux.md) descreve as 20 decisões de interação e como conferi-las. A página inicial usa Embla Carousel nas fileiras e mantém a opção de grade. O formulário de avaliação aceita só uma nota; o texto opcional cresce conforme a digitação com React Textarea Autosize. TanStack Query busca quatro avaliações por vez e prioriza a do titular.

- Dentro de `cinecatalog.web`, execute `npm ci`, `npm run dev`, `npm test` e `npm run build` conforme necessário. Use Node 22.13+ ou 24.
- `npm run storybook` abre o servidor local na porta 6006. `npm run build-storybook` gera o catálogo estático. Há exemplos de formulário, confirmação visual de ações, spoiler e notas por letra.
- SweetAlert2 continua nas confirmações. Cancelar é cinza, ações destrutivas são vermelhas e as principais são azuis.

O catálogo permite avançar, voltar, escolher um número ou saltar para uma página pelo seletor. Na [área pessoal](docs/design/README.md), Favoritos e Quero assistir filtram e ordenam os títulos já carregados. Em Listas, recolha as coleções que não deseja ver.

### Perfil e descoberta

**Ver detalhes** abre a ficha. Use o botão de reprodução na ficha para consultar as plataformas. Filmes semelhantes aparecem abaixo das avaliações. **Adicionar à lista** no destaque salva em Quero assistir. Na ficha, **Já vi** registra uma visualização sem atribuir nota. A marca em tom de ameixa é independente do marcador amarelo de Quero assistir e das listas personalizadas.

Use **Ver todos** em Favoritos em destaque para abrir o restante da coleção. Em **Escolher recomendações**, selecione até oito cartazes em alta ou busque pelo título. O botão **+** adiciona e o **×** retira um filme. Só **Salvar recomendações** publica a seleção. O calendário do titular resume ações dos últimos 365 dias; visitantes veem somente avaliações públicas. O tempo estimado soma títulos avaliados e favoritos visíveis sem duplicar filmes. Comentários podem ser ordenados por data.

### Painel administrativo

<img src="docs/screenshots/administracao.png" width="100%" alt="Painel administrativo com indicadores, atividade semanal e desempenho da API" />

*Demonstração com dados simulados do teste de interface.*

Em [Administração](http://localhost:8088/admin), contas ativas de nível 2 podem acompanhar a atividade dos últimos sete dias, o desempenho da API, o cache e a última atualização de populares. O resumo é atualizado a cada minuto na visão geral e no cache. Moderadores acessam comentários e denúncias; suporte tem acesso limitado a contas.

Contas, Filmes e Auditoria só consultam a API ao enviar uma busca com pelo menos dois caracteres. Em Denúncias, escolha a fila e confirme a consulta. Em **Comentários**, busque pelo início do nome e escolha uma conta antes de carregar os textos. A digitação não dispara consultas. Em **Contas**, procure um nome, filtre por situação, encerre uma sessão ou suspenda uma conta comum informando o motivo. As demais áreas permitem corrigir sinopses, moderar comentários e resolver denúncias. Em **Auditoria**, consulte quem fez cada alteração, quando e sobre qual registro.

### Integrações opcionais

O [Compose da API](https://github.com/Gabriel-Oliveira-Prado/CineCatalog-API/blob/main/compose.community.yml) inclui a busca inteligente. As conversas ficam nas avaliações do filme, sem login adicional. Os comentários mostram até três linhas antes de **Ler mais**. A sessão é renovável por 30 dias.

Para habilitar os SDKs, configure as variáveis públicas de build `VITE_POSTHOG_KEY` (chave de projeto), `VITE_POSTHOG_HOST` (origem de ingestão) e/ou `VITE_SENTRY_DSN`. Nunca use tokens de administração. Refaça o build. Sem configuração ou autorização em `/cookies`, os SDKs ficam inativos. Apenas visitantes em início e catálogo sem pesquisa são elegíveis. O PostHog recebe um evento manual de tela; o Sentry recebe falhas de renderização resumidas. Sem gravação de sessão. A amostragem local é independente desses provedores.

### Catálogo e ficha no celular

A página mostra a sinopse, o elenco e os materiais disponíveis antes da ficha técnica. Em telas estreitas, a ficha aparece antes das avaliações da comunidade; no computador, permanece na coluna direita.

<p>
  <img src="docs/screenshots/catalogo-mobile.png" width="32%" alt="Cartaz aberto no celular" />
  <img src="docs/screenshots/filme-mobile.jpg" width="32%" alt="Cartaz e dados do filme no celular" />
  <img src="docs/screenshots/ficha-mobile.jpg" width="32%" alt="Ficha técnica antes das avaliações da comunidade" />
</p>

### Navegação e busca

Login e cadastro compartilham um [fundo de cinema original](docs/design/fundo-cinema.md), com um enquadramento próprio para telas em pé.

<img src="docs/screenshots/login.png" width="100%" alt="Formulário de login centralizado sobre uma sala de cinema com o CC projetado na tela" />

Busque um filme na barra superior ou no catálogo. Em uma pesquisa, o título e o ano ficam abaixo do cartaz. A ordenação **Relevância** considera título, continuações, popularidade e volume de votos. Em **Filtros**, é possível escolher outra ordem. Sem busca, o catálogo começa pelos adicionados recentemente.

Na barra de pesquisa, digite ao menos dois caracteres para ver sugestões com cartaz e ano. Selecione com as setas e Enter, clique ou toque. Enter sem seleção abre o catálogo. Use **Filtros → Plataforma de streaming** para consultar as ofertas regionais, incluindo aluguel e compra. Nas fichas com coleção, os filmes da franquia aparecem em ordem de lançamento.

**Para você** usa avaliações e favoritos da conta conectada quando há filmes compatíveis no catálogo. O atalho **Meu perfil** abre `/perfil` usando a sessão atual. O perfil mostra os comentários mais recentes, os gêneros mais bem avaliados e uma estimativa do tempo assistido com base nas durações conhecidas dos filmes avaliados. A edição da capa permite ajustar o recorte 4:1 por arraste, setas e zoom antes do envio.

Para executar localmente, inicie a API no perfil `https`. Em `cinecatalog.web`, execute `npm ci` e `npm run dev`. Acesse [o catálogo local](http://localhost:52011/).

[Configuração, testes, Docker e privacidade](cinecatalog.web/README.md) · [Repositório da API](https://github.com/Gabriel-Oliveira-Prado/CineCatalog-API)

### Notas de filmes

Escolha **S, A, B, C, D ou F**, da maior para a menor. O catálogo filtra pela letra da média arredondada e o perfil, pela nota da pessoa. **N/A** indica ausência de avaliações e não entra em F. Notas antigas de 1 a 5 correspondem a F, D, C, B e A. S é o novo topo.

### Tier list do perfil

Em [Perfil](http://localhost:8088/perfil) → **Filmes avaliados**, a fileira indica a nota que você deu. O selo no canto inferior direito de cada cartaz mostra a **média geral**. Se você deu S a um filme com média A, ele fica na fileira S. Ao visitar outro perfil, as fileiras seguem as notas daquela pessoa.

<img src="docs/screenshots/perfil-tier-list.jpg" width="600" alt="Doze filmes agrupados de S a F, com a média geral sobre cada cartaz" />

Clique, toque ou pressione Enter em um cartaz da tier list para comparar as duas notas, consultar a quantidade de avaliações e ler o comentário. Spoilers ficam ocultos até você escolher revelá-los.

Cada fileira traz até oito títulos recentes daquela nota. Arraste para o lado e escolha **Ver todos** para abrir a seleção completa. Também é possível filtrar por letra e alternar entre tier list, fileiras e grade.

<p>
  <img src="docs/screenshots/perfil-mobile.jpg" width="32%" alt="Tier list no celular com filtro e opções de visualização" />
  <img src="docs/screenshots/avaliacao-mobile.jpg" width="32%" alt="Avaliação aberta: sua nota S e média geral A" />
  <img src="docs/screenshots/grade-mobile.jpg" width="32%" alt="Grade com as duas notas identificadas no topo dos cartazes" />
</p>

*Demonstração com cartazes do catálogo e avaliações fictícias.*

### Listas e comunidade

- Em [Listas personalizadas](http://localhost:8088/listas), abra **Ordenar filmes** numa lista com pelo menos dois filmes. Arraste pela alça ou use as setas. **Salvar ordem** também atualiza a sequência no perfil se a lista for pública. Cancelar descarta as mudanças. Novos filmes entram no fim.

- Na ficha de um filme, use **Adicionar à lista** para escolher uma lista ou criar uma já com esse filme. Em [Listas personalizadas](http://localhost:52011/listas) você pode renomear, remover títulos ou excluir a lista. A lista começa privada. **Exibir no perfil** publica o nome e todos os filmes atuais e futuros. **Retirar do perfil** oculta a lista sem perder seus filmes. O perfil só mostra a seção quando há listas publicadas.
- Em [Meu perfil](http://localhost:52011/perfil), use **Escolher destaques** para selecionar até quatro favoritos na ordem desejada. Eles seguem a visibilidade dos favoritos em Preferências. Desfavoritar um filme também tira seu destaque.
- Abra o perfil de quem publicou uma avaliação e clique em **Seguir**. [Seguindo](http://localhost:52011/seguindo) reúne as avaliações mais recentes dessas pessoas. Para parar de acompanhar alguém, abra o perfil e use **Deixar de seguir**.
- Em **Últimos comentários**, use **Ler mais** para expandir o texto e **Mostrar mais** para carregar mais quatro comentários. Ao escrever ou editar uma avaliação, marque **Este comentário contém spoiler**. O comentário continua público, mas só é exibido após o leitor pedir para vê-lo.

### Quando uma página não abre

A interface distingue uma página inexistente de falta de acesso, perda de conexão, limite de tentativas e falhas temporárias. A ação de tentar novamente repete a consulta sem expor detalhes internos do servidor.

<img src="docs/screenshots/erro-404.png" width="100%" alt="Página 404 com fotograma do CineCatalog" />

### Organização dos arquivos

`public/brand`, `public/icons` e `public/images` separam marca, ícones e imagens estáticas. O build gera `dist/assets/js` e `dist/assets/css`; os arquivos de `public` mantêm os mesmos caminhos no site. As capturas de tela estão em `docs/screenshots` na raiz do repositório.

### Privacidade e trailers

Em [Preferências de cookies](http://localhost:52011/cookies), a pessoa pode autorizar ou bloquear os players externos. O padrão é bloqueado; a escolha é guardada em um cookie de preferência por até 180 dias. Os cookies HTTP-only de autenticação são independentes. Antes de publicar, configure um contato real em `VITE_PRIVACY_EMAIL` durante o build e revise as políticas para o ambiente de hospedagem.

No seu perfil, clique ou toque na bio para editá-la no lugar (até 160 caracteres). Selecione a própria foto para trocar ou remover a imagem, ou abra a engrenagem para acessar as configurações da conta. Nos filmes avaliados, compare a nota do perfil com a média geral. Nos favoritos, a letra indica a média do filme.

A capa horizontal (4:1) pode ser trocada pelo titular no perfil. Em **Configurações → Preferências**, defina a visibilidade dos favoritos. [Minha atividade](http://localhost:8088/perfil/atividade) só carrega a categoria aberta e usa cursores de 20 em 20 itens para navegar pelo histórico. As pesquisas recentes continuam limitadas às 20 últimas; os retratos do elenco são buscados ao expandir a ficha do filme. A análise opcional de comportamento é própria, sem dependência do Clarity: o relatório administrativo de cliques e sequências está documentado no README da API.
