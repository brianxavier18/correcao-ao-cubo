// Suíte de testes unitários - Correção ao Cubo (v1.7.0)
// Execute com: node tests/rules.test.js
global.window = {};
require("../local-dict.js");

const { applyPortugueseRules, lookupWord } = global.window.__CORRECAO_CUBO_DICT__;

const sentenceTests = [
  // --- 1. Crase (Modo Formal) ---
  ["formal", "vou a praia a tarde", "vou à praia à tarde."],
  ["formal", "falei à ela à partir de hoje", "falei a ela a partir de hoje."],
  ["formal", "comprei à prazo e fui à pé", "comprei a prazo e fui a pé."],
  ["formal", "as vezes vou a escola a noite", "às vezes vou à escola à noite."],

  // --- 2. Quatro porquês ---
  ["formal", "por que vc não foi?", "por que você não foi?"],
  ["formal", "pq vc não foi?", "por que você não foi?"],
  ["formal", "não fui pq choveu", "não fui porque choveu."],
  ["formal", "vc foi pq?", "você foi por quê?"],
  ["formal", "sei o porque disso", "sei o porquê disso."],

  // --- 3. Regência verbal (Modo Formal) ---
  ["formal", "vou assistir o filme e obedecer as regras", "vou assistir ao filme e obedecer às regras."],
  ["formal", "vou no medico amanha", "vou ao médico amanhã."],
  ["formal", "fui na farmacia cedo", "fui à farmácia cedo."],
  ["formal", "ele vai namorar com a bruna", "ele vai namorar a Bruna."],

  // --- 4. Concordância verbal (Modo Formal) ---
  ["formal", "chegou os pacotes ontem", "chegaram os pacotes ontem."],
  ["formal", "a maioria dos clientes reclamaram", "a maioria dos clientes reclamou."],

  // --- 5. Pronomes relativos e ênclise (Modo Formal) ---
  ["formal", "a hora onde chegamos", "a hora em que chegamos."],
  ["formal", "me diga onde vc vai", "diga-me aonde você vai."],
  ["formal", "me avise qnd chegar", "avise-me quando chegar."],

  // --- 6. A gente / Nós e reduções ---
  ["formal", "a gente fomos e a gente vamo ver", "a gente foi e a gente vai ver."],
  ["formal", "nois vai faze isso hj", "nós vamos fazer isso hoje."],
  ["formal", "tô indo pra fazer o relatorio", "estou indo para fazer o relatório."],

  // --- 7. Nomes próprios (início, meio, fim e acentuação canônica) ---
  ["formal", "bruna chegou cedo", "Bruna chegou cedo."],
  ["formal", "falei com a bruna hoje", "falei com a Bruna hoje."],
  ["formal", "enviei pro joao e pra leticia", "enviei para o João e para Letícia."],
  ["informal", "falei com o lucas e a camila ontem", "falei com o Lucas e a Camila ontem."],
  ["formal", "BRUNA mandou o PDF", "BRUNA mandou o PDF."],

  // --- 8. Homônimos comuns NÃO devem virar nome próprio ---
  ["formal", "comprei uma rosa vermelha", "comprei uma rosa vermelha."],
  ["formal", "o céu ficou rosa", "o céu ficou rosa."],
  ["formal", "comprei leite no mercado", "comprei leite no mercado."],
  ["formal", "a guerra acabou ontem", "a guerra acabou ontem."],
  ["formal", "vi uma estrela no céu", "vi uma estrela no céu."],

  // --- 9. Proteção de URLs, e-mails, @menções, #hashtags, siglas e aspas ---
  ["formal", "API ta fora do ar", "API está fora do ar."],
  ["formal", "manda o PDF pro @joao em https://exemplo.com/doc #urgente", "manda o PDF para o @joao em https://exemplo.com/doc #urgente."],
  ["formal", "envia o CNPJ pra contato@empresa.com.br", "envia o CNPJ para contato@empresa.com.br."],
  ["formal", 'ele disse "to com os crias" na API', 'ele disse "to com os crias" na API.'],
  ["formal", "entra em https://site.com/n", "entra em https://site.com/n"],

  // --- 10. Regressões reais & Modo Formal vs Modo Informal ---
  ["formal", "claro cou te mandar mensgam ainda essa semana", "claro vou te mandar mensagem ainda essa semana."],
  ["formal", "to com os crias", "estou com meus colegas."],
  ["formal", "n tankei essa situacao", "não aguentei essa situação."],
  ["formal", "fiquei pistola pq a API bugou", "fiquei sem paciência porque a API apresentou falha."],
  ["informal", "a gente fomos no role e ficou top", "a gente foi no role e ficou top."],
  ["informal", "oi , tudo bem ??", "oi, tudo bem?"]
];

let failed = 0;
for (const [mode, inp, expected] of sentenceTests) {
  const got = applyPortugueseRules(inp, { mode });
  const ok = got === expected;
  if (!ok) failed++;
  console.log((ok ? "PASS" : "FAIL"), `[${mode}]`, inp, "==>", got, ok ? "" : `(expected: ${expected})`);
}

// Testes diretos de lookupWord (Camada 1 - 0ms)
const wordTests = [
  ["bruna", "formal", "Bruna"],
  ["joao", "informal", "João"],
  ["rosa", "formal", null],
  ["API", "formal", null],
  ["BRUNA", "formal", null],
  ["n", "formal", "não"],
  ["s", "informal", "sim"],
  ["tankei", "formal", "aguentei"],
  ["cringe", "informal", null]
];

for (const [word, mode, expected] of wordTests) {
  const got = lookupWord(word, mode);
  const ok = got === expected;
  if (!ok) failed++;
  console.log((ok ? "PASS" : "FAIL"), `[word/${mode}]`, word, "==>", got, ok ? "" : `(expected: ${expected})`);
}

const total = sentenceTests.length + wordTests.length;
console.log(`\nTotal: ${total - failed}/${total} passed`);
if (failed > 0) process.exit(1);
