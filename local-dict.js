// Dicionário local instantâneo (0ms) de correções frequentes em PT-BR
// Focado em acentuação, erros de digitação rápidos e abreviações comuns,
// evitando palavras ambíguas de 1 letra ou falsos positivos.
(function (global) {
  const RAW_DICT = {
    // Acentuação muito comum
    "n": "não",
    "s": "sim",
    "nao": "não",
    "voce": "você",
    "voces": "vocês",
    "tambem": "também",
    "entao": "então",
    "ate": "até",
    "ola": "olá",
    "amanha": "amanhã",
    "alguem": "alguém",
    "ninguem": "ninguém",
    "porem": "porém",
    "alem": "além",
    "atras": "atrás",
    "parabens": "parabéns",
    "tamben": "também",
    "ja": "já",
    "so": "só",
    "la": "lá",
    "ca": "cá",
    "ai": "aí",
    "eh": "é",
    "soh": "só",
    "jah": "já",
    "estao": "estão",
    "sao": "são",
    "vao": "vão",
    "dao": "dão",
    "mae": "mãe",
    "irmao": "irmão",
    "irmaos": "irmãos",
    "irma": "irmã",
    "coracao": "coração",
    "atencao": "atenção",
    "informacao": "informação",
    "informacoes": "informações",
    "situacao": "situação",
    "solucao": "solução",
    "comunicacao": "comunicação",
    "educacao": "educação",
    "organizacao": "organização",
    "operacao": "operação",
    "configuracao": "configuração",
    "atualizacao": "atualização",
    "instalacao": "instalação",
    "publicacao": "publicação",
    "verificacao": "verificação",
    "correcao": "correção",
    "correcoes": "correções",
    "funcao": "função",
    "funcoes": "funções",
    "opcao": "opção",
    "opcoes": "opções",
    "versao": "versão",
    "versoes": "versões",
    "decisao": "decisão",
    "reuniao": "reunião",
    "opiniao": "opinião",
    "opniao": "opinião",
    "questao": "questão",
    "questoes": "questões",
    "relacao": "relação",
    "conexao": "conexão",
    "excecao": "exceção",
    "excessao": "exceção",
    "extensao": "extensão",
    "extensoes": "extensões",
    "padrao": "padrão",
    "padroes": "padrões",
    "botao": "botão",
    "botoes": "botões",
    "cartao": "cartão",
    "cartoes": "cartões",
    "relatorio": "relatório",
    "relatorios": "relatórios",
    "horario": "horário",
    "horarios": "horários",
    "calendario": "calendário",
    "usuario": "usuário",
    "usuarios": "usuários",
    "necessario": "necessário",
    "necessaria": "necessária",
    "contrario": "contrário",
    "comentario": "comentário",
    "comentarios": "comentários",
    "salario": "salário",
    "numero": "número",
    "numeros": "números",
    "codigo": "código",
    "codigos": "códigos",
    "rapido": "rápido",
    "rapida": "rápida",
    "rapidamente": "rapidamente",
    "proximo": "próximo",
    "proxima": "próxima",
    "ultimo": "último",
    "ultima": "última",
    "unico": "único",
    "unica": "única",
    "publico": "público",
    "publica": "pública",
    "basico": "básico",
    "basica": "básica",
    "pratico": "prático",
    "pratica": "prática",
    "automatico": "automático",
    "automatica": "automática",
    "automaticamente": "automaticamente",
    "eletronico": "eletrônico",
    "tecnico": "técnico",
    "tecnica": "técnica",
    "logica": "lógica",
    "pagina": "página",
    "paginas": "páginas",
    "duvida": "dúvida",
    "duvidas": "dúvidas",
    "musica": "música",
    "video": "vídeo",
    "videos": "vídeos",
    "audio": "áudio",
    "audios": "áudios",
    "serio": "sério",
    "seria": "séria",
    "otimo": "ótimo",
    "otima": "ótima",
    "pessimo": "péssimo",
    "pessima": "péssima",
    "minimo": "mínimo",
    "maximo": "máximo",
    "facil": "fácil",
    "dificil": "difícil",
    "possivel": "possível",
    "impossivel": "impossível",
    "disponivel": "disponível",
    "indisponivel": "indisponível",
    "responsavel": "responsável",
    "incrivel": "incrível",
    "horrivel": "horrível",
    "terrivel": "terrível",
    "visivel": "visível",
    "invisivel": "invisível",
    "util": "útil",
    "inutil": "inútil",
    "nivel": "nível",
    "niveis": "níveis",
    "portugues": "português",
    "ingles": "inglês",
    "frances": "francês",
    "mes": "mês",
    "tres": "três",
    "voce": "você",
    "sabado": "sábado",
    "terca": "terça",
    "cafe": "café",
    "pe": "pé",
    "fe": "fé",
    "vo": "vou",
    "vom": "vou",
    "vmo": "vou",
    "vamo": "vamos",
    "vamu": "vamos",
    "qro": "quero",
    "kero": "quero",
    "qria": "queria",
    "to": "estou",
    "ta": "está",
    "ne": "né",
    "faze": "fazer",
    "preciso": "preciso",
    "comecar": "começar",
    "comeco": "começo",
    "comecou": "começou",
    "almoco": "almoço",
    "almocar": "almoçar",
    "endereco": "endereço",
    "preco": "preço",
    "precos": "preços",
    "servico": "serviço",
    "servicos": "serviços",
    "espaco": "espaço",
    "abraco": "abraço",
    "abracos": "abraços",
    "crianca": "criança",
    "criancas": "crianças",
    "mudanca": "mudança",
    "mudancas": "mudanças",
    "seguranca": "segurança",
    "confianca": "confiança",
    "diferenca": "diferença",
    "presenca": "presença",
    "doenca": "doença",
    "licenca": "licença",
    "forca": "força",
    "cabeca": "cabeça",
    "peca": "peça",
    "pecas": "peças",
    "acucar": "açúcar",
    "saude": "saúde",
    "saida": "saída",
    "conteudo": "conteúdo",
    "titulo": "título",
    "periodo": "período",
    "familia": "família",
    "historia": "história",
    "memoria": "memória",
    "vitoria": "vitória",
    "escritorio": "escritório",
    "negocio": "negócio",
    "negocios": "negócios",
    "inicio": "início",
    "exercicio": "exercício",
    "beneficio": "benefício",
    "edificio": "edifício",
    "silencio": "silêncio",
    "experiencia": "experiência",
    "paciencia": "paciência",
    "referencia": "referência",
    "preferencia": "preferência",
    "conferencia": "conferência",
    "ciencia": "ciência",
    "agencia": "agência",
    "urgencia": "urgência",
    "frequencia": "frequência",
    "sequencia": "sequência",
    "consequencia": "consequência",
    "inteligencia": "inteligência",

    // Erros comuns de digitação rápida & WhatsApp
    "vc": "você",
    "vcs": "vocês",
    "pq": "porque",
    "tb": "também",
    "tbm": "também",
    "hj": "hoje",
    "aki": "aqui",
    "msm": "mesmo",
    "msmo": "mesmo",
    "mermo": "mesmo",
    "cmg": "comigo",
    "ctg": "contigo",
    "obg": "obrigado",
    "obgd": "obrigado",
    "vlw": "obrigado",
    "pfv": "por favor",
    "pfvr": "por favor",
    "qnd": "quando",
    "qnt": "quanto",
    "qnto": "quanto",
    "mt": "muito",
    "mto": "muito",
    "mta": "muita",
    "mts": "muitos",
    "mtas": "muitas",
    "td": "tudo",
    "tds": "todos",
    "blz": "combinado",
    "flw": "até logo",
    "tmj": "conte comigo",
    "pdc": "compreendo",
    "malz": "peço desculpas",
    "mals": "peço desculpas",
    "sussa": "tranquilo",
    "suave": "tranquilo",
    "daora": "excelente",
    "maneiro": "excelente",
    "zoado": "inadequado",
    "zuado": "inadequado",
    "paia": "inadequado",
    "vacilo": "equívoco",
    "bagulho": "assunto",
    "bagui": "assunto",
    "tankar": "aguentar",
    "tancar": "aguentar",
    "tankei": "aguentei",
    "tanquei": "aguentei",
    "tancei": "aguentei",
    "tanko": "aguento",
    "tanco": "aguento",
    "tanka": "aguenta",
    "tanca": "aguenta",
    "tankou": "aguentou",
    "tancou": "aguentou",
    "tankando": "aguentando",
    "tancando": "aguentando",
    "tankamos": "aguentamos",
    "tancamos": "aguentamos",
    "tankaram": "aguentaram",
    "tancaram": "aguentaram",
    "intankavel": "insuportável",
    "intankável": "insuportável",
    "cringe": "constrangedor",
    "ranço": "antipatia",
    "ranco": "antipatia",
    "perrengue": "dificuldade",
    "perrengues": "dificuldades",
    "treta": "confusão",
    "tretas": "confusões",
    "rolê": "encontro",
    "role": "encontro",
    "rolês": "encontros",
    "roles": "encontros",
    "migué": "desculpa",
    "migue": "desculpa",
    "bolado": "preocupado",
    "bolada": "preocupada",
    "flopar": "fracassar",
    "flopou": "fracassou",
    "flopado": "fracassado",
    "flopada": "fracassada",
    "stalkear": "acompanhar de perto",
    "stalkeei": "acompanhei de perto",
    "stalkeando": "acompanhando de perto",
    "tiltar": "perder a calma",
    "tiltei": "perdi a calma",
    "tiltou": "perdeu a calma",
    "tiltado": "irritado",
    "tiltada": "irritada",
    "bugar": "apresentar falha",
    "bugou": "apresentou falha",
    "bugado": "com falha",
    "bugada": "com falha",
    "mitar": "se destacar",
    "mitou": "se destacou",
    "lacrar": "se sobressair",
    "lacrou": "se sobressaiu",
    "biscoitar": "buscar atenção",
    "biscoitando": "buscando atenção",
    "biscoiteiro": "carente de atenção",
    "biscoiteira": "carente de atenção",
    "shippar": "torcer pelo casal",
    "shippo": "torço pelo casal",
    "moscando": "desatento",
    "moscar": "se distrair",
    "moscou": "se distraiu",
    "vacilar": "cometer um equívoco",
    "vacilei": "cometi um equívoco",
    "vacilou": "cometeu um equívoco",
    "vacilao": "irresponsável",
    "vacilão": "irresponsável",
    "sextou": "chegou a sexta-feira",
    "sinistro": "impressionante",
    "sinistra": "impressionante",
    "hype": "grande expectativa",
    "hypado": "muito aguardado",
    "crush": "interesse romântico",
    "ghosting": "desaparecimento repentino",
    "zica": "azar",
    "mec": "tranquilo",
    "safe": "seguro",
    "pprt": "sendo sincero",
    "slk": "inacreditável",
    "celoko": "inacreditável",
    "tlgd": "compreende",
    "mds": "meu Deus",
    "plmds": "por favor",
    "sqn": "na verdade, não",
    "sdds": "saudades",
    "firmeza": "combinado",
    "ce": "você",
    "cê": "você",
    "ces": "vocês",
    "cês": "vocês",
    "bjs": "abraços",
    "abs": "abraços",
    "tava": "estava",
    "tavam": "estavam",
    "tamo": "estamos",
    "nois": "nós",
    "nóis": "nós",
    "tô": "estou",
    "tá": "está",
    "pra": "para",
    "pro": "para o",
    "pros": "para os",
    "pras": "para as",
    "concerteza": "com certeza",
    "derrepente": "de repente",
    "primiero": "primeiro",
    "whatzap": "WhatsApp",
    "watsap": "WhatsApp",
    "mensagemns": "mensagens",
    "mensagen": "mensagem",
    "mensagems": "mensagens",
    "problema": "problema",
    "poblema": "problema",
    "probrema": "problema",
    "adevogado": "advogado",
    "beneficiente": "beneficente",
    "mendingo": "mendigo",
    "extressado": "estressado",
    "estresssado": "estressado",
    "imprecionante": "impressionante",
    "concordo": "concordo",
    "intendi": "entendi",
    "intendeu": "entendeu",
    "intender": "entender",
    "faser": "fazer",
    "fasendo": "fazendo",
    "fiser": "fizer",
    "quizer": "quiser",
    "quizesse": "quisesse",
    "puzer": "puser",
    "traser": "trazer",
    "trouxe": "trouxe",
    "trousse": "trouxe",
    "enchergar": "enxergar",
    "mecher": "mexer",
    "mechendo": "mexendo",
    "geito": "jeito",
    "viajem": "viagem",
    "corajem": "coragem",
    "garajem": "garagem",
    "personajem": "personagem",
    "analizar": "analisar",
    "pesquizar": "pesquisar",
    "avizar": "avisar",
    "atrazado": "atrasado",
    "atrazar": "atrasar",
    "quiz": "quis",
    "talves": "talvez",
    "atraves": "através",
    "attraves": "através",
    "depois": "depois",
    "dps": "depois",
    "antes": "antes",
    "agora": "agora",
    "agr": "agora",
    "sempre": "sempre",
    "smp": "sempre",
    "nunca": "nunca",
    "nunk": "nunca",
    "verdade": "verdade",
    "vdd": "verdade",
    "certeza": "certeza",
    "ctz": "certeza",
    "desculpa": "desculpa",
    "dsculpa": "desculpa",
    "tranquilo": "tranquilo",
    "trankilo": "tranquilo",
    "funcionando": "funcionando",
    "fucionando": "funcionando",
    "funciona": "funciona",
    "fuciona": "funciona",
    "aconteceu": "aconteceu",
    "acontece": "acontece",
    "acontecendo": "acontecendo"
  };

  // Remove entradas idênticas para manter o mapa limpo
  const DICT = Object.create(null);
  for (const [k, v] of Object.entries(RAW_DICT)) {
    if (k !== v) DICT[k] = v;
  }

  function matchCase(original, replacement) {
    if (!original || !replacement) return replacement;
    if (original === original.toUpperCase() && original !== original.toLowerCase()) {
      return replacement.toUpperCase();
    }
    if (original[0] === original[0].toUpperCase() && original[0] !== original[0].toLowerCase()) {
      return replacement[0].toUpperCase() + replacement.slice(1);
    }
    return replacement;
  }

  // Palavras muito frequentes no dia a dia PT-BR para correção fuzzy por esqueleto de consoantes
  // (resolve erros como "mensgam" -> "mensagem", "prblma" -> "problema", "smna" -> "semana")
  const COMMON_WORDS = [
    "mensagem", "mensagens", "semana", "semanas", "amanhã", "obrigado", "obrigada",
    "problema", "problemas", "trabalho", "trabalhar", "trabalhando", "dinheiro",
    "celular", "computador", "telefone", "importante", "diferente", "aconteceu",
    "acontecendo", "conseguir", "consigo", "entender", "entendi", "responder",
    "perguntar", "combinado", "tranquilo", "desculpa", "esperando", "chegando",
    "mandando", "fazendo", "preciso", "precisando", "relatório", "horário",
    "reunião", "escritório", "endereço", "número", "código", "página",
    "vídeo", "áudio", "família", "história", "verdade", "certeza", "também",
    "sempre", "depois", "agora", "quando", "quanto", "porque", "alguém",
    "ninguém", "qualquer", "estamos", "estava", "querendo", "tentando",
    "pensando", "falando", "olhando", "passando", "funcionando", "corrigir",
    "correção", "extensão", "navegador", "internet", "documento", "arquivo",
    "projeto", "sistema", "cliente", "empresa", "pedido", "entrega", "pagamento"
  ];

  function stripAccents(str) {
    return str.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  }

  function consonantSkeleton(str) {
    return stripAccents(str).replace(/[aeiou]/g, "");
  }

  function damerauLevenshtein(a, b) {
    const m = a.length;
    const n = b.length;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 0; i <= m; i++) dp[i][0] = i;
    for (let j = 0; j <= n; j++) dp[0][j] = j;
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const cost = a[i - 1] === b[j - 1] ? 0 : 1;
        dp[i][j] = Math.min(dp[i - 1][j] + 1, dp[i][j - 1] + 1, dp[i - 1][j - 1] + cost);
        if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
          dp[i][j] = Math.min(dp[i][j], dp[i - 2][j - 2] + cost);
        }
      }
    }
    return dp[m][n];
  }

  // Índice por esqueleto de consoantes (O(1))
  const SKELETON_INDEX = Object.create(null);
  const COMMON_SET = new Set();
  for (const w of COMMON_WORDS) {
    COMMON_SET.add(w.toLowerCase());
    const sk = consonantSkeleton(w);
    if (sk.length >= 3) {
      if (!SKELETON_INDEX[sk]) SKELETON_INDEX[sk] = [];
      SKELETON_INDEX[sk].push(w);
    }
  }

  function isAllCapsAcronym(word) {
    return word.length >= 2 && word === word.toUpperCase() && word !== word.toLowerCase();
  }

  function lookupWord(word) {
    if (!word || word.length < 1) return null;
    const lower = word.toLowerCase();
    if (COMMON_SET.has(lower)) return null;

    // Preserva siglas em MAIÚSCULAS (ex: API, PDF, CNPJ, PIX)
    if (isAllCapsAcronym(word)) return null;

    const fixed = DICT[lower];
    if (fixed) {
      const cased = matchCase(word, fixed);
      return cased === word ? null : cased;
    }

    // Fallback fuzzy seguro por esqueleto de consoantes exato (ex: "mensgam" -> "mensagem")
    if (word.length >= 5) {
      const sk = consonantSkeleton(word);
      const candidates = SKELETON_INDEX[sk];
      if (candidates && candidates.length > 0) {
        const norm = stripAccents(word);
        let best = null;
        let bestDist = 3;
        for (const cand of candidates) {
          const dist = damerauLevenshtein(norm, stripAccents(cand));
          if (dist > 0 && dist < bestDist) {
            bestDist = dist;
            best = cand;
          }
        }
        if (best) {
          const cased = matchCase(word, best);
          return cased === word ? null : cased;
        }
      }
    }

    return null;
  }

  // Regras de formalização (puxa gírias e expressões coloquiais para o português formal)
  const FORMAL_PHRASE_RULES = [
    [/\bcom\s+os\s+crias?\b/gi, "com meus colegas"],
    [/\bos\s+crias?\b/gi, "meus colegas"],
    [/\bcom\s+os\s+(manos|parças|parcas|chegados|brothers|bros)\b/gi, "com meus colegas"],
    [/\bos\s+(manos|parças|parcas|chegados|brothers|bros)\b/gi, "meus colegas"],
    [/\b(a\s+)?(rapaziada|galera|turma)\b/gi, "o pessoal"],
    [/\b(meu\s+)?(mano|parça|parca|truta|bro|brother)\b/gi, "colega"],
    [/\b(to|tô|estou)\s+ligado\b/gi, "estou ciente"],
    [/\b(ta|tá|está)\s+ligado\b/gi, "está ciente"],
    [/\btamo\s+junto\b/gi, "conte comigo"],
    [/\bde\s+boas?\b/gi, "sem problemas"],
    [/\bsem\s+ca[oô]\b/gi, "sem problemas"],
    [/\bfoi\s+mal\b/gi, "peço desculpas"],
    [/\bdesculpa\s+a[ií]\b/gi, "peço desculpas"],
    [/\bpode\s+crer\b/gi, "compreendo"],
    [/\bpd\s+crer\b/gi, "compreendo"],
    [/\bj[aá]\s+[eé]\b/gi, "combinado"],
    [/\bmanda\s+ver\b/gi, "pode prosseguir"],
    [/\bdar\s+um\s+toque\b/gi, "avisar"],
    [/\bdar\s+um\s+salve\b/gi, "entrar em contato"],
    [/\bdar\s+uma\s+olhada\b/gi, "analisar"],
    [/\bdar\s+um\s+pulo\b/gi, "comparecer rapidamente"],
    [/\be\s+a[ií]\b/gi, "olá"],
    [/\bfala\s+a[ií]\b/gi, "olá"],
    [/\bshow\s+de\s+bola\b/gi, "excelente"],
    [/\bda\s+hora\b/gi, "excelente"],
    [/\btipo\s+assim\b/gi, "por exemplo"],
    [/\bessa\s+parada\b/gi, "essa questão"],
    [/\bnessa\s+parada\b/gi, "nessa questão"],
    [/\ba\s+parada\b/gi, "a questão"],
    [/\bfoi\s+de\s+base\b/gi, "deixou de funcionar"],
    [/\bir\s+de\s+base\b/gi, "deixar de funcionar"],
    [/\b(ta|tá|está)\s+na\s+disney\b/gi, "está desatento"],
    [/\bdar\s+ghosting\b/gi, "deixar de responder sem justificativa"],
    [/\bdeu\s+ghosting\b/gi, "deixou de responder sem justificativa"],
    [/\bdar\s+biscoito\b/gi, "dar atenção desnecessária"],
    [/\bdar\s+(um\s+)?migu[eé]\b/gi, "inventar uma desculpa"],
    [/\bdeu\s+(um\s+)?migu[eé]\b/gi, "inventou uma desculpa"],
    [/\bdar\s+um\s+rol[eê]\b/gi, "fazer um passeio"],
    [/\bdeu\s+ruim\b/gi, "não deu certo"],
    [/\bdeu\s+bom\b/gi, "deu certo"],
    [/\bdar\s+ruim\b/gi, "dar errado"],
    [/\bdar\s+bom\b/gi, "dar certo"],
    [/\bdar\s+mole\b/gi, "perder a oportunidade"],
    [/\bdeu\s+mole\b/gi, "perdeu a oportunidade"],
    [/\bdar\s+um\s+perdido\b/gi, "desaparecer sem avisar"],
    [/\bdeu\s+um\s+perdido\b/gi, "desapareceu sem avisar"],
    [/\bquebrar\s+o\s+galho\b/gi, "ajudar provisoriamente"],
    [/\bquebra\s+o\s+galho\b/gi, "ajude provisoriamente"],
    [/\bquebrou\s+o\s+galho\b/gi, "ajudou provisoriamente"],
    [/\bna\s+moral\b/gi, "por gentileza"],
    [/\bpapo\s+reto\b/gi, "sendo sincero"],
    [/\bfiquei\s+pistola\b/gi, "fiquei sem paciência"],
    [/\b(to|tô|estou)\s+pistola\b/gi, "estou sem paciência"],
    [/\b(ta|tá|está)\s+pistola\b/gi, "está sem paciência"],
    [/\bred\s+flag\b/gi, "sinal de alerta"],
    [/\blow\s+profile\b/gi, "discreto"],
    [/\bm[oó]\s+(legal|bom|boa|ruim|fácil|facil|difícil|dificil|caro|barato|longe|perto|frio|calor|bagunça|confusão|problema|triste|feliz|rápido|rapido|lento)\b/gi, "muito $1"],
    [/\bn\s+(tankei|tanquei|tanko|tanco|tanka|sei|vou|vai|posso|pode|consigo|consegui|tenho|tem|quero|queria|deu|d[aá]|estou|est[aá])\b/gi, "não $1"],
    [/\b(valeu|beleza)\b/gi, (m) => (m.toLowerCase() === "valeu" ? "obrigado" : "combinado")],
    [/\b(bora|partiu)\b/gi, "vamos"],
    [/\b(massa|top|brabo)\b/gi, "excelente"],
    [/\bnum\s+(sei|vou|vai|tem|d[aá]|posso|pode|quero|consigo|estou|est[aá])\b/gi, "não $1"],
    [/\b(salve|opa)\b/gi, "olá"],
    [/,?\s*\bn[eé]\b\s*$/gi, ", não é mesmo?"]
  ];

  const PROTECTED_TOKEN_RE = /(https?:\/\/\S+|www\.\S+|\b[\w.+-]+@[\w.-]+\.[A-Za-z]{2,}\b|@[A-Za-z0-9_.-]+|#[A-Za-zÀ-ÖØ-öø-ÿ0-9_]+|\b[A-ZÀ-ÖØ-Þ]{2,}\b)/g;

  function fixSentenceLocally(text) {
    if (!text) return text;
    let fixed = text.trim();
    if (!fixed) return text;

    // 0) Protege URLs, e-mails, @menções, #hashtags e siglas em MAIÚSCULAS (API, PDF, CNPJ, PIX)
    const protectedTokens = [];
    fixed = fixed.replace(PROTECTED_TOKEN_RE, (token) => {
      const idx = protectedTokens.push(token) - 1;
      return `\u0000PROT${idx}\u0000`;
    });

    // 1) Aplica regras de expressões formais primeiro (preserva contexto de frases como "to com os crias")
    for (const [pattern, replacement] of FORMAL_PHRASE_RULES) {
      fixed = fixed.replace(pattern, replacement);
    }

    // 2) Corrige palavras individuais (incluindo "n" -> "não" e "s" -> "sim")
    fixed = fixed.replace(/(^|[\s.,!?;:()\[\]"'])([A-Za-zÀ-ÖØ-öø-ÿ]+)(?=$|[\s.,!?;:()\[\]"'])/g, (full, sep, word) => {
      return sep + (lookupWord(word) || word);
    });

    // 3) Correção contextual de tecla vizinha QWERTY ("cou"/"bou" antes de pronome/verbo -> "vou")
    fixed = fixed.replace(/\b(cou|bou)\s+(te|me|lhe|mandar|manda|fazer|faze|ir|ver|falar|fala|enviar|envia|passar|ligar|olhar|tentar|dar|sair|voltar)\b/gi, (_, typo, next) => {
      const rep = matchCase(typo, "vou");
      return `${rep} ${next}`;
    });

    // 4) Regras contextuais seguras para infinitivo após verbos auxiliares/pronomes comuns
    fixed = fixed.replace(/\b(vou|vai|vamos|pode|posso|quero|queria|preciso|te)\s+(manda|envia|faze|fala|olha|passa|liga|leva|busca|traze|compra|paga|resolve|mostra|ajuda)\b/gi, (_, aux, verb) => {
      const fixVerb = verb.toLowerCase() === "traze" ? "trazer" : verb + "r";
      return `${aux} ${fixVerb}`;
    });

    // 5) Remove múltiplos espaços seguidos
    fixed = fixed.replace(/ {2,}/g, " ");

    // 6) Força letra minúscula no início de frase (e após ponto final / ? / !), sem afetar placeholders protegidos
    fixed = fixed.replace(/(^\s*|[.!?]\s+)([A-ZÀ-ÖØ-Þ])/g, (_, prefix, ch) => {
      return prefix + ch.toLowerCase();
    });

    // 7) Restaura tokens protegidos (URLs, @menções, #hashtags, siglas)
    fixed = fixed.replace(/\u0000PROT(\d+)\u0000/g, (_, idx) => protectedTokens[Number(idx)]);

    // 8) Pontuação final automática quando a frase não termina em pontuação ou URL
    if (fixed.length >= 4 && !/[.!?:;…]$/.test(fixed) && !/(https?:\/\/\S+|www\.\S+)$/.test(fixed)) {
      const looksQuestion = /^(quem|qual|quais|quando|onde|por que|quanto|quantos|como|será que|você pode|você consegue|poderia)\b/i.test(fixed);
      fixed += looksQuestion ? "?" : ".";
    }

    return fixed;
  }

  global.__CORRECAO_CUBO_DICT__ = { lookupWord, fixSentenceLocally };
})(window);
