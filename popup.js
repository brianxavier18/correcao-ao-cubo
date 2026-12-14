const radios = document.querySelectorAll('input[name="mode"]');
const optFormal = document.getElementById("opt-formal");
const optInformal = document.getElementById("opt-informal");
const statusEl = document.getElementById("status");

function updateUI(mode) {
  for (const r of radios) {
    r.checked = r.value === mode;
  }
  optFormal.classList.toggle("active", mode === "formal");
  optInformal.classList.toggle("active", mode === "informal");
}

chrome.storage.sync.get({ mode: "formal" }, (data) => {
  updateUI(data.mode === "informal" ? "informal" : "formal");
});

for (const radio of radios) {
  radio.addEventListener("change", () => {
    const mode = radio.value;
    updateUI(mode);
    chrome.storage.sync.set({ mode }, () => {
      statusEl.textContent =
        mode === "formal" ? "Modo Formal ativado." : "Modo Informal (Chat) ativado.";
      setTimeout(() => {
        statusEl.textContent = "";
      }, 2000);
    });
  });
}
