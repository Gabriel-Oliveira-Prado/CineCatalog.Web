# Critérios de experiência do CineCatalog

Aplicações práticas dos [princípios de UX](https://lawsofux.com/) e da [percepção de continuidade](https://assets.interaction-design.org/literature/topics/law-of-continuity). São hipóteses de projeto, não resultados de um estudo com usuários.

| Princípio | Aplicação e como conferir |
| --- | --- |
| Fitts | Experimente tocar nas letras de avaliação, fechar o modal e pesquisar. Controles principais têm 44 px de altura no toque. |
| Hick | Na ficha, discussão e denúncia só mostram suas próximas escolhas quando abertas. |
| Jakob | Busca com setas, Enter e Escape. O modal nativo contém o foco e o devolve ao fechar. |
| Miller | Até seis sugestões com cartaz, título e ano; quatro avaliações por lote. Não é um limite cognitivo universal. |
| Tesler | A área de texto cresce sozinha. A ordenação traz sua própria nota para edição primeiro. |
| Postel | Busca com tolerância a erros, espaços e hífens. A validação de entrada continua no servidor. |
| Weber | Preservar a paleta e ajustar tamanho e espaçamento dos alvos sem deslocar o título nem o cartaz. |
| Doherty | Feedback de busca durante a digitação e esqueleto de carregamento. O debounce é 220 ms; não implica latência garantida. |
| Von Restorff | Reservar vermelho para uma ação destrutiva. Cancelar fica cinza mesmo em confirmações. |
| Estética e usabilidade | Mesmas variantes e tipografia no formulário, no perfil e no painel. Compare os exemplos do Storybook. |
| Pico-fim | Depois da ação, confirmar o resultado, atualizar a lista e manter a nota quando só o texto é moderado. |
| Posição serial | Denúncias pendentes abrem o painel; a ação de conta fica na extremidade da navegação. |
| Gradiente de meta | O formulário indica a nota selecionada e habilita o envio quando a etapa obrigatória está completa. A barra mostra o limite de texto, não uma meta de preenchimento. |
| Pareto | Priorizar descoberta, leitura e avaliação. Validar essa hipótese com uso consentido, não presumir uma distribuição real de 80/20. |
| Occam | O comentário é opcional. Uma nota basta. |
| Proximidade | Ações pertencem ao próprio comentário; erros são associados ao campo por ID. |
| Semelhança | Botões repetidos usam variantes compartilhadas; ícones de navegação mantêm seus rótulos. |
| Região comum | Uma linha do painel agrupa autor, obra, motivo e ações, separada das demais. |
| Continuidade | Embla mantém o eixo horizontal dos cartazes, com alternativa de grade e rolagem vertical. |
| Fechamento | Um cartaz parcialmente visível na borda sugere a continuação da fileira sem adicionar outro aviso. |

## Validação

- Desktop: navegar com Tab, Shift+Tab, Enter, setas e Escape; conferir foco ao cancelar.
- Celular: testar arraste horizontal, toque curto, teclado virtual e formulário sem rolagem lateral.
- Acessibilidade: verificar a preferência de movimento reduzido e a descrição dos campos e dos botões de nota.
- Privacidade: com a análise desligada não carregar SDKs externos de observabilidade. O Comentario só é solicitado ao abrir a discussão.
