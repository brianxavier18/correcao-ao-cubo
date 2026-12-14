# 🧊 Correção ao Cubo

Extensão **Manifest V3** para **Opera** (e navegadores baseados em Chromium) que realiza correção ortográfica e gramatical ativa em **Português do Brasil (`pt-BR`)** enquanto você digita em praticamente qualquer site.

![Correção ao Cubo - Preview](screenshot-1.png)

---

## ✨ Funcionalidades

- **Monitoramento global em tempo real:** funciona em campos de texto padrão (`input`, `textarea`) e editores ricos (`contenteditable`), como Google, YouTube, Gmail e WhatsApp Web.
- **Correção automática em campos padrão:** corrige o texto automaticamente preservando a posição do cursor e exibindo uma notificação discreta no canto inferior direito.
- **Sugestão em 1 clique para editores ricos:** no WhatsApp Web e Gmail, exibe uma pílula flutuante com botão **Aplicar**, evitando conflitos com o estado interno do editor.
- **Debounce inteligente (1 segundo):** aguarda 1 segundo após você parar de digitar antes de consultar a API, mantendo a navegação leve e evitando requisições excessivas.
- **Compatível com Trusted Types:** manipulação segura do DOM usando `textContent` em vez de `innerHTML`, funcionando normalmente em sites com políticas rígidas como YouTube e Gmail.
- **Sem necessidade de chave de API:** utiliza a API pública do [LanguageTool](https://languagetool.org/) para análise gramatical e ortográfica em `pt-BR`.

---

## 🏗️ Arquitetura e Estrutura do Projeto

```text
corretor-opera/
├── manifest.json                 # Configuração Manifest V3, permissões e ícones
├── content.js                    # Monitoramento de digitação, debounce, chamada à API e UI do toast
├── styles.css                    # Estilização do aviso flutuante (#corretor-pt-toast)
├── screenshot-1.png              # Imagem de demonstração da extensão
└── icons/
    ├── icon16.png                # Ícone 16x16
    ├── icon48.png                # Ícone 48x48
    ├── icon64.png                # Ícone 64x64 (padrão Opera Add-ons)
    └── icon128.png               # Ícone 128x128
```

### Como funciona o fluxo técnico

1. O `content.js` escuta eventos de `input` na fase de captura em campos editáveis da página (`TEXTAREA`, `INPUT[type=text|search|email]` e elementos `contentEditable`).
2. Após **1000 ms** sem novas teclas (*debounce*), o texto é enviado via `POST` para `https://api.languagetool.org/v2/check` com `language=pt-BR`.
3. As sugestões retornadas (`matches`) são aplicadas **de trás para frente** (`offset` decrescente) para não desalinhar os índices das correções anteriores.
4. Em campos padrão, o valor é atualizado diretamente recalculando o cursor (`selectionStart`); em editores ricos, a sugestão aparece no toast flutuante para aplicação com 1 clique.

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
- **Versão:** `1.0.0`
- **ID do Pacote:** `lmjogdfoceilkhgdkeiijocdkgdblfmn`
- **Slug:** `correcao-ao-cubo`
- **Categoria:** Productivity
- **Status:** Enviado para revisão dos moderadores da loja Opera Add-ons.

---

## 🔒 Privacidade

A extensão **Correção ao Cubo** envia o texto digitado em campos editáveis exclusivamente via HTTPS para a API pública do **LanguageTool** (`https://api.languagetool.org/v2/check`) com a finalidade única de verificação ortográfica e gramatical em `pt-BR`.

Nenhum dado pessoal, histórico de navegação ou texto digitado é coletado, armazenado ou compartilhado em servidores próprios.

---

## 🛠️ Tecnologias Utilizadas

- **JavaScript (Vanilla)** — Content Script & manipulação segura de DOM
- **CSS3** — Toast flutuante responsivo com `z-index` máximo
- **Manifest V3** — Padrão moderno de extensões Chromium / Opera
- **LanguageTool Public API v2** — Motor de análise gramatical e ortográfica (`pt-BR`)
