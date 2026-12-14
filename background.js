// Service Worker (Manifest V3) - realiza chamadas à API LanguageTool sem restrições de CORS/CSP da página
const API_TIMEOUT_MS = 3000;
const cache = new Map();
const MAX_CACHE = 150;

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || message.type !== "CHECK_GRAMMAR") return false;

  const text = typeof message.text === "string" ? message.text : "";
  const trimmed = text.trim();
  if (trimmed.length < 4) {
    sendResponse({ matches: [] });
    return false;
  }

  if (cache.has(trimmed)) {
    sendResponse({ matches: cache.get(trimmed) });
    return false;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  const params = new URLSearchParams();
  params.append("text", text);
  params.append("language", "pt-BR");
  params.append("disabledRules", "WHITESPACE_RULE,UPPERCASE_SENTENCE_START");
  params.append("disabledCategories", "REDUNDANCY");

  fetch("https://api.languagetool.org/v2/check", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
    signal: controller.signal
  })
    .then((res) => (res.ok ? res.json() : null))
    .then((data) => {
      clearTimeout(timer);
      const matches = (data && data.matches) || [];
      if (cache.size >= MAX_CACHE) {
        const firstKey = cache.keys().next().value;
        cache.delete(firstKey);
      }
      cache.set(trimmed, matches);
      sendResponse({ matches });
    })
    .catch(() => {
      clearTimeout(timer);
      sendResponse({ matches: null });
    });

  return true; // mantém o canal aberto para resposta assíncrona
});
