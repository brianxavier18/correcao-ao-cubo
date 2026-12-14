// Correção ao Cubo v1.1.0 - Arquitetura híbrida de baixa latência
// Camada 1: Correção local instantânea (0ms) ao apertar espaço/pontuação
// Camada 2: LanguageTool API com debounce rápido (300ms), AbortController, cache e atalho Tab

const API_DEBOUNCE_MS = 300;
const API_TIMEOUT_MS = 2500;
const MAX_CACHE_ENTRIES = 100;
const DELIMITER_RE = /[\s.,!?;:)\]]/;
const WORD_RE = /([A-Za-zÀ-ÖØ-öø-ÿ]{2,})([\s.,!?;:)\]])$/;

let debounceTimer = null;
let isApplyingFix = false;
let activeController = null;
let toast = null;
let pendingRichAction = null;

const apiCache = new Map();
const localDict = window.__CORRECAO_CUBO_DICT__ || { lookupWord: () => null };

function getToast() {
  if (toast && toast.isConnected) return toast;
  if (!document.body) return null;

  toast = document.createElement("div");
  toast.id = "corretor-pt-toast";
  document.body.appendChild(toast);
  return toast;
}

function hideToast() {
  pendingRichAction = null;
  if (toast) {
    toast.classList.remove("visible");
  }
}

function showToast(message, actionCallback = null) {
  const el = getToast();
  if (!el) return;

  pendingRichAction = actionCallback;
  el.textContent = "";

  const span = document.createElement("span");
  span.textContent = message;
  el.appendChild(span);

  if (actionCallback) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.textContent = "Aplicar (Tab)";
    btn.onmousedown = (e) => e.preventDefault(); // mantém foco no campo
    btn.onclick = () => {
      const fn = pendingRichAction;
      hideToast();
      if (fn) fn();
    };
    el.appendChild(btn);
  }
  el.classList.add("visible");

  clearTimeout(el.hideTimer);
  el.hideTimer = setTimeout(() => {
    hideToast();
  }, actionCallback ? 5000 : 1800);
}

// Atalho Tab para aplicar sugestão em editores ricos sem usar o mouse
document.addEventListener("keydown", (event) => {
  if (event.key === "Tab" && pendingRichAction && toast && toast.classList.contains("visible")) {
    event.preventDefault();
    event.stopPropagation();
    const fn = pendingRichAction;
    hideToast();
    fn();
  } else if (event.key === "Escape" && toast && toast.classList.contains("visible")) {
    hideToast();
  }
}, true);

// Camada 1A: Correção instantânea (0ms) em input / textarea ao digitar espaço ou pontuação
function tryInstantFixStandard(target) {
  const pos = target.selectionStart;
  if (typeof pos !== "number" || pos !== target.selectionEnd || pos < 3) return false;

  const before = target.value.slice(0, pos);
  const match = before.match(WORD_RE);
  if (!match) return false;

  const word = match[1];
  const delim = match[2];
  const fixed = localDict.lookupWord(word);
  if (!fixed) return false;

  const wordStart = pos - word.length - delim.length;
  const wordEnd = pos - delim.length;
  const nextValue = target.value.slice(0, wordStart) + fixed + target.value.slice(wordEnd);
  const nextPos = pos + (fixed.length - word.length);

  isApplyingFix = true;
  target.value = nextValue;
  target.setSelectionRange(nextPos, nextPos);
  target.dispatchEvent(new Event("input", { bubbles: true }));
  isApplyingFix = false;
  return true;
}

// Camada 1B: Correção instantânea (0ms) em contenteditable (WhatsApp Web / Gmail)
function tryInstantFixRich(target) {
  const sel = window.getSelection();
  if (!sel || !sel.isCollapsed || sel.rangeCount === 0) return false;

  const node = sel.anchorNode;
  const offset = sel.anchorOffset;
  if (!node || node.nodeType !== Node.TEXT_NODE || offset < 3) return false;
  if (!target.contains(node)) return false;

  const before = node.nodeValue.slice(0, offset);
  const match = before.match(WORD_RE);
  if (!match) return false;

  const word = match[1];
  const delim = match[2];
  const fixed = localDict.lookupWord(word);
  if (!fixed) return false;

  const wordStart = offset - word.length - delim.length;
  const wordEnd = offset - delim.length;

  try {
    isApplyingFix = true;
    const range = document.createRange();
    range.setStart(node, wordStart);
    range.setEnd(node, wordEnd);
    sel.removeAllRanges();
    sel.addRange(range);

    // Usa insertText nativo para manter compatibilidade com Lexical (WhatsApp) e Gmail
    const ok = document.execCommand("insertText", false, fixed);

    if (ok) {
      // Reposiciona o cursor logo após o espaço/delimitador
      const afterSel = window.getSelection();
      if (afterSel && afterSel.anchorNode && afterSel.anchorNode.nodeType === Node.TEXT_NODE) {
        const nextOffset = Math.min(
          afterSel.anchorNode.nodeValue.length,
          afterSel.anchorOffset + delim.length
        );
        const endRange = document.createRange();
        endRange.setStart(afterSel.anchorNode, nextOffset);
        endRange.collapse(true);
        afterSel.removeAllRanges();
        afterSel.addRange(endRange);
      }
    }
    isApplyingFix = false;
    return ok;
  } catch (err) {
    isApplyingFix = false;
    return false;
  }
}

// Camada 2: LanguageTool API com AbortController, timeout curto e cache
async function checkGrammar(text) {
  const trimmed = text ? text.trim() : "";
  if (trimmed.length < 4) return null;

  if (apiCache.has(trimmed)) {
    return apiCache.get(trimmed);
  }

  if (activeController) {
    activeController.abort();
  }
  const controller = new AbortController();
  activeController = controller;

  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  const params = new URLSearchParams();
  params.append("text", text);
  params.append("language", "pt-BR");
  params.append("disabledRules", "WHITESPACE_RULE,UPPERCASE_SENTENCE_START");

  try {
    const res = await fetch("https://api.languagetool.org/v2/check", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: params.toString(),
      signal: controller.signal
    });
    clearTimeout(timeoutId);
    if (!res.ok) return null;

    const data = await res.json();
    const matches = data.matches || [];

    if (apiCache.size >= MAX_CACHE_ENTRIES) {
      const firstKey = apiCache.keys().next().value;
      apiCache.delete(firstKey);
    }
    apiCache.set(trimmed, matches);
    return matches;
  } catch (err) {
    clearTimeout(timeoutId);
    return null;
  } finally {
    if (activeController === controller) {
      activeController = null;
    }
  }
}

function applyMatchesToText(text, matches) {
  let corrected = text;
  const validMatches = matches
    .filter((m) => m.replacements && m.replacements.length > 0)
    .sort((a, b) => b.offset - a.offset);

  for (const match of validMatches) {
    const replacement = match.replacements[0].value;
    corrected =
      corrected.slice(0, match.offset) +
      replacement +
      corrected.slice(match.offset + match.length);
  }
  return corrected;
}

document.addEventListener("input", (event) => {
  if (isApplyingFix) return;

  const target = event.target;
  const isStandardInput =
    target.tagName === "TEXTAREA" ||
    (target.tagName === "INPUT" && ["text", "search", "email"].includes(target.type));
  const isRichEditor = Boolean(target.isContentEditable);

  if (!isStandardInput && !isRichEditor) return;

  // Cancela checagem anterior imediatamente quando o usuário volta a digitar
  if (activeController) {
    activeController.abort();
    activeController = null;
  }

  // Camada 1: correção instantânea (0ms) se o último caractere foi espaço/pontuação
  const inserted = event.data;
  if (inserted && DELIMITER_RE.test(inserted)) {
    if (isStandardInput) {
      tryInstantFixStandard(target);
    } else if (isRichEditor) {
      tryInstantFixRich(target);
    }
  }

  // Camada 2: análise gramatical profunda com debounce reduzido (300ms)
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(async () => {
    const originalText = isStandardInput ? target.value : target.innerText;
    if (!originalText || originalText.trim().length < 4) return;

    const matches = await checkGrammar(originalText);
    if (!matches || matches.length === 0) return;

    // Garante que o usuário não continuou digitando enquanto a API respondia
    const currentText = isStandardInput ? target.value : target.innerText;
    if (currentText !== originalText) return;

    const correctedText = applyMatchesToText(originalText, matches);
    if (correctedText === originalText) return;

    if (isStandardInput) {
      const cursorPos = target.selectionStart;
      const diff = correctedText.length - originalText.length;

      isApplyingFix = true;
      target.value = correctedText;
      if (typeof cursorPos === "number") {
        const nextPos = Math.max(0, cursorPos + diff);
        target.setSelectionRange(nextPos, nextPos);
      }
      target.dispatchEvent(new Event("input", { bubbles: true }));
      isApplyingFix = false;

      showToast(`Corrigido (${matches.length} ajuste${matches.length > 1 ? "s" : ""})`);
    } else if (isRichEditor) {
      const preview = correctedText.replace(/\s+/g, " ").trim();
      showToast(
        `Sugestão: "${preview.slice(0, 42)}${preview.length > 42 ? "..." : ""}"`,
        () => {
          isApplyingFix = true;
          target.focus();
          document.execCommand("selectAll", false, null);
          document.execCommand("insertText", false, correctedText);
          isApplyingFix = false;
        }
      );
    }
  }, API_DEBOUNCE_MS);
}, true);
