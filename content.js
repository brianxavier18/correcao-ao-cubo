// Correção ao Cubo v1.1.1 - Arquitetura híbrida com suporte completo a WhatsApp Web (Lexical) e Gmail
// Camada 1: Correção local instantânea (0ms) ao digitar espaço/pontuação
// Camada 2: LanguageTool API com debounce rápido (300ms), AbortController, cache e atalho Tab

const API_DEBOUNCE_MS = 300;
const API_TIMEOUT_MS = 2500;
const MAX_CACHE_ENTRIES = 100;
const WORD_RE = /([A-Za-zÀ-ÖØ-öø-ÿ]{2,})([\s.,!?;:)\]])$/;
const TRIGGER_KEYS = new Set([" ", ".", ",", "!", "?", ";", ":", ")", "]"]);

let debounceTimer = null;
let isApplyingFix = false;
let activeController = null;
let toast = null;
let pendingRichAction = null;

const apiCache = new Map();
const localDict = window.__CORRECAO_CUBO_DICT__ || { lookupWord: () => null };

function getEditableContext(rawTarget) {
  if (!rawTarget || rawTarget.nodeType !== Node.ELEMENT_NODE) return null;

  const isStandardInput =
    rawTarget.tagName === "TEXTAREA" ||
    (rawTarget.tagName === "INPUT" && ["text", "search", "email"].includes(rawTarget.type));

  if (isStandardInput) {
    return { type: "standard", root: rawTarget };
  }

  if (rawTarget.isContentEditable) {
    const richRoot = rawTarget.closest('[contenteditable="true"]') || rawTarget;
    return { type: "rich", root: richRoot };
  }

  return null;
}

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
    btn.onmousedown = (e) => e.preventDefault();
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

// Substitui a seleção atual em editores ricos (compatível com Lexical/WhatsApp Web e Gmail)
function replaceSelectionInRichEditor(root, replacement) {
  const beforeText = root.innerText;
  let ok = false;

  try {
    ok = document.execCommand("insertText", false, replacement);
  } catch (_) {
    ok = false;
  }

  // Fallback para Lexical (WhatsApp Web) quando execCommand é ignorado
  if (!ok || root.innerText === beforeText) {
    try {
      const dt = new DataTransfer();
      dt.setData("text/plain", replacement);
      const pasteEvent = new ClipboardEvent("paste", {
        clipboardData: dt,
        bubbles: true,
        cancelable: true
      });
      root.dispatchEvent(pasteEvent);
      return root.innerText !== beforeText;
    } catch (_) {
      return false;
    }
  }
  return true;
}

// Localiza o TextNode exato onde está o cursor (mesmo quando Lexical aponta para <p> ou <span>)
function getTextNodeAtCaret(sel, root) {
  let node = sel.anchorNode;
  let offset = sel.anchorOffset;
  if (!node || !root.contains(node)) return null;

  if (node.nodeType === Node.TEXT_NODE) {
    return { node, offset };
  }

  if (node.nodeType === Node.ELEMENT_NODE && offset > 0) {
    let child = node.childNodes[offset - 1];
    while (child && child.nodeType !== Node.TEXT_NODE) {
      child = child.lastChild;
    }
    if (child && child.nodeType === Node.TEXT_NODE) {
      return { node: child, offset: child.nodeValue.length };
    }
  }
  return null;
}

// Camada 1A: Correção instantânea (0ms) em input / textarea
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
function tryInstantFixRich(root) {
  const sel = window.getSelection();
  if (!sel || !sel.isCollapsed || sel.rangeCount === 0) return false;

  const caret = getTextNodeAtCaret(sel, root);
  if (!caret || caret.offset < 3) return false;

  const { node, offset } = caret;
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

    const replaced = replaceSelectionInRichEditor(root, fixed);

    if (replaced) {
      // Reposiciona o cursor logo após o espaço/delimitador para continuar digitando sem interrupção
      const afterSel = window.getSelection();
      const afterCaret = afterSel ? getTextNodeAtCaret(afterSel, root) : null;
      if (afterCaret) {
        const nextOffset = Math.min(
          afterCaret.node.nodeValue.length,
          afterCaret.offset + delim.length
        );
        const endRange = document.createRange();
        endRange.setStart(afterCaret.node, nextOffset);
        endRange.collapse(true);
        afterSel.removeAllRanges();
        afterSel.addRange(endRange);
      }
    }
    isApplyingFix = false;
    return replaced;
  } catch (_) {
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
  } catch (_) {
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

function scheduleDeepCheck(ctx) {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(async () => {
    const originalText = ctx.type === "standard" ? ctx.root.value : ctx.root.innerText;
    if (!originalText || originalText.trim().length < 4) return;

    const matches = await checkGrammar(originalText);
    if (!matches || matches.length === 0) return;

    const currentText = ctx.type === "standard" ? ctx.root.value : ctx.root.innerText;
    if (currentText !== originalText) return;

    const correctedText = applyMatchesToText(originalText, matches);
    if (correctedText === originalText) return;

    if (ctx.type === "standard") {
      const cursorPos = ctx.root.selectionStart;
      const diff = correctedText.length - originalText.length;

      isApplyingFix = true;
      ctx.root.value = correctedText;
      if (typeof cursorPos === "number") {
        const nextPos = Math.max(0, cursorPos + diff);
        ctx.root.setSelectionRange(nextPos, nextPos);
      }
      ctx.root.dispatchEvent(new Event("input", { bubbles: true }));
      isApplyingFix = false;

      showToast(`Corrigido (${matches.length} ajuste${matches.length > 1 ? "s" : ""})`);
    } else {
      const preview = correctedText.replace(/\s+/g, " ").trim();
      showToast(
        `Sugestão: "${preview.slice(0, 42)}${preview.length > 42 ? "..." : ""}"`,
        () => {
          isApplyingFix = true;
          ctx.root.focus();
          const sel = window.getSelection();
          if (sel) {
            const range = document.createRange();
            range.selectNodeContents(ctx.root);
            sel.removeAllRanges();
            sel.addRange(range);
          }
          replaceSelectionInRichEditor(ctx.root, correctedText);
          isApplyingFix = false;
        }
      );
    }
  }, API_DEBOUNCE_MS);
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

// Listener principal de input (não depende de event.data, que vem null no Lexical/WhatsApp Web)
document.addEventListener("input", (event) => {
  if (isApplyingFix) return;

  const ctx = getEditableContext(event.target);
  if (!ctx) return;

  if (activeController) {
    activeController.abort();
    activeController = null;
  }

  // Camada 1: checa diretamente o texto antes do cursor (funciona mesmo quando event.data é null)
  if (ctx.type === "standard") {
    tryInstantFixStandard(ctx.root);
  } else {
    tryInstantFixRich(ctx.root);
  }

  // Camada 2: análise gramatical profunda (300ms)
  scheduleDeepCheck(ctx);
}, true);

// Backup via keyup para editores como Lexical/WhatsApp Web que atualizam o DOM após o input
document.addEventListener("keyup", (event) => {
  if (isApplyingFix) return;
  if (!TRIGGER_KEYS.has(event.key)) return;

  const ctx = getEditableContext(event.target);
  if (!ctx || ctx.type !== "rich") return;

  tryInstantFixRich(ctx.root);
}, true);
