# Changelog

Todas as mudanças relevantes do **Correção ao Cubo** são registradas neste arquivo.

## [1.7.0] - 2026-12-14
### Adicionado
- **`fixNomesProprios()` em `local-dict.js`:** lista curada de ~160 nomes próprios brasileiros inequívocos com capitalização e acentuação canônica (`bruna` → `Bruna`, `joao` → `João`, `leticia` → `Letícia`), ativa tanto na camada instantânea (`0ms`) quanto na frase completa, evitando falsos positivos com homônimos comuns (`rosa`, `leite`, `guerra`, `estrela`, `aurora`) e preservando `ALL CAPS` intencional (`BRUNA`).
- **Cache ciente de modo no `background.js`:** separa entradas por `${mode}:${texto}` e ajusta `disabledCategories` do LanguageTool conforme o modo (`formal` vs `informal`), descartando respostas em voo se o usuário alternar o modo.
- **Suíte de testes unitários expandida (`tests/rules.test.js`):** 51 cenários cobrindo todas as 10 funções puras, homônimos, nomes próprios, proteção de URLs/siglas/aspas/@menções/#hashtags, regressões reais e testes de `lookupWord`, integrada automaticamente ao `build.ps1`.

## [1.6.0] - 2026-12-14
### Adicionado
- **Pipeline modular de 9 funções contextuais de português** em `local-dict.js` (`applyPortugueseRules(text, { mode })`):
  - `fixPontuacaoExpressivaChat()` — limpa espaços antes de pontuação e excessos (`??`, `!!`), preservando `...`.
  - `fixReducoesGerundioEInfinitivo()` — ajusta reduções da fala (`tô indo`, `tava pensando`, `vamo ver`, `pra fazer`) e infinitivos.
  - `fixPorquesContextual()` — diferencia os 4 porquês (`por que`, `porque`, `por quê`, `porquê`).
  - `fixGenteENosConcordancia()` — corrige concordância de `a gente` (3ª pessoa do singular) e `nós` (1ª pessoa do plural).
  - `fixIntensificadoresEColoquialismos()` — gírias e expressões coloquiais adaptadas ao modo escolhido.
  - `fixCraseContextual()` — crase obrigatória (`vou à praia`, `à tarde`, `às vezes`) e remoção de crase proibida (`a partir`, `a ela`, `a prazo`).
  - `fixRegenciaVerbalComum()` — `assistir ao filme`, `obedecer às regras`, `ir ao médico`, `namorar alguém`.
  - `fixConcordanciaVerbalBasica()` — sujeito posposto (`chegaram os pacotes`) e coletivo partitivo (`a maioria dos clientes reclamou`).
  - `fixPronomesRelativosEPosicao()` — `onde`/`aonde`/`em que` (`a hora em que chegamos`) e ênclise em início de frase (`diga-me`).
- **Seletor de Modo (`Formal` vs `Informal (Chat)`)** no popup da extensão (`popup.html` + `popup.js`) sincronizado via `chrome.storage.sync` em tempo real.
- Proteção adicional para trechos entre aspas (`"..."`).

## [1.5.0] - 2026-12-14
### Adicionado
- **Backoff/Cooldown no Service Worker (`background.js`):** pausa temporária automática de `60s` em HTTP `429` e `20s` em HTTP `5xx` da API LanguageTool.
- **Debounce adaptativo (`content.js`):** `300ms` para frases curtas (≤ 4 palavras) e `500ms` para frases mais longas (> 4 palavras).
- **Desfazer rápido (`content.js`):** após aplicar uma frase via `Ctrl`, exibe botão `Desfazer` por 4 segundos para restaurar o texto anterior com 1 clique.
- **Proteção de tokens especiais (`local-dict.js` e `content.js`):** preserva intactos URLs, e-mails, `@menções`, `#hashtags` e siglas totalmente em MAIÚSCULAS (`API`, `PDF`, `CNPJ`, `PIX`), além de ignorar blocos `<code>`/`<pre>` e campos de e-mail.
- **Script de empacotamento automatizado (`build.ps1`):** valida sintaxe JS e gera `correcao-ao-cubo-vX.Y.Z.zip` a partir da versão do `manifest.json`.

### Alterado
- Expressão *pistola* formalizada de forma neutra de gênero (`sem paciência`).
- Proteção de borda para os atalhos de 1 letra (`n`/`s`) fora de campos de busca e após `@`, `#`, `/` ou `.`.

## [1.4.1] - 2026-12-13
- Adicionados atalhos isolados `n` → `não` e `s` → `sim`.
- Início de frase ajustado para letra minúscula e regra `UPPERCASE_SENTENCE_START` desativada no LanguageTool.

## [1.4.0] - 2026-12-13
- Ampliação do dicionário de gírias brasileiras (família *tankar*, *cringe*, *ranço*, *perrengue*, *treta*, *rolê*, *migué*, *bolado*, *foi de base*, *deu ruim*, *pprt*, *slk*, etc.) mapeadas para equivalentes formais de senso comum.

## [1.3.1] - 2026-12-13
- Corrigida duplicação de texto no WhatsApp Web (Lexical) ao acionar `Ctrl`, disparando fallback de `paste` apenas quando `execCommand("insertText")` realmente falhar.

## [1.3.0] - 2026-12-13
- Adicionada formalização automática de expressões coloquiais (ex.: `to com os crias` → `estou com meus colegas.`) e pontuação final automática.

## [1.2.2] - 2026-12-13
- Adicionado corretor fuzzy local por esqueleto de consoantes + Damerau-Levenshtein (`mensgam` → `mensagem`) e regra contextual de tecla vizinha QWERTY (`cou`/`bou` → `vou`).
- Filtro reforçado contra chutes raros do LanguageTool que removem consoantes.

## [1.2.1] - 2026-12-13
- Filtro inteligente nos `matches` do LanguageTool para evitar substituições sem sentido em palavras curtas e eliminar sobreposições.

## [1.2.0] - 2026-12-13
- Adicionada correção de frase completa com notificação flutuante **`Aplicar (Ctrl)`** (toque simples em `Ctrl`, sem conflitar com `Ctrl+C`/`Ctrl+V`).

## [1.1.2] - 2026-12-13
- Adicionado Service Worker (`background.js`) para consultas à API sem restrições de CORS/CSP e sincronização de `selectionchange` para o editor Lexical do WhatsApp Web.

## [1.1.0] - 2026-12-13
- Nova arquitetura híbrida com dicionário local instantâneo (`0ms`) + LanguageTool em `300ms` com cache e cancelamento de requisições.

## [1.0.0] - 2026-12-13
- Primeira versão publicada para revisão na loja Opera Add-ons (`Manifest V3`, ícones do Estoke ao Cubo, `content.js`, `styles.css` e compatibilidade com Trusted Types).
