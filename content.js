// Correção ao Cubo v1.5.0
// Camada 1 (0ms): Correção instantânea palavra a palavra ao digitar espaço/pontuação
// Camada 2 (300ms–500ms adaptativo): Correção de frase completa com notificação Ctrl + Desfazer

const API_DEBOUNCE_SHORT_MS = 300;
const API_DEBOUNCE_LONG_MS = 500;
const WORD_RE = /(?:^|[\s.,!?;:()\[\]"'])([A-Za-zÀ-ÖØ-öø-ÿ]+)([\s.,!?;:)\]])$/;
const PROTECTED_PREFIX_RE = /[@#\/.]$/;
const TRIGGER_KEYS = new Set([" ", ".", ",", "!", "?", ";", ":", ")", "]"]);

let debounceTimer = null;
let isApplyingFix = false;
let requestSeq = 0;
let toast = null;
let pendingSentenceAction = null;
let ctrlTapCandidate = false;
let currentMode = "formal";

try {
  if (chrome && chrome.storage && chrome.storage.sync) {
    chrome.storage.sync.get({ mode: "formal" }, (data) => {
      currentMode = data && data.mode === "informal" ? "informal" : "formal";
    });
    chrome.storage.onChanged.addListener((changes, area) => {
      if (area === "sync" && changes.mode) {
        currentMode = changes.mode.newValue === "informal" ? "informal" : "formal";
      }
    });
  }
} catch (_) {}

const localDict = window.__CORRECAO_CUBO_DICT__ || {
  lookupWord: () => null,
  fixSentenceLocally: (t) => t
};

function getEditableContext(rawTarget) {
  if (!rawTarget || rawTarget.nodeType !== Node.ELEMENT_NODE) return null;

  // Ignora blocos de código
  if (rawTarget.closest && rawTarget.closest("code, pre")) return null;

  const isStandardInput =
    rawTarget.tagName === "TEXTAREA" ||
    (rawTarget.tagName === "INPUT" && ["text", "search"].includes(rawTarget.type));

  if (isStandardInput) {
    return {
      type: "standard",
      root: rawTarget,
      allowSingleLetter: rawTarget.type !== "search"
    };
  }

  if (rawTarget.isContentEditable) {
    const richRoot = rawTarget.closest('[contenteditable="true"]') || rawTarget;
    return { type: "rich", root: richRoot, allowSingleLetter: true };
  }

  return null;
}

function isCalcFormulaContext(text) {
  if (document.documentElement && document.documentElement.dataset.aoCuboCalcActive === "1") {
    return true;
  }
  if (!text) return false;
  return /^\s*=/.test(text) || /(?:^|[\s(\["'])=[^=\r\n]+$/.test(text);
}

function getToast() {
  if (toast && toast.isConnected) return toast;
  if (!document.body) return null;

  toast = document.createElement("div");
  toast.id = "corretor-pt-toast";
  document.body.appendChild(toast);
  return toast;
}

function updateToastOffset(el) {
  const stack = document.getElementById("ao-cubo-toast-stack");
  const hasVisibleStack =
    stack && Array.from(stack.children).some((c) => c.style && c.style.display !== "none");
  if (hasVisibleStack) {
    const rect = stack.getBoundingClientRect();
    el.style.bottom = `${Math.max(72, Math.ceil(rect.height) + 28)}px`;
  } else {
    el.style.bottom = "";
  }
}

function hideToast() {
  pendingSentenceAction = null;
  if (toast) {
    toast.classList.remove("visible");
  }
}

function showUndoToast(undoCallback) {
  const el = getToast();
  if (!el) return;

  pendingSentenceAction = null;
  el.textContent = "";

  const span = document.createElement("span");
  span.textContent = "Frase aplicada";
  el.appendChild(span);

  const btn = document.createElement("button");
  btn.type = "button";
  btn.textContent = "Desfazer";
  btn.onmousedown = (e) => e.preventDefault();
  btn.onclick = () => {
    hideToast();
    undoCallback();
  };
  el.appendChild(btn);

  el.classList.add("visible");
  updateToastOffset(el);

  clearTimeout(el.hideTimer);
  el.hideTimer = setTimeout(() => {
    hideToast();
  }, 4000);
}

function showSentenceToast(previewText, actionCallback) {
  const el = getToast();
  if (!el) return;

  pendingSentenceAction = actionCallback;
  el.textContent = "";

  const span = document.createElement("span");
  const isPrivacyActive =
    document.documentElement && document.documentElement.dataset.aoCuboBlurActive === "1";
  if (isPrivacyActive) {
    span.textContent = "Sugestão pronta (modo privacidade)";
  } else {
    const clipped = previewText.length > 48 ? previewText.slice(0, 48) + "..." : previewText;
    span.textContent = `Frase: "${clipped}"`;
  }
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
  updateToastOffset(el);

  clearTimeout(el.hideTimer);
  el.hideTimer = setTimeout(() => {
    hideToast();
  }, 6000);
}

function replaceSelectionInRichEditor(root, replacement) {
  let ok = false;

  try {
    ok = document.execCommand("insertText", false, replacement);
  } catch (_) {
    ok = false;
  }

  // Só usa fallback de paste se execCommand realmente falhou (retornou false ou erro),
  // pois editores como Lexical atualizam o DOM de forma assíncrona após insertText.
  if (!ok) {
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
function tryInstantFixStandard(target, allowSingleLetter = true) {
  const pos = target.selectionStart;
  if (typeof pos !== "number" || pos !== target.selectionEnd || pos < 2) return false;

  const before = target.value.slice(0, pos);
  const match = before.match(WORD_RE);
  if (!match) return false;

  const word = match[1];
  const delim = match[2];
  if (!allowSingleLetter && word.length === 1) return false;

  const wordStart = pos - word.length - delim.length;
  if (wordStart > 0 && PROTECTED_PREFIX_RE.test(target.value[wordStart - 1])) return false;

  const fixed = localDict.lookupWord(word, currentMode);
  if (!fixed) return false;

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
  if (!caret || caret.offset < 2) return false;

  const { node, offset } = caret;
  const before = node.nodeValue.slice(0, offset);
  const match = before.match(WORD_RE);
  if (!match) return false;

  const word = match[1];
  const delim = match[2];
  const wordStart = offset - word.length - delim.length;
  if (wordStart > 0 && PROTECTED_PREFIX_RE.test(node.nodeValue[wordStart - 1])) return false;

  const fixed = localDict.lookupWord(word, currentMode);
  if (!fixed) return false;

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

// Consulta gramatical completa via Service Worker (background.js) com chave ciente do modo
function checkGrammar(text, mode) {
  return new Promise((resolve) => {
    if (!text || text.trim().length < 4) {
      resolve(null);
      return;
    }
    try {
      chrome.runtime.sendMessage({ type: "CHECK_GRAMMAR", text, mode }, (response) => {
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

function stripAccents(str) {
  return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function editDistance(a, b) {
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
    }
  }
  return dp[m][n];
}

function isSensibleMatch(originalSegment, replacement, match) {
  if (!replacement || replacement === originalSegment) return false;

  // Correção pura de acento, cedilha ou maiúscula/minúscula é sempre segura
  const origNorm = stripAccents(originalSegment.trim());
  const repNorm = stripAccents(replacement.trim());
  if (origNorm === repNorm) return true;

  const ruleId = (match.rule && match.rule.id) || "";
  const categoryId = (match.rule && match.rule.category && match.rule.category.id) || "";
  const isTypoRule =
    categoryId === "TYPOS" ||
    ruleId.includes("MORFOLOGIK") ||
    ruleId.includes("HUNSPELL") ||
    ruleId.includes("SPELLER");

  if (isTypoRule) {
    // Evita chutes absurdos em palavras curtas (ex: "cou" -> "com", "to" -> "do")
    if (origNorm.length <= 3) return false;
    // Evita trocar a primeira letra em palavras curtas (<= 4 letras) virando outra palavra
    if (origNorm.length <= 4 && origNorm[0] !== repNorm[0]) return false;
    // Se o Hunspell chutou uma palavra perdendo/trocando consoante numa palavra >= 5 letras
    // (ex: "mensgam" -> "mengam"), exige esqueleto de consoantes igual ou distância 1 sem perder consoante
    const origCons = origNorm.replace(/[aeiou]/g, "");
    const repCons = repNorm.replace(/[aeiou]/g, "");
    if (origCons !== repCons && editDistance(origNorm, repNorm) > 1) return false;
    if (origCons.length >= 4 && repCons.length < origCons.length) return false;
    // Exige similaridade mínima real
    const maxDist = origNorm.length <= 5 ? 1 : 2;
    if (editDistance(origNorm, repNorm) > maxDist) return false;
  }

  return true;
}

function applyMatchesToText(text, matches) {
  let corrected = text;
  // Ordena por offset crescente primeiro para eliminar sobreposições com segurança
  const sortedAsc = matches
    .filter((m) => m.replacements && m.replacements.length > 0 && m.length > 0)
    .sort((a, b) => a.offset - b.offset);

  const nonOverlapping = [];
  let lastEnd = -1;
  for (const match of sortedAsc) {
    if (match.offset < lastEnd) continue;
    const origSeg = text.slice(match.offset, match.offset + match.length);
    const chosen = match.replacements.find((r) => isSensibleMatch(origSeg, r.value, match));
    if (!chosen) continue;

    nonOverlapping.push({ offset: match.offset, length: match.length, value: chosen.value });
    lastEnd = match.offset + match.length;
  }

  // Aplica de trás para frente para preservar índices
  for (let i = nonOverlapping.length - 1; i >= 0; i--) {
    const item = nonOverlapping[i];
    corrected =
      corrected.slice(0, item.offset) +
      item.value +
      corrected.slice(item.offset + item.length);
  }
  return corrected;
}

function applyFullSentenceFix(ctx, correctedText, previousText = null) {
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

  if (previousText !== null && previousText !== correctedText) {
    showUndoToast(() => applyFullSentenceFix(ctx, previousText, null));
  }
}

// Camada 2: Correção de frase completa com debounce adaptativo e notificação pedindo Ctrl
function scheduleSentenceCheck(ctx) {
  clearTimeout(debounceTimer);
  const liveText = ctx.type === "standard" ? ctx.root.value : ctx.root.innerText;
  if (isCalcFormulaContext(liveText)) {
    hideToast();
    return;
  }

  const mySeq = ++requestSeq;
  const wordCount = liveText ? liveText.trim().split(/\s+/).filter(Boolean).length : 0;
  const delay = wordCount > 4 ? API_DEBOUNCE_LONG_MS : API_DEBOUNCE_SHORT_MS;

  debounceTimer = setTimeout(async () => {
    const originalText = ctx.type === "standard" ? ctx.root.value : ctx.root.innerText;
    if (!originalText || originalText.trim().length < 4) return;
    if (isCalcFormulaContext(originalText)) return;

    const activeMode = currentMode;
    // 1) Correção local imediata da frase (pipeline modular respeitando o modo formal/informal)
    const locallyFixed = localDict.fixSentenceLocally(originalText, activeMode);
    if (locallyFixed !== originalText) {
      const preview = locallyFixed.replace(/\s+/g, " ").trim();
      showSentenceToast(preview, () => applyFullSentenceFix(ctx, locallyFixed, originalText));
    }

    // 2) Refinamento gramatical completo via LanguageTool API (com backoff e cache por modo no background.js)
    const matches = await checkGrammar(locallyFixed, activeMode);
    if (mySeq !== requestSeq || activeMode !== currentMode) return;

    const currentText = ctx.type === "standard" ? ctx.root.value : ctx.root.innerText;
    if (currentText !== originalText) return;

    const finalSentence =
      matches && matches.length > 0 ? applyMatchesToText(locallyFixed, matches) : locallyFixed;

    if (finalSentence === originalText) return;

    const preview = finalSentence.replace(/\s+/g, " ").trim();
    showSentenceToast(preview, () => applyFullSentenceFix(ctx, finalSentence, originalText));
  }, delay);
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

  if (isCalcFormulaContext(ctx.root.innerText)) return;

  tryInstantFixRich(ctx.root);
}, true);

document.addEventListener("input", (event) => {
  if (isApplyingFix) return;

  const ctx = getEditableContext(event.target);
  if (!ctx) return;

  requestSeq++;

  const liveText = ctx.type === "standard" ? ctx.root.value : ctx.root.innerText;
  if (isCalcFormulaContext(liveText)) {
    clearTimeout(debounceTimer);
    hideToast();
    return;
  }

  if (ctx.type === "standard") {
    tryInstantFixStandard(ctx.root, ctx.allowSingleLetter);
  } else {
    tryInstantFixRich(ctx.root);
  }

  scheduleSentenceCheck(ctx);
}, true);
