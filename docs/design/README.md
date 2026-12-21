# Revisão da área pessoal

Favoritos, Quero assistir, Listas personalizadas e Configurações da conta usam o mesmo cabeçalho. A grade ocupa toda a largura disponível, com respiro lateral de 16 a 40 px. No celular, confira dois cartazes por linha, atalhos legíveis e ações de edição sem rolagem horizontal.

## Teste da interface

No PowerShell, a partir da raiz deste repositório e com as dependências do Web e do projeto de testes já instaladas:

```powershell
Push-Location .\cinecatalog.web
npm run build
Pop-Location
Push-Location ..\CineCatalog.Tests.E2E
npx playwright test --config ui.config.js --grep "Área pessoal"
Pop-Location
```

A suíte usa o build local com dados fictícios. As capturas de desktop e celular ficam em `CineCatalog.Tests.E2E/test-results`. Os cenários verificam limites laterais, troca de coleção, busca sem novas consultas, ordenação, expansão e edição de listas, atalhos e validação de senha. Para testar toda a interface, omita o filtro `--grep`.

## Designly (opcional)

A especificação [colecoes.json](colecoes.json) registra as decisões de composição. O comando abaixo verifica a especificação, não o CSS renderizado. Ajuste o caminho se a versão local da habilidade for diferente.

```powershell
$designly = Join-Path $env:USERPROFILE '.codex\plugins\cache\openai-curated-remote\designly\4.4.0\skills\composition-director'
python -B "$designly\scripts\design_lint.py" .\docs\design\colecoes.json
```

O comando adicional `python -B "$designly\scripts\run_design_evals.py"` depende dos cenários próprios do pacote (`evals/design-evals.json`). Se não estiverem instalados, use os cenários do projeto e revise as capturas. Os scripts do Designly não são dependências de execução do CineCatalog.
