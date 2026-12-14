# 🧊 Correção ao Cubo

Extensão **Manifest V3** para **Opera** (e navegadores baseados em Chromium) que realiza correção ortográfica e gramatical ativa em **Português do Brasil (`pt-BR`)** enquanto você digita em praticamente qualquer site.

![Correção ao Cubo - Preview](screenshot-1.png)

---

## ✨ Funcionalidades

- **Dois modos selecionáveis no popup (Formal vs Informal/Chat):** clique no ícone do cubo azul para alternar em tempo real entre **Modo Formal** (crase, regência, concordância, ênclise e formalização de gírias) e **Modo Informal** (ortografia, acentos, 4 porquês, `a gente` e pontuação sem engessar gírias leves).
- **Pipeline modular de regras contextuais:** 10 funções puras cobrindo crase, os 4 porquês, regência verbal, concordância verbal, `onde`/`aonde`/`em que`, reduções da fala, `a gente`/`nós`, pontuação de chat e **nomes próprios inequívocos** (`bruna` → `Bruna`, `joao` → `João`, sem afetar homônimos como `rosa` ou `leite`).
- **Correção gramatical profunda (`300ms`):** consulta a API do LanguageTool em segundo plano com `AbortController` (cancela requisições antigas imediatamente), cache em memória e timeout curto.
- **Correção de frase completa com atalho `Ctrl` e `Desfazer`:** usa debounce adaptativo (`300ms` para frases curtas, `500ms` para frases longas), exibe **`Aplicar (Ctrl)`** (toque simples em `Ctrl`, sem conflitar com `Ctrl+C`/`Ctrl+V`) e oferece botão **`Desfazer`** logo após a aplicação.
- **Proteção inteligente de tokens:** preserva URLs, e-mails, `@menções`, `#hashtags`, siglas em MAIÚSCULAS (`API`, `PDF`, `CNPJ`, `PIX`) e blocos de código (`<code>`/`<pre>`).
- **Resiliência na API:** o Service Worker aplica *cooldown* automático em respostas HTTP `429` (`60s`) e `5xx` (`20s`).
- **Compatível com Trusted Types:** manipulação segura do DOM usando `textContent` em vez de `innerHTML`, funcionando normalmente em sites com políticas rígidas como YouTube e Gmail.

---

## 🏗️ Arquitetura e Estrutura do Projeto

```text
corretor-opera/
├── manifest.json                 # Configuração Manifest V3, permissões e ícones
├── background.js                 # Service Worker MV3 para chamadas à API sem bloqueio de CORS/CSP
├── local-dict.js                 # Dicionário local instantâneo (0ms) de palavras e frases PT-BR
├── content.js                    # Motor híbrido (0ms local + frase completa com atalho Ctrl)
├── styles.css                    # Estilização do aviso flutuante (#corretor-pt-toast)
├── screenshot-1.png              # Imagem de demonstração da extensão
└── icons/
    ├── icon16.png                # Ícone 16x16
    ├── icon48.png                # Ícone 48x48
    ├── icon64.png                # Ícone 64x64 (padrão Opera Add-ons)
    └── icon128.png               # Ícone 128x128
```

### Como funciona o fluxo técnico (Arquitetura Híbrida v1.1.0)

1. **Camada 1 — Instantânea (`0ms`):** sempre que você digita espaço ou pontuação em `input`, `textarea` ou `contenteditable` (WhatsApp Web / Gmail), o `local-dict.js` verifica a palavra recém-digitada em `O(1)` e corrige na hora, preservando maiúsculas/minúsculas e o cursor.
2. **Camada 2 — Gramática avançada (`300ms`):** após **300 ms** de pausa, o `content.js` consulta a API do LanguageTool (`pt-BR`) com cache local (`Map`) e `AbortController` (cancelando requisições anteriores se você continuar digitando).
3. Em campos padrão, a correção é aplicada automaticamente; em editores ricos, o toast flutuante permite aplicar com **`Tab`** ou 1 clique em **Aplicar**.

---

## 🚀 Como Instalar Localmente (Opera / Chrome / Edge)

1. Baixe ou clone este repositório.
2. No **Opera**, pressione **`Ctrl + Shift + E`** (ou acesse `opera://extensions`).
   - No Chrome/Edge, acesse `chrome://extensions` ou `edge://extensions`.
3. Ative o **Modo do desenvolvedor** (*Developer mode*) no canto superior direito.
4. Clique em **Carregar sem compactação** (*Load unpacked*) e selecione a pasta do projeto.
5. Recarregue as abas abertas e teste digitando uma frase com erros (ex.: `"eu vo faze isso amanha"`).

---

## 📦 Publicação na Opera Add-ons

- **Nome:** Correção ao Cubo
- **Versão:** `1.7.0`
- **ID do Pacote:** `lmjogdfoceilkhgdkeiijocdkgdblfmn`
- **Slug:** `correcao-ao-cubo`
- **Categoria:** Productivity
- **Status:** Enviado para revisão dos moderadores da loja Opera Add-ons.

---

## 🔒 Privacidade

- **Camada local (`0ms`):** todo o dicionário ortográfico, busca fuzzy e formalização de gírias roda **100% localmente no navegador**, sem qualquer envio externo.
- **Camada de frase completa (`LanguageTool`):** quando o usuário pausa a digitação, o texto digitado no campo ativo é enviado via HTTPS pelo Service Worker exclusivamente para a API pública do **LanguageTool** (`https://api.languagetool.org/v2/check`) para análise ortográfica e gramatical em `pt-BR`.
- Nenhum dado pessoal, histórico de navegação ou texto digitado é coletado, armazenado ou compartilhado em servidores próprios.

---

## 🏗️ Build / Empacotamento

Para validar os scripts e gerar o `.zip` limpo da versão atual do `manifest.json`:

```powershell
.\build.ps1 -CleanOld
```

---

## 🛠️ Tecnologias Utilizadas

- **JavaScript (Vanilla)** — Content Script & manipulação segura de DOM
- **CSS3** — Toast flutuante responsivo com `z-index` máximo
- **Manifest V3** — Padrão moderno de extensões Chromium / Opera
- **LanguageTool Public API v2** — Motor de análise gramatical e ortográfica (`pt-BR`)
