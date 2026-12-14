// Correção ao Cubo v1.2.0
// Camada 1 (0ms): Correção instantânea palavra a palavra ao digitar espaço/pontuação
// Camada 2 (300ms): Correção de frase completa com notificação flutuante pedindo Ctrl

const API_DEBOUNCE_MS = 300;
const WORD_RE = /([A-Za-zÀ-ÖØ-öø-ÿ]{2,})([\s.,!?;:)\]])$/;
const TRIGGER_KEYS = new Set([" ", ".", ",", "!", "?", ";", ":", ")", "]"]);

let debounceTimer = null;
let isApplyingFix = false;
let requestSeq = 0;
let toast = null;
let pendingSentenceAction = null;
let ctrlTapCandidate = false;

const localDict = window.__CORRECAO_CUBO_DICT__ || {
  lookupWord: () => null,
  fixSentenceLocally: (t) => t
};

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
  pendingSentenceAction = null;
  if (toast) {
    toast.classList.remove("visible");
  }
}

function showSentenceToast(previewText, actionCallback) {
  const el = getToast();
  if (!el) return;

  pendingSentenceAction = actionCallback;
  el.textContent = "";

  const span = document.createElement("span");
  const clipped = previewText.length > 48 ? previewText.slice(0, 48) + "..." : previewText;
  span.textContent = `Frase: "${clipped}"`;
  el.appendChild(span);

  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "Aplicar (Ctrl)";
  btn.onmousedown = (e) => e.preventDefault();
  btn.onclick = () => {
    const fn = pendingSentenceAction;
    hideToast();
    if (fn) fn();
  };
  el.appendChild(btn);

  el.classList.add("visible");

  clearTimeout(el.hideTimer);
  el.hideTimer = setTimeout(() => {
    hideToast();
  }, 6000);
}

function replaceSelectionInRichEditor(root, replacement) {
  const beforeText = root.innerText;
  let ok = false;

  try {
    ok = document.execCommand("insertText", false, replacement);
  } catch (_) {
    ok = false;
  }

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
    } catch (_) {
      return false;
    }
  }
  return true;
}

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

// Camada 1A: Correção instantânea (0ms) palavra a palavra em input / textarea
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

// Camada 1B: Correção instantânea palavra a palavra em contenteditable (WhatsApp Web / Gmail)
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

    document.dispatchEvent(new Event("selectionchange"));

    setTimeout(() => {
      try {
        replaceSelectionInRichEditor(root, fixed);
        setTimeout(() => {
          try {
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
              document.dispatchEvent(new Event("selectionchange"));
            }
          } finally {
            isApplyingFix = false;
          }
        }, 0);
      } catch (_) {
        isApplyingFix = false;
      }
    }, 0);
    return true;
  } catch (_) {
    isApplyingFix = false;
    return false;
  }
}

// Consulta gramatical completa via Service Worker (background.js)
function checkGrammar(text) {
  return new Promise((resolve) => {
    if (!text || text.trim().length < 4) {
      resolve(null);
      return;
    }
    try {
      chrome.runtime.sendMessage({ type: "CHECK_GRAMMAR", text }, (response) => {
        if (chrome.runtime.lastError || !response) {
          resolve(null);
          return;
        }
        resolve(response.matches || null);
      });
    } catch (_) {
      resolve(null);
    }
  });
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

function applyFullSentenceFix(ctx, correctedText) {
  if (ctx.type === "standard") {
    isApplyingFix = true;
    ctx.root.focus();
    ctx.root.value = correctedText;
    const endPos = correctedText.length;
    ctx.root.setSelectionRange(endPos, endPos);
    ctx.root.dispatchEvent(new Event("input", { bubbles: true }));
    isApplyingFix = false;
  } else {
    isApplyingFix = true;
    ctx.root.focus();
    const sel = window.getSelection();
    if (sel) {
      const range = document.createRange();
      range.selectNodeContents(ctx.root);
      sel.removeAllRanges();
      sel.addRange(range);
      document.dispatchEvent(new Event("selectionchange"));
    }
    setTimeout(() => {
      try {
        replaceSelectionInRichEditor(ctx.root, correctedText);
      } finally {
        isApplyingFix = false;
      }
    }, 0);
  }
}

// Camada 2: Correção de frase completa com notificação pedindo Ctrl
function scheduleSentenceCheck(ctx) {
  clearTimeout(debounceTimer);
  const mySeq = ++requestSeq;

  debounceTimer = setTimeout(async () => {
    const originalText = ctx.type === "standard" ? ctx.root.value : ctx.root.innerText;
    if (!originalText || originalText.trim().length < 4) return;

    // 1) Correção local imediata da frase (palavras restantes + capitalização)
    const locallyFixed = localDict.fixSentenceLocally(originalText);
    if (locallyFixed !== originalText) {
      const preview = locallyFixed.replace(/\s+/g, " ").trim();
      showSentenceToast(preview, () => applyFullSentenceFix(ctx, locallyFixed));
    }

    // 2) Refinamento gramatical completo via LanguageTool API (concordância, crase, regência)
    const matches = await checkGrammar(locallyFixed);
    if (mySeq !== requestSeq) return;

    const currentText = ctx.type === "standard" ? ctx.root.value : ctx.root.innerText;
    if (currentText !== originalText) return;

    const finalSentence =
      matches && matches.length > 0 ? applyMatchesToText(locallyFixed, matches) : locallyFixed;

    if (finalSentence === originalText) return;

    const preview = finalSentence.replace(/\s+/g, " ").trim();
    showSentenceToast(preview, () => applyFullSentenceFix(ctx, finalSentence));
  }, API_DEBOUNCE_MS);
}

// Detecta toque simples em Ctrl (sem conflitar com Ctrl+C, Ctrl+V, Ctrl+A, Ctrl+Z)
document.addEventListener("keydown", (event) => {
  if (event.key === "Control") {
    if (!event.repeat && !event.altKey && !event.shiftKey && !event.metaKey) {
      ctrlTapCandidate = true;
    }
    return;
  }

  // Se outra tecla foi pressionada junto com Ctrl (ex: Ctrl+C), cancela o toque simples
  if (ctrlTapCandidate) {
    ctrlTapCandidate = false;
  }

  if (event.key === "Escape" && toast && toast.classList.contains("visible")) {
    hideToast();
  }
}, true);

document.addEventListener("keyup", (event) => {
  if (event.key === "Control") {
    const shouldApply =
      ctrlTapCandidate && pendingSentenceAction && toast && toast.classList.contains("visible");
    ctrlTapCandidate = false;
    if (shouldApply) {
      event.preventDefault();
      event.stopPropagation();
      const fn = pendingSentenceAction;
      hideToast();
      fn();
    }
    return;
  }

  if (isApplyingFix) return;
  if (!TRIGGER_KEYS.has(event.key)) return;

  const ctx = getEditableContext(event.target);
  if (!ctx || ctx.type !== "rich") return;

  tryInstantFixRich(ctx.root);
}, true);

document.addEventListener("input", (event) => {
  if (isApplyingFix) return;

  const ctx = getEditableContext(event.target);
  if (!ctx) return;

  requestSeq++;

  if (ctx.type === "standard") {
    tryInstantFixStandard(ctx.root);
  } else {
    tryInstantFixRich(ctx.root);
  }

  scheduleSentenceCheck(ctx);
}, true);
