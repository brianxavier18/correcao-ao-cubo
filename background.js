// Service Worker (Manifest V3) - chamadas à API LanguageTool com cache e backoff/cooldown
const API_TIMEOUT_MS = 3000;
const MAX_CACHE = 150;
const COOLDOWN_429_MS = 60000; // 60s em rate limit (HTTP 429)
const COOLDOWN_5XX_MS = 20000; // 20s em erro de servidor (HTTP 5xx)

const cache = new Map();
let cooldownUntil = 0;

chrome.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (!message || message.type !== "CHECK_GRAMMAR") return false;

  const text = typeof message.text === "string" ? message.text : "";
  const mode = message.mode === "informal" ? "informal" : "formal";
  const trimmed = text.trim();
  if (trimmed.length < 4) {
    sendResponse({ matches: [] });
    return false;
  }

  const cacheKey = `${mode}:${trimmed}`;
  if (cache.has(cacheKey)) {
    sendResponse({ matches: cache.get(cacheKey) });
    return false;
  }

  // Evita disparar chamadas repetidas durante cooldown após HTTP 429 ou 5xx
  if (Date.now() < cooldownUntil) {
    sendResponse({ matches: null, cooledDown: true });
    return false;
  }

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), API_TIMEOUT_MS);

  const params = new URLSearchParams();
  params.append("text", text);
  params.append("language", "pt-BR");
  params.append("disabledRules", "WHITESPACE_RULE,UPPERCASE_SENTENCE_START");
  params.append(
    "disabledCategories",
    mode === "informal" ? "REDUNDANCY,STYLE,COLLOQUIALISMS" : "REDUNDANCY"
  );

  fetch("https://api.languagetool.org/v2/check", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: params.toString(),
    signal: controller.signal
  })
    .then((res) => {
      if (res.status === 429) {
        cooldownUntil = Date.now() + COOLDOWN_429_MS;
        return null;
      }
      if (res.status >= 500) {
        cooldownUntil = Date.now() + COOLDOWN_5XX_MS;
        return null;
      }
      return res.ok ? res.json() : null;
    })
    .then((data) => {
      clearTimeout(timer);
      if (!data) {
        sendResponse({ matches: null });
        return;
      }
      const matches = data.matches || [];
      if (cache.size >= MAX_CACHE) {
        const firstKey = cache.keys().next().value;
        cache.delete(firstKey);
      }
      cache.set(cacheKey, matches);
      sendResponse({ matches });
    })
    .catch(() => {
      clearTimeout(timer);
      sendResponse({ matches: null });
    });

  return true;
});
