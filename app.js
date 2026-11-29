(() => {
  "use strict";

  // =========================================================================
  // CONFIGURAÇÃO DO FIREBASE (Projeto: vida-na-terra-babylon3d)
  // =========================================================================
  const FIREBASE_CONFIG = {
    apiKey: "AIzaSyCS2fCO5E-CEM0RTGuykwGPQc5Pe3eP-O0",
    authDomain: "vida-na-terra-babylon3d.firebaseapp.com",
    projectId: "vida-na-terra-babylon3d",
    storageBucket: "vida-na-terra-babylon3d.firebasestorage.app",
    messagingSenderId: "378879110267",
    appId: "1:378879110267:web:708b417b89aaa686e306de",
    measurementId: "G-RMYK0XPQDD"
  };

  let db = null;
  let firebaseReady = false;

  try {
    if (typeof firebase !== "undefined") {
      if (!firebase.apps.length) {
        firebase.initializeApp(FIREBASE_CONFIG);
      }
      db = firebase.firestore();
      firebaseReady = true;
    }
  } catch (err) {
    console.warn("Firebase rodando em modo offline (localStorage):", err);
  }
(() => {
  "use strict";

  let started = false;
  const startBtn = document.getElementById("startButton");
  const welcomeScreen = document.getElementById("welcome");

  function notify(text) {
    const msg = document.getElementById("message");
    if (!msg) return;
    msg.textContent = text;
    msg.classList.add("show");
    clearTimeout(msg._timer);
    msg._timer = setTimeout(() => msg.classList.remove("show"), 4600);
  }

  const GAME_CONFIG = {
    initialMoney: 1000,
    initialLife: 80,
    initialEconPoints: 10,
    worldLimit: 72,
    requiredSchoolDays: 10
  };

  // INVENTÁRIO 1: Materiais de Construção
  const MATERIALS_CATALOG = {
    tijolo: { id: "tijolo", key: "1", name: "Bloco de Tijolo", price: 60, color: "#c2410c", height: 1.0, width: 1.0, depth: 1.0, stackable: true, lifeBonus: 1 },
    telha:  { id: "telha",  key: "2", name: "Bloco de Telha",  price: 75, color: "#7f1d1d", height: 0.65, width: 1.06, depth: 1.06, stackable: true, lifeBonus: 1 },
    porta:  { id: "porta",  key: "3", name: "Porta de Madeira",price: 150, color: "#451a03", height: 2.0, width: 0.95, depth: 0.25, stackable: false, lifeBonus: 3 },
    janela: { id: "janela", key: "4", name: "Janela de Vidro", price: 120, color: "#38bdf8", height: 1.0, width: 0.95, depth: 0.25, stackable: true, lifeBonus: 2 },
    cerca:  { id: "cerca",  key: "5", name: "Cerca de Segurança", price: 50, color: "#a16207", height: 1.15, width: 1.0, depth: 0.22, stackable: false, lifeBonus: 2 },
    grama:  { id: "grama",  key: "6", name: "Tapete de Grama", price: 40, color: "#16a34a", height: 0.16, width: 1.0, depth: 1.0, stackable: false, lifeBonus: 1 },
    tinta:  { id: "tinta",  key: "7", name: "Pincel / Tinta",  price: 80, color: "#3b82f6", isPaint: true }
  };

  // INVENTÁRIO 2: Móveis e Eletrodomésticos
  const FURNITURE_CATALOG = {
    cama:      { id: "cama",      key: "1", name: "Cama Box Casal",   price: 650,  color: "#6d28d9", width: 1.5, height: 0.55, depth: 2.0, lifeBonus: 4 },
    sofa:      { id: "sofa",      key: "2", name: "Sofá 3 Lugares",   price: 850,  color: "#0284c7", width: 2.0, height: 0.75, depth: 0.9, lifeBonus: 3 },
    mesa:      { id: "mesa",      key: "3", name: "Mesa de Jantar",   price: 480,  color: "#92400e", width: 1.4, height: 0.78, depth: 1.0, lifeBonus: 2 },
    geladeira: { id: "geladeira", key: "4", name: "Geladeira Duplex", price: 1200, color: "#e2e8f0", width: 0.85, height: 1.85, depth: 0.85, lifeBonus: 4 },
    fogao:     { id: "fogao",     key: "5", name: "Fogão 4 Bocas",    price: 550,  color: "#cbd5e1", width: 0.8, height: 0.9, depth: 0.8, lifeBonus: 3 },
    tv:        { id: "tv",        key: "6", name: "TV Smart 50 pol.", price: 950,  color: "#0f172a", width: 1.3, height: 0.95, depth: 0.35, lifeBonus: 3 }
  };

  const PAINT_COLORS = [
    { name: "Azul Celeste", hex: "#2563eb" },
    { name: "Amarelo Solar", hex: "#eab308" },
    { name: "Branco Neve", hex: "#f8fafc" },
    { name: "Verde Esmeralda", hex: "#10b981" },
    { name: "Terracota", hex: "#ea580c" }
  ];

  const BOOK_TITLES = [
    "O Pequeno Príncipe",
    "Manual de Educação Financeira",
    "História da Tecnologia & Computação",
    "Ecologia e Sustentabilidade Urbana",
    "Aventuras na Ciência"
  ];

  const BUILDINGS = [
    { id: "escola", name: "ESCOLA MUNICIPAL", tag: "EDUCAÇÃO & FREQUÊNCIA", x: -16, z: -15, width: 11, depth: 8, height: 5.5, color: "#e6b84c", roofColor: "#2b3a42", description: "Sente-se na carteira escolar, responda aos quizzes e complete 10 presenças para conquistar seu Diploma!" },
    { id: "mercado", name: "SUPERMERCADO CENTRAL", tag: "COMÉRCIO & MANTIMENTOS", x: 16, z: -15, width: 11, depth: 8, height: 4.5, color: "#d96b43", roofColor: "#334155", description: "Compre cestas de mantimentos e água para manter sua despensa abastecida." },
    { id: "restaurante", name: "RESTAURANTE & ÁGUA", tag: "ALIMENTAÇÃO & HIDRATAÇÃO", x: 16, z: 2, width: 9, depth: 7, height: 4.6, color: "#ea580c", roofColor: "#431407", description: "Pague pela sua refeição completa e água mineral pelo menos 1x por dia para não ficar fraco!" },
    { id: "deposito", name: "DEPÓSITO & CONSTRUÇÃO", tag: "MATERIAIS DE OBRA (INV. 1)", x: 34, z: -18, width: 11, depth: 8, height: 4.8, color: "#f59e0b", roofColor: "#1e293b", description: "Compre tijolos, telhas, portas, janelas, cercas de segurança e tintas para sua casa." },
    { id: "moveis", name: "LOJA DE MÓVEIS & LAR", tag: "EMPREGO & MÓVEIS (INV. 2)", x: 34, z: -32, width: 11, depth: 8, height: 5.0, color: "#9333ea", roofColor: "#3b0764", description: "Trabalhe carregando móveis para clientes ou compre cama, sofá, geladeira e TV para o Inventário 2!" },
    { id: "carros", name: "CONCESSIONÁRIA & AUTO", tag: "EMPREGO & VEÍCULOS", x: -34, z: -34, width: 12, depth: 8, height: 5.2, color: "#dc2626", roofColor: "#450a0a", description: "Trabalhe lavando carros (sem diploma) ou no escritório de vendas (com diploma), ou compre seu carro!" },
    { id: "fabrica", name: "FÁBRICA DE ELETRÔNICOS", tag: "INDÚSTRIA & MONTAGEM", x: -34, z: -18, width: 12, depth: 9, height: 6.0, color: "#475569", roofColor: "#0f172a", description: "Opere a linha de montagem para gerar renda e financiar sua casa própria." },
    { id: "oficina", name: "OFICINA MECÂNICA", tag: "SERVIÇOS AUTOMOTIVOS", x: 16, z: -32, width: 11, depth: 8, height: 4.8, color: "#0284c7", roofColor: "#0f172a", description: "Trabalhe como mecânico(a) trocando pneus e realizando manutenção automotiva." },
    { id: "hotel", name: "HOTEL & POUSADA", tag: "HOSPEDAGEM, REFEIÇÃO & DESCANSO", x: -16, z: -32, width: 10, depth: 8, height: 6.2, color: "#8b5cf6", roofColor: "#1e1b4b", description: "Durma na cama do Hotel (seguro contra o ladrão noturno) ou peça café da manhã completo com comida e água!" },
    { id: "banco", name: "BANCO & CAIXA 24H", tag: "POUPANÇA, CRÉDITO & CARREIRA", x: 34, z: 18, width: 11, depth: 8, height: 5.8, color: "#0f766e", roofColor: "#134e4a", description: "Guarde dinheiro na Poupança, peça empréstimo ou trabalhe (cargos com e sem diploma)." },
    { id: "escritorio", name: "ESCRITÓRIO ADMINISTRATIVO", tag: "GESTÃO & CONTABILIDADE", x: -34, z: 18, width: 11, depth: 8, height: 5.6, color: "#334155", roofColor: "#0f172a", description: "Trabalhe digitando e carimbando documentos (salário maior para quem tem Diploma!)." },
    { id: "cultura", name: "CENTRO CULTURAL & MÚSICA", tag: "ARTE, VIOLÃO & TEATRO", x: 0, z: 21, width: 11, depth: 7, height: 5.2, color: "#db2777", roofColor: "#831843", description: "Suba ao palco para tocar violão e celebrar a cultura comunitária." },
    { id: "prefeitura", name: "PREFEITURA & ASSISTÊNCIA SOCIAL", tag: "CIDADANIA & CESTA BÁSICA", x: -16, z: 16, width: 11, depth: 8, height: 6, color: "#5b8fb9", roofColor: "#1e293b", description: "Organize seu aluguel ou solicite Cesta Básica gratuita caso tenha perdido todo o dinheiro!" },
    { id: "hospital", name: "UNIDADE DE SAÚDE", tag: "SAÚDE & EMERGÊNCIA", x: 16, z: 16, width: 11, depth: 8, height: 5, color: "#e2e8f0", roofColor: "#b91c1c", description: "Check-up preventivo gratuito. Atendimento de emergência por desmaio custa R$ 120,00." },
    { id: "igreja", name: "IGREJA & AÇÃO SOCIAL", tag: "FÉ, VALORES & CONVIVÊNCIA", x: -34, z: 2, width: 8, depth: 11, height: 6.5, color: "#f8fafc", roofColor: "#7c2d12", description: "Espaço voluntário de espiritualidade, oração, reflexão e solidariedade comunitária." },
    { id: "esporte", name: "ARENA ESPORTE & LAZER", tag: "ESPORTE & FUTEBOL", x: 34, z: 2, width: 12, depth: 12, height: 0.12, isFlatArena: true, color: "#16a34a", roofColor: "#15803d", description: "Entre em campo livremente para chutar a bola no gol e recuperar sua disposição física!" },
    { id: "fazenda", name: "FAZENDA & AGRICULTURA", tag: "AGRICULTURA & MANEJO", x: 0, z: -32, width: 10, depth: 7, height: 5.0, color: "#b91c1c", roofColor: "#fefce8", description: "Trabalhe capinando os canteiros ou colha hortaliças frescas." }
  ];

  // Bebedouro Público da Praça Central
  const FOUNTAIN_DRINKER = {
    id: "bebedouro-praca",
    name: "BEBEDOURO PÚBLICO DA PRAÇA",
    tag: "HIDRATAÇÃO GRATUITA",
    x: 0,
    z: -3.2,
    isWaterFountain: true,
    description: "Água potável gratuita para toda a população! Beba água sempre que passar pela praça."
  };

  const BENCHES = [
    { id: "banco-1", name: "BANCO DA PRAÇA (NOROESTE)", tag: "LEITURA & RELAXAMENTO", x: -6.2, z: -6.2, sitAngle: Math.PI / 4, isBench: true, description: "Sente-se à sombra da praça para ler um livro e renovar sua mente." },
    { id: "banco-2", name: "BANCO DA PRAÇA (NORDESTE)", tag: "LEITURA & RELAXAMENTO", x: 6.2, z: -6.2, sitAngle: -Math.PI / 4, isBench: true, description: "Sente-se à sombra da praça para ler um livro e renovar sua mente." },
    { id: "banco-3", name: "BANCO DA PRAÇA (SUDOESTE)", tag: "LEITURA & RELAXAMENTO", x: -6.2, z: 6.2, sitAngle: (3 * Math.PI) / 4, isBench: true, description: "Sente-se à sombra da praça para ler um livro e renovar sua mente." },
    { id: "banco-4", name: "BANCO DA PRAÇA (SUDESTE)", tag: "LEITURA & RELAXAMENTO", x: 6.2, z: 6.2, sitAngle: -(3 * Math.PI) / 4, isBench: true, description: "Sente-se à sombra da praça para ler um livro e renovar sua mente." }
  ];

  const LOTS = [-45, -27, -9, 9, 27, 45].map((lx, idx) => ({
    id: `lote-${idx}`, index: idx, name: `TERRENO GRANDE VILA NOVA #${idx + 1} (14x14m)`, tag: "LOTE RESIDENCIAL AMPLO",
    x: lx, z: 45, width: 14, depth: 14, isLot: true,
    description: "Terreno amplo 14x14m no bairro Vila Nova! Espaço de sobra para construir uma casa grande cercada com segurança."
  }));

  const SCHOOL_QUIZZES = [
    {
      id: "quiz-nivel-1",
      level: "1ª OPÇÃO • Ensino Fundamental (Algoritmos & Cidadania)",
      question: "Para que a iluminação pública da praça acenda automaticamente ao anoitecer, qual estrutura lógica usamos?",
      options: [
        { text: "Condicional (SE luminosidade menor que 30% ENTÃO ligar_postes)", correct: true },
        { text: "Repetição infinita sem ler o sensor de luz", correct: false },
        { text: "Variável fixa desligada durante toda a noite", correct: false }
      ],
      rewardPoints: 45,
      cert: "Ensino Fundamental Completo"
    },
    {
      id: "quiz-nivel-2",
      level: "2ª OPÇÃO • Formação Técnica & Diploma (Requer 10 Presenças na Escola)",
      requiresTenDays: true,
      question: "Se você guarda R$ 1.000,00 na Poupança rendendo 3% ao dia, quanto ganha de juros no primeiro dia?",
      options: [
        { text: "R$ 30,00 (3% de R$ 1.000,00)", correct: true },
        { text: "R$ 3,00 (apenas 3 reais fixos)", correct: false },
        { text: "R$ 300,00 (30% do valor)", correct: false }
      ],
      rewardPoints: 110,
      cert: "Diploma Técnico & Gestão"
    }
  ];

  let audioCtx = null;
  function playTone(freq, duration = 0.15, type = "sine", delay = 0) {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === "suspended") audioCtx.resume();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, audioCtx.currentTime + delay);
      gain.gain.setValueAtTime(0.07, audioCtx.currentTime + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + delay + duration);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(audioCtx.currentTime + delay);
      osc.stop(audioCtx.currentTime + delay + duration);
    } catch (_) {}
  }

  const sfx = {
    coin() { playTone(987, 0.1, "triangle", 0); playTone(1318, 0.2, "triangle", 0.08); },
    build() { playTone(260, 0.08, "square", 0); playTone(390, 0.1, "triangle", 0.05); },
    paint() { playTone(620, 0.1, "sine", 0); playTone(740, 0.12, "sine", 0.06); },
    success() { playTone(523, 0.12, "sine", 0); playTone(659, 0.12, "sine", 0.1); playTone(784, 0.25, "sine", 0.2); },
    heal() { playTone(440, 0.16, "sine", 0); playTone(554, 0.22, "sine", 0.1); },
    drinkWater() { playTone(580, 0.1, "sine", 0); playTone(720, 0.14, "sine", 0.09); playTone(880, 0.18, "sine", 0.18); },
    chime() { playTone(523.25, 0.35, "sine", 0); playTone(659.25, 0.35, "sine", 0.18); playTone(783.99, 0.5, "sine", 0.36); },
    guitarStrum() {
      playTone(164.81, 0.45, "triangle", 0.00);
      playTone(246.94, 0.45, "triangle", 0.05);
      playTone(329.63, 0.45, "triangle", 0.10);
      playTone(392.00, 0.50, "triangle", 0.15);
    },
    washSound() { playTone(480, 0.12, "sine", 0); playTone(640, 0.12, "sine", 0.08); },
    workTick() { playTone(320, 0.06, "square", 0); },
    stamp() { playTone(160, 0.08, "square", 0); playTone(110, 0.1, "triangle", 0.04); },
    typeKey() { playTone(750 + Math.random() * 180, 0.03, "triangle", 0); },
    hoeHit() { playTone(180, 0.09, "triangle", 0); playTone(120, 0.08, "sine", 0.04); },
    kick() { playTone(140, 0.12, "sine", 0); playTone(95, 0.15, "triangle", 0.03); },
    pageTurn() { playTone(720, 0.05, "sine", 0); },
    snore() { playTone(190, 0.25, "sine", 0); playTone(165, 0.3, "sine", 0.25); },
    robbery() { playTone(180, 0.2, "sawtooth", 0); playTone(130, 0.35, "sawtooth", 0.15); },
    ambulance() { playTone(660, 0.22, "sawtooth", 0); playTone(480, 0.25, "sawtooth", 0.22); },
    alert() { playTone(220, 0.18, "sawtooth", 0); }
  };

  const STORAGE_KEY = "vida_na_terra_students_v4";
  const playerState = {
    name: "Novo Habitante",
    educationLevel: "Estudante (Sem Diploma)",
    schoolAttendance: 0,
    level1Passed: false,
    hasDiploma: false,
    money: GAME_CONFIG.initialMoney,
    savings: 0,
    loanDebt: 0,
    ateToday: false,
    drankToday: false,
    isWeak: false,
    medicalDebt: 0,
    dayCount: 1,
    life: GAME_CONFIG.initialLife,
    econPoints: GAME_CONFIG.initialEconPoints,
    hasRentPaid: false,
    hasCar: false,
    ownedLotId: null,
    inventory: { tijolo: 6, telha: 2, porta: 1, janela: 1, cerca: 6, grama: 4, tinta: 1 },
    furnitureInventory: { cama: 0, sofa: 0, mesa: 0, geladeira: 0, fogao: 0, tv: 0 },
    selectedPaintColor: PAINT_COLORS[0].hex,
    placedBlocks: [],
    placedFurniture: [],
    completedMissions: [],
    portfolio: []
  };

  function calculateBalanceIndex() {
    const V = Math.max(1, Math.min(100, playerState.life));
    const P = Math.max(1, Math.min(100, (playerState.econPoints / 500) * 100));
    return Math.round((2 * V * P) / (V + P));
  }

  function saveLocal() {
    try {
      const id = playerState.name.toLowerCase().replace(/[^a-z0-9]/g, "_");
      const map = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      map[id] = { ...playerState, id, balanceIndex: calculateBalanceIndex(), updatedAt: new Date().toISOString() };
      localStorage.setItem(STORAGE_KEY, JSON.stringify(map));
    } catch (_) {}
  }

  // Painel superior direito
  const statusStrip = document.createElement("div");
  statusStrip.style.cssText = `
    position: fixed; top: 82px; right: 16px; z-index: 15;
    background: rgba(15, 23, 42, 0.88); border: 1px solid rgba(255,255,255,0.18);
    padding: 9px 14px; border-radius: 12px; color: #f8fafc;
    font-family: Inter, sans-serif; font-size: 12px; font-weight: 600;
    display: flex; flex-direction: column; gap: 4px; backdrop-filter: blur(8px);
    box-shadow: 0 8px 20px rgba(0,0,0,0.3);
  `;
  statusStrip.innerHTML = `
    <div style="display:flex;align-items:center;gap:8px;font-weight:700;">
      <span id="time-icon">☀️</span><span id="time-clock">Dia 1 • 08:00</span>
    </div>
    <div id="hud-school-freq" style="color:#93c5fd;">🎓 Escola: 0/10 presenças (Sem Diploma)</div>
    <div id="hud-bank-info" style="color:#6ee7b7;">🏦 Poupança: R$ 0,00</div>
    <div id="hud-meal-reminder" style="color:#fbbf24;">🍽️ Comida & Água: Pendente</div>
  `;
  document.body.appendChild(statusStrip);

  function updateHUD() {
    const eq = calculateBalanceIndex();
    const elNome = document.getElementById("hud-nome");
    if (elNome) elNome.textContent = playerState.name;
    const elForm = document.getElementById("hud-formacao");
    if (elForm) elForm.textContent = `Formação: ${playerState.educationLevel}`;
    const elVida = document.getElementById("val-vida");
    if (elVida) elVida.textContent = `${playerState.life} / 100${playerState.isWeak ? " (FRACO)" : ""}`;
    const barVida = document.getElementById("bar-vida");
    if (barVida) {
      barVida.style.width = `${playerState.life}%`;
      barVida.style.background = playerState.life < 30 ? "#ef4444" : "";
    }
    const elDin = document.getElementById("val-dinheiro");
    if (elDin) elDin.textContent = playerState.money.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    const elPts = document.getElementById("val-pontos");
    if (elPts) elPts.textContent = `${playerState.econPoints} pts`;
    const elEq = document.getElementById("val-equilibrio");
    if (elEq) elEq.textContent = `${eq}%`;

    const freqEl = document.getElementById("hud-school-freq");
    if (freqEl) {
      freqEl.style.color = playerState.hasDiploma ? "#4ade80" : "#93c5fd";
      freqEl.textContent = playerState.hasDiploma
        ? `🎓 Diploma Conquistado! (${playerState.schoolAttendance} aulas)`
        : `🎓 Escola: ${playerState.schoolAttendance}/10 presenças`;
    }

    const bankEl = document.getElementById("hud-bank-info");
    if (bankEl) {
      const savTxt = playerState.savings.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
      const debtTxt = playerState.loanDebt > 0 ? ` | Dívida: ${playerState.loanDebt.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}` : "";
      bankEl.textContent = `🏦 Poupança: ${savTxt}${debtTxt}`;
    }

    const mealEl = document.getElementById("hud-meal-reminder");
    if (mealEl) {
      const ok = playerState.ateToday && playerState.drankToday;
      mealEl.style.color = ok ? "#4ade80" : (playerState.isWeak ? "#f87171" : "#fbbf24");
      mealEl.textContent = ok
        ? "🍽️ Comida & Água hoje: OK ✅"
        : `🍽️ Comida: ${playerState.ateToday ? "OK" : "Falta"} | 💧 Água: ${playerState.drankToday ? "OK" : "Falta"}${playerState.isWeak ? " ⚠️ FRACO!" : ""}`;
    }
    saveLocal();
  }

  let triggerFaintCallback = null;

  function modifyStats({ money = 0, life = 0, econPoints = 0 }) {
    playerState.money = Math.max(0, Math.round((playerState.money + money) * 100) / 100);
    playerState.life = Math.max(0, Math.min(100, playerState.life + life));
    playerState.econPoints = Math.max(0, playerState.econPoints + econPoints);

    if (playerState.life > 30 && playerState.ateToday && playerState.drankToday) {
      playerState.isWeak = false;
    } else if (playerState.life < 30) {
      playerState.isWeak = true;
    }

    updateHUD();

    if (playerState.life <= 0 && typeof triggerFaintCallback === "function") {
      triggerFaintCallback();
    }
  }

  let onGameStartCallback = null;
  if (startBtn) {
    startBtn.addEventListener("click", () => {
      const inp = document.getElementById("player-name-input");
      const name = (inp ? inp.value.trim() : "") || "Visitante";
      if (inp) inp.blur();
      try {
        const id = name.toLowerCase().replace(/[^a-z0-9]/g, "_");
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")[id];
        if (saved) Object.assign(playerState, saved);
        else playerState.name = name;
      } catch (_) {
        playerState.name = name;
      }
      started = true;
      if (welcomeScreen) welcomeScreen.classList.add("hidden");
      updateHUD();
      if (typeof onGameStartCallback === "function") onGameStartCallback();
      notify(`Bem-vindo(a), ${playerState.name}! Use o Bebedouro da Praça (água grátis), Restaurante ou Hotel diariamente para não ficar fraco!`);
    });
  }

  if (typeof BABYLON === "undefined") {
    notify("⚠️ Erro ao carregar motor 3D Babylon.js.");
    return;
  }

  const canvas = document.getElementById("renderCanvas");
  const engine = new BABYLON.Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true });
  const scene = new BABYLON.Scene(engine);

  function makeMat(name, hex, spec = "#111111") {
    const mat = new BABYLON.StandardMaterial(name, scene);
    mat.diffuseColor = BABYLON.Color3.FromHexString(hex);
    mat.specularColor = BABYLON.Color3.FromHexString(spec);
    return mat;
  }

  function createSignTexture(text) {
    const tex = new BABYLON.DynamicTexture(`tex-${text}`, { width: 512, height: 128 }, scene, false);
    const ctx = tex.getContext();
    ctx.fillStyle = "#fefce8";
    ctx.fillRect(0, 0, 512, 128);
    ctx.strokeStyle = "#334155";
    ctx.lineWidth = 10;
    ctx.strokeRect(5, 5, 502, 118);
    ctx.font = "bold 30px Inter, Arial, sans-serif";
    ctx.fillStyle = "#1e293b";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 66);
    tex.update();
    return tex;
  }

  scene.clearColor = new BABYLON.Color4(0.52, 0.78, 0.96, 1);
  scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.0035;
  scene.fogColor = new BABYLON.Color3(0.75, 0.88, 0.96);
  scene.collisionsEnabled = true;

  const hemi = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene);
  hemi.intensity = 0.82;
  const sun = new BABYLON.DirectionalLight("sun", new BABYLON.Vector3(-0.6, -1, 0.4), scene);
  sun.position = new BABYLON.Vector3(35, 55, -35);
  sun.intensity = 0.85;

  const shadowGen = new BABYLON.ShadowGenerator(1024, sun);
  shadowGen.useBlurExponentialShadowMap = true;

  const ground = BABYLON.MeshBuilder.CreateGround("ground", { width: 170, height: 170 }, scene);
  ground.material = makeMat("grassMat", "#5aa14d");
  ground.receiveShadows = true;

  const plaza = BABYLON.MeshBuilder.CreateCylinder("plaza", { diameter: 21, height: 0.08, tessellation: 36 }, scene);
  plaza.position.y = 0.04; plaza.material = makeMat("plazaMat", "#e5dec9"); plaza.receiveShadows = true;

  const fountain = BABYLON.MeshBuilder.CreateCylinder("fountain", { diameter: 4.4, height: 0.65 }, scene);
  fountain.position.y = 0.32; fountain.material = makeMat("stoneMat", "#94a3b8");

  const water = BABYLON.MeshBuilder.CreateCylinder("water", { diameter: 3.8, height: 0.7 }, scene);
  water.position.y = 0.35; water.material = makeMat("waterMat", "#38bdf8", "#ffffff");

  // BEBEDOURO PÚBLICO NA PRAÇA (x = 0, z = -3.2)
  const drinkerGroup = new BABYLON.TransformNode("publicDrinker", scene);
  drinkerGroup.position.set(FOUNTAIN_DRINKER.x, 0, FOUNTAIN_DRINKER.z);
  const drinkerCol = BABYLON.MeshBuilder.CreateCylinder("drinkerCol", { height: 1.05, diameter: 0.36 }, scene);
  drinkerCol.parent = drinkerGroup; drinkerCol.position.y = 0.52; drinkerCol.material = makeMat("drinkerSteel", "#cbd5e1", "#ffffff");
  const drinkerBasin = BABYLON.MeshBuilder.CreateCylinder("drinkerBasin", { height: 0.14, diameter: 0.56 }, scene);
  drinkerBasin.parent = drinkerGroup; drinkerBasin.position.y = 1.06; drinkerBasin.material = makeMat("drinkerBasinMat", "#0284c7", "#ffffff");
  const drinkerJet = BABYLON.MeshBuilder.CreateCylinder("drinkerJet", { height: 0.22, diameter: 0.06 }, scene);
  drinkerJet.parent = drinkerGroup; drinkerJet.position.set(0, 1.18, 0.06); drinkerJet.rotation.x = 0.35; drinkerJet.material = makeMat("jetMat", "#7dd3fc", "#ffffff");

  const roadMat = makeMat("roadMat", "#334155");
  const roadNS = BABYLON.MeshBuilder.CreateBox("roadNS", { width: 7.5, height: 0.06, depth: 140 }, scene);
  roadNS.position.y = 0.03; roadNS.material = roadMat; roadNS.receiveShadows = true;

  const roadEW = BABYLON.MeshBuilder.CreateBox("roadEW", { width: 140, height: 0.06, depth: 7.5 }, scene);
  roadEW.position.y = 0.035; roadEW.material = roadMat; roadEW.receiveShadows = true;

  const benchMat = makeMat("benchMat", "#78350f");
  const lampPostMat = makeMat("lampPostMat", "#1e293b");
  const lampBulbMat = new BABYLON.StandardMaterial("lampBulbMat", scene);
  lampBulbMat.diffuseColor = new BABYLON.Color3(1, 0.95, 0.7);
  lampBulbMat.emissiveColor = new BABYLON.Color3(0.2, 0.2, 0.1);

  BENCHES.forEach((bInfo, i) => {
    const benchGroup = new BABYLON.TransformNode(bInfo.id, scene);
    benchGroup.position.set(bInfo.x, 0, bInfo.z);
    benchGroup.rotation.y = bInfo.sitAngle;

    const seat = BABYLON.MeshBuilder.CreateBox(`seat-${i}`, { width: 2.2, height: 0.14, depth: 0.7 }, scene);
    seat.parent = benchGroup; seat.position.y = 0.48; seat.material = benchMat;
    const backrest = BABYLON.MeshBuilder.CreateBox(`back-${i}`, { width: 2.2, height: 0.52, depth: 0.12 }, scene);
    backrest.parent = benchGroup; backrest.position.set(0, 0.78, -0.3); backrest.material = benchMat;

    [-0.85, 0.85].forEach((lx, li) => {
      const leg = BABYLON.MeshBuilder.CreateBox(`bleg-${i}-${li}`, { width: 0.15, height: 0.48, depth: 0.65 }, scene);
      leg.parent = benchGroup; leg.position.set(lx, 0.24, 0); leg.material = lampPostMat;
    });

    const pole = BABYLON.MeshBuilder.CreateCylinder(`pole-${i}`, { height: 4.2, diameter: 0.16 }, scene);
    pole.position.set(bInfo.x * 1.42, 2.1, bInfo.z * 1.42); pole.material = lampPostMat;
    const bulb = BABYLON.MeshBuilder.CreateSphere(`bulb-${i}`, { diameter: 0.45 }, scene);
    bulb.position.set(bInfo.x * 1.42, 4.25, bInfo.z * 1.42); bulb.material = lampBulbMat;
  });

  const windowMat = new BABYLON.StandardMaterial("winMat", scene);
  windowMat.diffuseColor = BABYLON.Color3.FromHexString("#bae6fd");
  windowMat.emissiveColor = new BABYLON.Color3(0.15, 0.28, 0.38);

  BUILDINGS.forEach((b) => {
    const base = BABYLON.MeshBuilder.CreateBox(b.id, { width: b.width, depth: b.depth, height: b.height }, scene);
    base.position.set(b.x, b.height / 2, b.z);
    base.material = makeMat(`${b.id}-mat`, b.color);
    if (!b.isFlatArena) {
      base.checkCollisions = true;
    }
    base.receiveShadows = true;
    shadowGen.addShadowCaster(base);

    if (b.height > 1) {
      const roof = BABYLON.MeshBuilder.CreateBox(`${b.id}-roof`, { width: b.width + 0.6, depth: b.depth + 0.6, height: 0.45 }, scene);
      roof.position.set(b.x, b.height + 0.2, b.z);
      roof.material = makeMat(`${b.id}-roofMat`, b.roofColor);

      const facingCenter = b.z > 0 ? -1 : 1;
      const frontZ = b.z + facingCenter * (b.depth / 2 + 0.07);

      const door = BABYLON.MeshBuilder.CreateBox(`${b.id}-door`, { width: 1.7, height: 2.4, depth: 0.14 }, scene);
      door.position.set(b.x, 1.2, frontZ);
      door.material = makeMat(`${b.id}-doorMat`, "#1e293b");

      [-b.width * 0.28, b.width * 0.28].forEach((offsetX, wIdx) => {
        const win = BABYLON.MeshBuilder.CreateBox(`${b.id}-win-${wIdx}`, { width: 1.6, height: 1.3, depth: 0.12 }, scene);
        win.position.set(b.x + offsetX, 2.2, frontZ);
        win.material = windowMat;
      });

      const sign = BABYLON.MeshBuilder.CreateBox(`${b.id}-sign`, { width: Math.min(b.width * 0.85, 5.6), height: 0.9, depth: 0.14 }, scene);
      sign.position.set(b.x, Math.min(b.height - 0.75, 4.1), frontZ);
      if (facingCenter > 0) sign.rotation.y = Math.PI;
      const signMat = new BABYLON.StandardMaterial(`${b.id}-signMat`, scene);
      signMat.diffuseTexture = createSignTexture(b.name);
      sign.material = signMat;
    }
  });

  // Carteira Escolar 3D
  const schoolDeskGroup = new BABYLON.TransformNode("schoolDesk", scene);
  schoolDeskGroup.position.set(-16, 0, -9.6);
  const sChairSeat = BABYLON.MeshBuilder.CreateBox("sChairSeat", { width: 0.65, height: 0.1, depth: 0.65 }, scene);
  sChairSeat.parent = schoolDeskGroup; sChairSeat.position.set(0, 0.45, 0.45); sChairSeat.material = makeMat("sWood", "#92400e");
  const sChairBack = BABYLON.MeshBuilder.CreateBox("sChairBack", { width: 0.65, height: 0.5, depth: 0.08 }, scene);
  sChairBack.parent = schoolDeskGroup; sChairBack.position.set(0, 0.72, 0.75); sChairBack.material = makeMat("sWood2", "#92400e");
  const sTableTop = BABYLON.MeshBuilder.CreateBox("sTableTop", { width: 0.95, height: 0.08, depth: 0.65 }, scene);
  sTableTop.parent = schoolDeskGroup; sTableTop.position.set(0, 0.76, -0.2); sTableTop.material = makeMat("sTop", "#fef3c7");
  const sTableLeg = BABYLON.MeshBuilder.CreateBox("sTableLeg", { width: 0.85, height: 0.74, depth: 0.12 }, scene);
  sTableLeg.parent = schoolDeskGroup; sTableLeg.position.set(0, 0.37, -0.2); sTableLeg.material = makeMat("sLeg", "#334155");

  // Carro em Exposição na Concessionária
  const dealerCar = new BABYLON.TransformNode("dealerCar", scene);
  dealerCar.position.set(-34, 0, -27.8);
  const dCarBody = BABYLON.MeshBuilder.CreateBox("dCarBody", { width: 2.0, height: 0.72, depth: 3.6 }, scene);
  dCarBody.parent = dealerCar; dCarBody.position.y = 0.68; dCarBody.material = makeMat("dCarMat", "#2563eb", "#ffffff"); dCarBody.checkCollisions = true;
  const dCarCabin = BABYLON.MeshBuilder.CreateBox("dCarCabin", { width: 1.75, height: 0.62, depth: 1.9 }, scene);
  dCarCabin.parent = dealerCar; dCarCabin.position.set(0, 1.3, -0.15); dCarCabin.material = makeMat("dCabMat", "#93c5fd");

  // Carro Próprio do Jogador
  const ownedCarNode = new BABYLON.TransformNode("ownedCarNode", scene);
  const oCarBody = BABYLON.MeshBuilder.CreateBox("oCarBody", { width: 2.0, height: 0.72, depth: 3.6 }, scene);
  oCarBody.parent = ownedCarNode; oCarBody.position.y = 0.68; oCarBody.material = makeMat("oCarMat", "#dc2626", "#ffffff");
  const oCarCabin = BABYLON.MeshBuilder.CreateBox("oCarCabin", { width: 1.75, height: 0.62, depth: 1.9 }, scene);
  oCarCabin.parent = ownedCarNode; oCarCabin.position.set(0, 1.3, -0.15); oCarCabin.material = makeMat("oCabMat", "#fecaca");
  ownedCarNode.setEnabled(false);

  // Sofá de demonstração na Loja de Móveis
  const storeSofaDemo = BABYLON.MeshBuilder.CreateBox("storeSofaDemo", { width: 2.0, height: 0.75, depth: 0.9 }, scene);
  storeSofaDemo.position.set(34, 0.38, -26.5); storeSofaDemo.material = makeMat("sofaDemoMat", "#0284c7"); storeSofaDemo.checkCollisions = true;

  // Mesas do Restaurante
  const restTable = BABYLON.MeshBuilder.CreateCylinder("restTable", { height: 0.08, diameter: 1.4 }, scene);
  restTable.position.set(10.3, 0.78, 2); restTable.material = makeMat("restTabMat", "#fef3c7");
  const restLeg = BABYLON.MeshBuilder.CreateCylinder("restLeg", { height: 0.78, diameter: 0.14 }, scene);
  restLeg.position.set(10.3, 0.39, 2); restLeg.material = makeMat("restLegMat", "#451a03");

  // Caixa Eletrônico 3D
  const atmBody = BABYLON.MeshBuilder.CreateBox("atmMachine", { width: 1.3, height: 2.1, depth: 0.8 }, scene);
  atmBody.position.set(34, 1.05, 13.5); atmBody.material = makeMat("atmMat", "#1e293b"); atmBody.checkCollisions = true;
  const atmScreen = BABYLON.MeshBuilder.CreateBox("atmScreen", { width: 0.9, height: 0.65, depth: 0.08 }, scene);
  atmScreen.position.set(34, 1.35, 13.08);
  const atmScreenMat = new BABYLON.StandardMaterial("atmScreenMat", scene);
  atmScreenMat.diffuseColor = new BABYLON.Color3(0.2, 0.9, 0.6);
  atmScreenMat.emissiveColor = new BABYLON.Color3(0.1, 0.6, 0.35);
  atmScreen.material = atmScreenMat;

  // Mesa de Escritório
  const officeDesk = BABYLON.MeshBuilder.CreateBox("officeDesk", { width: 2.6, height: 0.82, depth: 1.2 }, scene);
  officeDesk.position.set(-34, 0.41, 12.6); officeDesk.material = makeMat("deskMat", "#78350f"); officeDesk.checkCollisions = true;
  const monitorStand = BABYLON.MeshBuilder.CreateBox("monStand", { width: 0.95, height: 0.62, depth: 0.12 }, scene);
  monitorStand.position.set(-34.4, 1.18, 12.8); monitorStand.material = makeMat("monMat", "#0f172a");
  const docStack = BABYLON.MeshBuilder.CreateBox("docStack", { width: 0.55, height: 0.08, depth: 0.7 }, scene);
  docStack.position.set(-33.4, 0.86, 12.5); docStack.material = makeMat("docMat", "#f8fafc");

  // Palco Cultural
  const cultureStage = BABYLON.MeshBuilder.CreateBox("cultureStage", { width: 5.5, height: 0.35, depth: 3.2 }, scene);
  cultureStage.position.set(0, 0.17, 26.2); cultureStage.material = makeMat("stageMat", "#701a75");

  // Tapete e Genuflexório da Igreja
  const churchCarpet = BABYLON.MeshBuilder.CreateBox("churchCarpet", { width: 2.4, height: 0.04, depth: 1.8 }, scene);
  churchCarpet.position.set(-28.4, 0.02, 2); churchCarpet.material = makeMat("carpetMat", "#991b1b");
  const kneelerPad = BABYLON.MeshBuilder.CreateBox("kneelerPad", { width: 0.55, height: 0.16, depth: 1.3 }, scene);
  kneelerPad.position.set(-28.8, 0.08, 2); kneelerPad.material = makeMat("kneelerMat", "#78350f");
  const kneelerRail = BABYLON.MeshBuilder.CreateBox("kneelerRail", { width: 0.35, height: 0.75, depth: 1.3 }, scene);
  kneelerRail.position.set(-29.25, 0.38, 2); kneelerRail.material = makeMat("kneelerRailMat", "#451a03");

  // Cama do Hotel + Mesa de Café da Manhã do Hotel
  const bedFrame = BABYLON.MeshBuilder.CreateBox("hotelBedFrame", { width: 1.5, height: 0.45, depth: 2.3 }, scene);
  bedFrame.position.set(-16, 0.25, -26.3); bedFrame.material = makeMat("bedWood", "#78350f"); bedFrame.checkCollisions = true;
  const mattress = BABYLON.MeshBuilder.CreateBox("hotelMattress", { width: 1.38, height: 0.25, depth: 2.15 }, scene);
  mattress.position.set(-16, 0.56, -26.3); mattress.material = makeMat("mattressMat", "#f8fafc");
  const blanket = BABYLON.MeshBuilder.CreateBox("hotelBlanket", { width: 1.4, height: 0.28, depth: 1.35 }, scene);
  blanket.position.set(-16, 0.58, -25.9); blanket.material = makeMat("blanketMat", "#7c3aed");
  const pillow = BABYLON.MeshBuilder.CreateBox("hotelPillow", { width: 0.95, height: 0.18, depth: 0.45 }, scene);
  pillow.position.set(-16, 0.73, -27.1); pillow.material = makeMat("pillowMat", "#e2e8f0");

  const hotelBreakfastTable = BABYLON.MeshBuilder.CreateCylinder("hotelBTable", { height: 0.08, diameter: 1.3 }, scene);
  hotelBreakfastTable.position.set(-13.3, 0.78, -26.3); hotelBreakfastTable.material = makeMat("hTabMat", "#fef3c7");
  const hotelBreakfastLeg = BABYLON.MeshBuilder.CreateCylinder("hotelBLeg", { height: 0.78, diameter: 0.14 }, scene);
  hotelBreakfastLeg.position.set(-13.3, 0.39, -26.3); hotelBreakfastLeg.material = makeMat("hLegMat", "#451a03");

  // Carro 3D na Oficina Mecânica
  const carGroup = new BABYLON.TransformNode("mechanicCar", scene);
  carGroup.position.set(16, 0, -26.2);
  const carBody = BABYLON.MeshBuilder.CreateBox("carBody", { width: 2.1, height: 0.75, depth: 3.8 }, scene);
  carBody.parent = carGroup; carBody.position.y = 0.72; carBody.material = makeMat("carPaint", "#ef4444"); carBody.checkCollisions = true;
  const carCabin = BABYLON.MeshBuilder.CreateBox("carCabin", { width: 1.85, height: 0.65, depth: 2.0 }, scene);
  carCabin.parent = carGroup; carCabin.position.set(0, 1.35, -0.2); carCabin.material = makeMat("carCabinMat", "#fecaca");

  const wheelMat = makeMat("tireMat", "#0f172a");
  const rimMat = makeMat("rimMat", "#cbd5e1");
  let targetWheel = null;

  [[-1.08, 1.15], [1.08, 1.15], [-1.08, -1.15], [1.08, -1.15]].forEach(([wx, wz], idx) => {
    const tire = BABYLON.MeshBuilder.CreateCylinder(`tire-${idx}`, { height: 0.28, diameter: 0.76 }, scene);
    tire.parent = carGroup; tire.rotation.z = Math.PI / 2; tire.position.set(wx, 0.42, wz); tire.material = wheelMat;
    const rim = BABYLON.MeshBuilder.CreateCylinder(`rim-${idx}`, { height: 0.3, diameter: 0.4 }, scene);
    rim.parent = tire; rim.material = rimMat;
    if (idx === 0) targetWheel = tire;
  });

  // Arena Esportiva
  const goalPostMat = makeMat("goalMat", "#ffffff");
  const leftPost = BABYLON.MeshBuilder.CreateCylinder("goalLeft", { height: 2.2, diameter: 0.14 }, scene);
  leftPost.position.set(32.2, 1.1, -3.2); leftPost.material = goalPostMat;
  const rightPost = BABYLON.MeshBuilder.CreateCylinder("goalRight", { height: 2.2, diameter: 0.14 }, scene);
  rightPost.position.set(35.8, 1.1, -3.2); rightPost.material = goalPostMat;
  const crossBar = BABYLON.MeshBuilder.CreateCylinder("goalTop", { height: 3.75, diameter: 0.14 }, scene);
  crossBar.rotation.z = Math.PI / 2; crossBar.position.set(34, 2.2, -3.2); crossBar.material = goalPostMat;

  const soccerBall = BABYLON.MeshBuilder.CreateSphere("soccerBall", { diameter: 0.48, segments: 12 }, scene);
  soccerBall.position.set(34, 0.36, 3.0);
  soccerBall.material = makeMat("ballMat", "#ffffff", "#ffffff");

  // Depósito, Esteira da Fábrica e Canteiros
  const brickPile = BABYLON.MeshBuilder.CreateBox("brickPile", { width: 1.6, height: 0.9, depth: 1.2 }, scene);
  brickPile.position.set(31.5, 0.45, -12.5); brickPile.material = makeMat("brickPileMat", "#c2410c"); brickPile.checkCollisions = true;
  const tilePile = BABYLON.MeshBuilder.CreateBox("tilePile", { width: 1.6, height: 0.7, depth: 1.2 }, scene);
  tilePile.position.set(36.5, 0.35, -12.5); tilePile.material = makeMat("tilePileMat", "#7f1d1d"); tilePile.checkCollisions = true;

  const conveyor = BABYLON.MeshBuilder.CreateBox("conveyorBelt", { width: 6.5, height: 0.95, depth: 1.4 }, scene);
  conveyor.position.set(-34, 0.48, -11.5); conveyor.material = makeMat("convMat", "#1e293b"); conveyor.checkCollisions = true;
  const productBox = BABYLON.MeshBuilder.CreateBox("factoryProduct", { width: 0.75, height: 0.55, depth: 0.75 }, scene);
  productBox.position.set(-35.8, 1.22, -11.5); productBox.material = makeMat("prodMat", "#38bdf8");

  const soilMat = makeMat("soilMat", "#5c3a21");
  const cropMat = makeMat("cropMat", "#22c55e");
  const weedMat = makeMat("weedMat", "#a3e635");
  const weedsMeshes = [];

  [-9, -3, 3, 9].forEach((cx, idx) => {
    const bed = BABYLON.MeshBuilder.CreateBox(`canteiro-${idx}`, { width: 4.2, height: 0.16, depth: 6.0 }, scene);
    bed.position.set(cx, 0.08, -43); bed.material = soilMat;
    for (let row = -2; row <= 2; row += 1.3) {
      const plant = BABYLON.MeshBuilder.CreateSphere(`planta-${idx}-${row}`, { diameter: 0.65, segments: 6 }, scene);
      plant.position.set(cx - 0.5, 0.35, -43 + row); plant.material = cropMat;
      const weed = BABYLON.MeshBuilder.CreateBox(`mato-${idx}-${row}`, { width: 0.45, height: 0.55, depth: 0.45 }, scene);
      weed.position.set(cx + 0.9, 0.32, -43 + row); weed.rotation.y = row; weed.material = weedMat;
      weedsMeshes.push(weed);
    }
  });

  // Lotes Grandes 14x14m
  const lotMat = makeMat("lotMat", "#65a30d");
  const lotOwnedMat = makeMat("lotOwnedMat", "#a3e635");
  const lotMeshes = {};

  LOTS.forEach((lot) => {
    const mesh = BABYLON.MeshBuilder.CreateBox(lot.id, { width: lot.width, height: 0.08, depth: lot.depth }, scene);
    mesh.position.set(lot.x, 0.04, lot.z); mesh.material = lotMat;
    lotMeshes[lot.id] = mesh;

    const post = BABYLON.MeshBuilder.CreateCylinder(`${lot.id}-post`, { height: 1.5, diameter: 0.14 }, scene);
    post.position.set(lot.x - 6.5, 0.75, lot.z - 6.8); post.material = makeMat(`${lot.id}-postMat`, "#475569");
    const board = BABYLON.MeshBuilder.CreateBox(`${lot.id}-board`, { width: 2.3, height: 0.6, depth: 0.08 }, scene);
    board.position.set(lot.x - 6.5, 1.45, lot.z - 6.8);
    const bMat = new BABYLON.StandardMaterial(`${lot.id}-bMat`, scene);
    bMat.diffuseTexture = createSignTexture(`LOTE #${lot.index + 1} (14m)`);
    board.material = bMat;
  });

  // Sistema Duplo de Inventário
  const placedMeshesMap = new Map();
  const placedFurnitureMap = new Map();
  let activeEditorMode = null;

  const BUILD_KEYS = ["tijolo", "telha", "porta", "janela", "cerca", "grama", "tinta"];
  const FURNITURE_KEYS = ["cama", "sofa", "mesa", "geladeira", "fogao", "tv"];
  let selectedToolIndex = 0;
  let selectedFurnitureIndex = 0;

  const ghostBox = BABYLON.MeshBuilder.CreateBox("buildGhost", { width: 1.0, height: 1.0, depth: 1.0 }, scene);
  const ghostMat = new BABYLON.StandardMaterial("ghostMat", scene);
  ghostMat.diffuseColor = new BABYLON.Color3(0.2, 0.9, 1.0);
  ghostMat.alpha = 0.48;
  ghostBox.material = ghostMat;
  ghostBox.isVisible = false;

  const hotbar = document.createElement("div");
  hotbar.id = "minecraft-hotbar";
  hotbar.style.cssText = `
    position: fixed; bottom: 82px; left: 50%; transform: translateX(-50%);
    display: none; gap: 6px; padding: 8px 12px; border-radius: 14px;
    background: rgba(15, 23, 42, 0.94); border: 1px solid rgba(255,255,255,0.22);
    z-index: 25; color: #fff; font-family: Inter, sans-serif; font-size: 12px;
    box-shadow: 0 12px 30px rgba(0,0,0,0.45); flex-wrap: wrap; justify-content: center;
  `;
  document.body.appendChild(hotbar);

  function renderHotbar() {
    if (!activeEditorMode) { hotbar.style.display = "none"; return; }
    hotbar.style.display = "flex";

    if (activeEditorMode === "build") {
      const itemsHtml = BUILD_KEYS.map((key, idx) => {
        const cat = MATERIALS_CATALOG[key];
        const count = playerState.inventory[key] || 0;
        const active = idx === selectedToolIndex;
        const border = active ? "2px solid #38bdf8" : "1px solid rgba(255,255,255,0.18)";
        const bg = active ? "rgba(56, 189, 248, 0.22)" : "rgba(255,255,255,0.05)";
        const swatch = key === "tinta" ? playerState.selectedPaintColor : cat.color;
        return `
          <div data-idx="${idx}" style="cursor:pointer; padding:6px 9px; border-radius:9px; border:${border}; background:${bg}; display:flex; align-items:center; gap:6px;">
            <span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${swatch};border:1px solid #fff;"></span>
            <span><strong>[${cat.key}]</strong> ${cat.name.split(" ")[0]} <b>(${count})</b></span>
          </div>
        `;
      }).join("");

      hotbar.innerHTML = `<div style="width:100%;text-align:center;color:#38bdf8;font-weight:800;font-size:11px;">INVENTÁRIO 1: CONSTRUÇÃO & CERCA DE SEGURANÇA</div>${itemsHtml}<div style="width:100%; text-align:center; font-size:11px; color:#cbd5e1; margin-top:2px;"><strong>[ESPAÇO]</strong> Colocar/Pintar • <strong>[X]</strong> Remover • <strong>[C]</strong> Cor • <strong>[M]</strong> Ir p/ Móveis • <strong>[B]</strong> Sair</div>`;
      hotbar.querySelectorAll("[data-idx]").forEach((el) => {
        el.onclick = () => { selectedToolIndex = Number(el.getAttribute("data-idx")); renderHotbar(); };
      });
    } else if (activeEditorMode === "furniture") {
      const itemsHtml = FURNITURE_KEYS.map((key, idx) => {
        const cat = FURNITURE_CATALOG[key];
        const count = (playerState.furnitureInventory && playerState.furnitureInventory[key]) || 0;
        const active = idx === selectedFurnitureIndex;
        const border = active ? "2px solid #c084fc" : "1px solid rgba(255,255,255,0.18)";
        const bg = active ? "rgba(192, 132, 252, 0.22)" : "rgba(255,255,255,0.05)";
        return `
          <div data-fidx="${idx}" style="cursor:pointer; padding:6px 9px; border-radius:9px; border:${border}; background:${bg}; display:flex; align-items:center; gap:6px;">
            <span style="display:inline-block;width:12px;height:12px;border-radius:3px;background:${cat.color};border:1px solid #fff;"></span>
            <span><strong>[${cat.key}]</strong> ${cat.name.split(" ")[0]} <b>(${count})</b></span>
          </div>
        `;
      }).join("");

      hotbar.innerHTML = `<div style="width:100%;text-align:center;color:#d8b4fe;font-weight:800;font-size:11px;">INVENTÁRIO 2: MÓVEIS & ELETRODOMÉSTICOS</div>${itemsHtml}<div style="width:100%; text-align:center; font-size:11px; color:#cbd5e1; margin-top:2px;"><strong>[ESPAÇO]</strong> Colocar Móvel • <strong>[X]</strong> Guardar Móvel • <strong>[B]</strong> Ir p/ Construção • <strong>[M]</strong> Sair</div>`;
      hotbar.querySelectorAll("[data-fidx]").forEach((el) => {
        el.onclick = () => { selectedFurnitureIndex = Number(el.getAttribute("data-fidx")); renderHotbar(); };
      });
    }
  }

  function createBlockMesh(blockData) {
    const cat = MATERIALS_CATALOG[blockData.type] || MATERIALS_CATALOG.tijolo;
    const key = `${blockData.gx},${blockData.gy},${blockData.gz}`;
    if (placedMeshesMap.has(key)) { placedMeshesMap.get(key).mesh.dispose(); placedMeshesMap.delete(key); }
    const mesh = BABYLON.MeshBuilder.CreateBox(`blk-${key}`, { width: cat.width, height: cat.height, depth: cat.depth }, scene);
    mesh.position.set(blockData.gx, blockData.gy + cat.height / 2, blockData.gz);
    const mat = new BABYLON.StandardMaterial(`blkMat-${key}`, scene);
    mat.diffuseColor = BABYLON.Color3.FromHexString(blockData.color || cat.color);
    if (blockData.type === "janela") { mat.alpha = 0.72; mat.emissiveColor = new BABYLON.Color3(0.15, 0.35, 0.45); }
    mesh.material = mat;
    placedMeshesMap.set(key, { mesh, data: blockData });
  }

  function createFurnitureMesh(furnData) {
    const cat = FURNITURE_CATALOG[furnData.type] || FURNITURE_CATALOG.cama;
    const key = `${furnData.gx},${furnData.gz}`;
    if (placedFurnitureMap.has(key)) { placedFurnitureMap.get(key).mesh.dispose(); placedFurnitureMap.delete(key); }
    const mesh = BABYLON.MeshBuilder.CreateBox(`furn-${key}`, { width: cat.width, height: cat.height, depth: cat.depth }, scene);
    mesh.position.set(furnData.gx, cat.height / 2, furnData.gz);
    const mat = new BABYLON.StandardMaterial(`furnMat-${key}`, scene);
    mat.diffuseColor = BABYLON.Color3.FromHexString(cat.color);
    mesh.material = mat;
    placedFurnitureMap.set(key, { mesh, data: furnData });
  }

  function rebuildAllSavedItems() {
    placedMeshesMap.forEach((v) => v.mesh.dispose());
    placedMeshesMap.clear();
    (playerState.placedBlocks || []).forEach((blk) => createBlockMesh(blk));

    placedFurnitureMap.forEach((v) => v.mesh.dispose());
    placedFurnitureMap.clear();
    (playerState.placedFurniture || []).forEach((f) => createFurnitureMesh(f));

    const lot = getOwnedLot();
    if (playerState.hasCar && lot) {
      ownedCarNode.setEnabled(true);
      ownedCarNode.position.set(lot.x + 5.2, 0, lot.z - 8.5);
    }
  }

  function getOwnedLot() { return LOTS.find((l) => l.id === playerState.ownedLotId) || null; }
  function isInsideLot(x, z, lot) { return lot ? Math.abs(x - lot.x) <= 6.6 && Math.abs(z - lot.z) <= 6.6 : false; }

  function getTargetBuildCell() {
    const lot = getOwnedLot();
    if (!lot) return null;
    const gx = Math.round(player.position.x + Math.sin(player.rotation.y) * 1.45);
    const gz = Math.round(player.position.z + Math.cos(player.rotation.y) * 1.45);
    if (!isInsideLot(gx, gz, lot)) return null;
    let gy = 0;
    while (placedMeshesMap.has(`${gx},${gy},${gz}`) && gy < 4) gy += 1;
    return { gx, gy, gz };
  }

  function placeOrPaintBlock() {
    const lot = getOwnedLot();
    if (!lot) return notify("⚠️ Compre um terreno grande no Vila Nova primeiro!");
    const toolKey = BUILD_KEYS[selectedToolIndex];
    const cat = MATERIALS_CATALOG[toolKey];
    const count = playerState.inventory[toolKey] || 0;

    if (toolKey === "tinta") {
      if (count <= 0) { sfx.alert(); return notify("⚠️ Sem tinta! Compre no Depósito & Construção."); }
      const gx = Math.round(player.position.x + Math.sin(player.rotation.y) * 1.45);
      const gz = Math.round(player.position.z + Math.cos(player.rotation.y) * 1.45);
      let targetEntry = null;
      for (let y = 4; y >= 0; y--) {
        if (placedMeshesMap.has(`${gx},${y},${gz}`)) { targetEntry = placedMeshesMap.get(`${gx},${y},${gz}`); break; }
      }
      if (!targetEntry) return notify("🎨 Mire em uma parede ou cerca já colocada para pintar!");
      targetEntry.data.color = playerState.selectedPaintColor;
      targetEntry.mesh.material.diffuseColor = BABYLON.Color3.FromHexString(playerState.selectedPaintColor);
      playerState.inventory.tinta = Math.max(0, count - 1);
      sfx.paint(); renderHotbar(); saveLocal();
      return notify("🎨 Bloco pintado com sucesso!");
    }

    if (count <= 0) { sfx.alert(); return notify(`⚠️ Sem ${cat.name} no Inventário 1!`); }
    const cell = getTargetBuildCell();
    if (!cell) return notify("📐 Aproxime-se de dentro do seu terreno 14x14m no Vila Nova.");
    if (cell.gy > 0 && !cat.stackable) return notify(`⚠️ ${cat.name} deve ser colocado diretamente no chão.`);

    const blockData = { gx: cell.gx, gy: cell.gy, gz: cell.gz, type: toolKey, color: cat.color };
    playerState.placedBlocks.push(blockData);
    playerState.inventory[toolKey] = count - 1;
    createBlockMesh(blockData);
    modifyStats({ life: cat.lifeBonus || 1, econPoints: 4 });
    sfx.build(); renderHotbar();
  }

  function placeFurnitureItem() {
    const lot = getOwnedLot();
    if (!lot) return notify("⚠️ Compre um terreno grande no Vila Nova antes de mobiliar!");
    const fKey = FURNITURE_KEYS[selectedFurnitureIndex];
    const cat = FURNITURE_CATALOG[fKey];
    const count = (playerState.furnitureInventory && playerState.furnitureInventory[fKey]) || 0;
    if (count <= 0) { sfx.alert(); return notify(`⚠️ Você não tem ${cat.name} no Inventário 2! Compre na Loja de Móveis.`); }

    const gx = Math.round(player.position.x + Math.sin(player.rotation.y) * 1.6);
    const gz = Math.round(player.position.z + Math.cos(player.rotation.y) * 1.6);
    if (!isInsideLot(gx, gz, lot)) return notify("📐 Entre no seu terreno no Vila Nova para posicionar o móvel!");

    const furnData = { gx, gz, type: fKey };
    playerState.placedFurniture = (playerState.placedFurniture || []).filter((f) => !(f.gx === gx && f.gz === gz));
    playerState.placedFurniture.push(furnData);
    playerState.furnitureInventory[fKey] = count - 1;
    createFurnitureMesh(furnData);
    modifyStats({ life: cat.lifeBonus || 2, econPoints: 10 });
    sfx.build(); renderHotbar();
    notify(`🛋️ ${cat.name} posicionado na sua casa! +${cat.lifeBonus} VIDA e +10 pts.`);
  }

  function removeLastItemAtCursor() {
    const gx = Math.round(player.position.x + Math.sin(player.rotation.y) * 1.45);
    const gz = Math.round(player.position.z + Math.cos(player.rotation.y) * 1.45);

    if (activeEditorMode === "furniture") {
      const key = `${gx},${gz}`;
      if (placedFurnitureMap.has(key)) {
        const entry = placedFurnitureMap.get(key);
        entry.mesh.dispose();
        placedFurnitureMap.delete(key);
        playerState.placedFurniture = playerState.placedFurniture.filter((f) => !(f.gx === gx && f.gz === gz));
        playerState.furnitureInventory[entry.data.type] = (playerState.furnitureInventory[entry.data.type] || 0) + 1;
        sfx.build(); renderHotbar(); saveLocal();
        return notify(`♻️ ${FURNITURE_CATALOG[entry.data.type].name} guardado no Inventário 2.`);
      }
      return;
    }

    for (let y = 4; y >= 0; y--) {
      const key = `${gx},${y},${gz}`;
      if (placedMeshesMap.has(key)) {
        const entry = placedMeshesMap.get(key);
        entry.mesh.dispose();
        placedMeshesMap.delete(key);
        playerState.placedBlocks = playerState.placedBlocks.filter((b) => !(b.gx === gx && b.gy === y && b.gz === gz));
        playerState.inventory[entry.data.type] = (playerState.inventory[entry.data.type] || 0) + 1;
        sfx.build(); renderHotbar(); saveLocal();
        return notify(`♻️ ${MATERIALS_CATALOG[entry.data.type].name} recolhido.`);
      }
    }
  }

  // Árvores
  const trunkMat = makeMat("trunkMat", "#6d4c3d");
  const leafMat1 = makeMat("leafMat1", "#2d6a4f");
  const leafMat2 = makeMat("leafMat2", "#40916c");
  [[-9.5, -9.5], [9.5, -9.5], [-9.5, 9.5], [9.5, 9.5], [-25, -24], [-25, 24], [25, -24], [25, 24]].forEach(([tx, tz], idx) => {
    const trunk = BABYLON.MeshBuilder.CreateCylinder(`trunk-${idx}`, { height: 2.3, diameter: 0.55 }, scene);
    trunk.position.set(tx, 1.15, tz); trunk.material = trunkMat; trunk.checkCollisions = true;
    const crown = BABYLON.MeshBuilder.CreateSphere(`c-${idx}`, { diameter: 3.3, segments: 8 }, scene);
    crown.position.set(tx, 2.9, tz); crown.material = idx % 2 === 0 ? leafMat1 : leafMat2;
  });

  // Avatar Humanoide Articulado
  const player = BABYLON.MeshBuilder.CreateBox("playerRoot", { width: 0.7, height: 1.8, depth: 0.7 }, scene);
  player.position.set(0, 1.0, 11);
  player.isVisible = false;
  player.ellipsoid = new BABYLON.Vector3(0.38, 0.9, 0.38);

  const avatarGroup = new BABYLON.TransformNode("humanAvatar", scene);
  avatarGroup.parent = player;
  avatarGroup.position.y = -0.95;

  const skin = makeMat("skin", "#f1c27d");
  const hair = makeMat("hair", "#2c1e16");
  const shirt = makeMat("shirt", "#2563eb");
  const pants = makeMat("pants", "#1e293b");
  const shoes = makeMat("shoes", "#f8fafc");
  const eyes = makeMat("eyes", "#0f172a");

  const torso = BABYLON.MeshBuilder.CreateBox("torso", { width: 0.56, height: 0.68, depth: 0.3 }, scene);
  torso.parent = avatarGroup; torso.position.y = 1.12; torso.material = shirt;
  const head = BABYLON.MeshBuilder.CreateSphere("head", { diameter: 0.44, segments: 14 }, scene);
  head.parent = avatarGroup; head.position.y = 1.72; head.material = skin;
  const hairMesh = BABYLON.MeshBuilder.CreateSphere("hair", { diameter: 0.47, segments: 14 }, scene);
  hairMesh.parent = head; hairMesh.position.set(0, 0.05, -0.03); hairMesh.material = hair;

  [-0.08, 0.08].forEach((ex, i) => {
    const eye = BABYLON.MeshBuilder.CreateSphere(`eye-${i}`, { diameter: 0.055 }, scene);
    eye.parent = head; eye.position.set(ex, 0.02, 0.2); eye.material = eyes;
  });

  const leftArm = new BABYLON.TransformNode("leftArm", scene);
  leftArm.parent = avatarGroup; leftArm.position.set(-0.37, 1.4, 0);
  const rightArm = new BABYLON.TransformNode("rightArm", scene);
  rightArm.parent = avatarGroup; rightArm.position.set(0.37, 1.4, 0);

  [leftArm, rightArm].forEach((p, i) => {
    const sl = BABYLON.MeshBuilder.CreateBox(`sl-${i}`, { width: 0.16, height: 0.22, depth: 0.16 }, scene);
    sl.parent = p; sl.position.y = -0.1; sl.material = shirt;
    const arm = BABYLON.MeshBuilder.CreateCylinder(`arm-${i}`, { height: 0.44, diameter: 0.13 }, scene);
    arm.parent = p; arm.position.y = -0.36; arm.material = skin;
  });

  // Ferramentas e Objetos Carregados
  const hoeHandle = BABYLON.MeshBuilder.CreateCylinder("hoeHandle", { height: 1.55, diameter: 0.075 }, scene);
  hoeHandle.parent = rightArm; hoeHandle.position.set(0, -0.52, 0.35); hoeHandle.rotation.x = Math.PI / 2.2;
  hoeHandle.material = makeMat("woodTool", "#92400e"); hoeHandle.isVisible = false;
  const hoeBlade = BABYLON.MeshBuilder.CreateBox("hoeBlade", { width: 0.42, height: 0.24, depth: 0.06 }, scene);
  hoeBlade.parent = hoeHandle; hoeBlade.position.set(0, 0.72, -0.1); hoeBlade.rotation.x = Math.PI / 2;
  hoeBlade.material = makeMat("metalTool", "#cbd5e1"); hoeBlade.isVisible = false;
  function setHoeVisible(v) { hoeHandle.isVisible = v; hoeBlade.isVisible = v; }

  const wrenchTool = BABYLON.MeshBuilder.CreateBox("wrenchTool", { width: 0.1, height: 0.1, depth: 0.48 }, scene);
  wrenchTool.parent = rightArm; wrenchTool.position.set(0, -0.52, 0.22);
  wrenchTool.material = makeMat("wrenchMat", "#f59e0b"); wrenchTool.isVisible = false;

  const stampTool = BABYLON.MeshBuilder.CreateCylinder("stampTool", { height: 0.24, diameter: 0.16 }, scene);
  stampTool.parent = rightArm; stampTool.position.set(0, -0.56, 0.12);
  stampTool.material = makeMat("stampMat", "#dc2626"); stampTool.isVisible = false;

  // Caixa de Móvel Carregada nos Braços
  const carriedFurnitureBox = BABYLON.MeshBuilder.CreateBox("carriedFurnBox", { width: 0.65, height: 0.52, depth: 0.55 }, scene);
  carriedFurnitureBox.parent = avatarGroup;
  carriedFurnitureBox.position.set(0, 1.15, 0.48);
  carriedFurnitureBox.material = makeMat("carryBoxMat", "#b45309");
  carriedFurnitureBox.isVisible = false;

  // Cesta Básica Erguida Acima da Cabeça (Assistência Social da Prefeitura)
  const foodBasketGroup = new BABYLON.TransformNode("foodBasketGroup", scene);
  foodBasketGroup.parent = avatarGroup;
  foodBasketGroup.position.set(0, 2.15, 0.05);
  const basketCrate = BABYLON.MeshBuilder.CreateBox("basketCrate", { width: 0.68, height: 0.34, depth: 0.48 }, scene);
  basketCrate.parent = foodBasketGroup; basketCrate.material = makeMat("basketMat", "#d97706");
  const basketItem1 = BABYLON.MeshBuilder.CreateBox("basketItem1", { width: 0.22, height: 0.24, depth: 0.2 }, scene);
  basketItem1.parent = foodBasketGroup; basketItem1.position.set(-0.14, 0.18, 0); basketItem1.material = makeMat("riceMat", "#f8fafc");
  const basketItem2 = BABYLON.MeshBuilder.CreateCylinder("basketItem2", { height: 0.26, diameter: 0.16 }, scene);
  basketItem2.parent = foodBasketGroup; basketItem2.position.set(0.15, 0.18, 0); basketItem2.material = makeMat("waterBotMat", "#38bdf8");
  foodBasketGroup.setEnabled(false);

  // Esponja de Lavar Carro
  const washSponge = BABYLON.MeshBuilder.CreateBox("washSponge", { width: 0.24, height: 0.14, depth: 0.32 }, scene);
  washSponge.parent = rightArm; washSponge.position.set(0, -0.54, 0.15);
  washSponge.material = makeMat("spongeMat", "#facc15"); washSponge.isVisible = false;

  // Violão 3D
  const guitarGroup = new BABYLON.TransformNode("guitarGroup", scene);
  guitarGroup.parent = avatarGroup;
  guitarGroup.position.set(0.05, 1.0, 0.32);
  guitarGroup.rotation.z = -0.35;
  const guitarBody = BABYLON.MeshBuilder.CreateCylinder("guitarBody", { height: 0.14, diameter: 0.48 }, scene);
  guitarBody.parent = guitarGroup; guitarBody.rotation.x = Math.PI / 2; guitarBody.material = makeMat("guitarWood", "#b45309");
  const guitarHole = BABYLON.MeshBuilder.CreateCylinder("guitarHole", { height: 0.15, diameter: 0.16 }, scene);
  guitarHole.parent = guitarGroup; guitarHole.rotation.x = Math.PI / 2; guitarHole.material = makeMat("guitarHoleMat", "#1c1917");
  const guitarNeck = BABYLON.MeshBuilder.CreateBox("guitarNeck", { width: 0.09, height: 0.1, depth: 0.65 }, scene);
  guitarNeck.parent = guitarGroup; guitarNeck.rotation.y = Math.PI / 2; guitarNeck.position.set(-0.45, 0, 0); guitarNeck.material = makeMat("guitarNeckMat", "#451a03");
  function setGuitarVisible(v) { guitarGroup.setEnabled(v); }
  setGuitarVisible(false);

  // Livro / Caderno 3D
  const bookCover = BABYLON.MeshBuilder.CreateBox("bookCover", { width: 0.44, height: 0.04, depth: 0.32 }, scene);
  bookCover.parent = avatarGroup; bookCover.position.set(0, 0.92, 0.42); bookCover.rotation.x = 0.45;
  bookCover.material = makeMat("bookCoverMat", "#2563eb"); bookCover.isVisible = false;
  const bookPages = BABYLON.MeshBuilder.CreateBox("bookPages", { width: 0.4, height: 0.045, depth: 0.28 }, scene);
  bookPages.parent = bookCover; bookPages.position.y = 0.02;
  bookPages.material = makeMat("bookPagesMat", "#fefce8"); bookPages.isVisible = false;
  function setBookVisible(v) { bookCover.isVisible = v; bookPages.isVisible = v; }

  const leftLeg = new BABYLON.TransformNode("leftLeg", scene);
  leftLeg.parent = avatarGroup; leftLeg.position.set(-0.15, 0.78, 0);
  const rightLeg = new BABYLON.TransformNode("rightLeg", scene);
  rightLeg.parent = avatarGroup; rightLeg.position.set(0.15, 0.78, 0);

  [leftLeg, rightLeg].forEach((p, i) => {
    const leg = BABYLON.MeshBuilder.CreateBox(`leg-${i}`, { width: 0.2, height: 0.66, depth: 0.22 }, scene);
    leg.parent = p; leg.position.y = -0.33; leg.material = pants;
    const shoe = BABYLON.MeshBuilder.CreateBox(`shoe-${i}`, { width: 0.21, height: 0.12, depth: 0.3 }, scene);
    shoe.parent = p; shoe.position.set(0, -0.71, 0.04); shoe.material = shoes;
  });

  // Ladrão Noturno
  const thiefRoot = new BABYLON.TransformNode("nightThief", scene);
  thiefRoot.position.set(12, 0, 12);
  const thiefBody = BABYLON.MeshBuilder.CreateBox("thiefBody", { width: 0.58, height: 0.72, depth: 0.32 }, scene);
  thiefBody.parent = thiefRoot; thiefBody.position.y = 1.1; thiefBody.material = makeMat("thiefSuit", "#09090b");
  const thiefHead = BABYLON.MeshBuilder.CreateSphere("thiefHead", { diameter: 0.44 }, scene);
  thiefHead.parent = thiefRoot; thiefHead.position.y = 1.72; thiefHead.material = makeMat("thiefMask", "#18181b");
  const thiefBag = BABYLON.MeshBuilder.CreateSphere("thiefBag", { diameter: 0.42 }, scene);
  thiefBag.parent = thiefRoot; thiefBag.position.set(0.35, 1.15, -0.22); thiefBag.material = makeMat("bagMat", "#a16207");
  thiefRoot.setEnabled(false);

  let thiefAngle = 0;
  let robberyCooldown = 0;

  const camera = new BABYLON.ArcRotateCamera("cam", -Math.PI / 2, 1.18, 7.5, player.position.clone(), scene);
  camera.attachControl(canvas, true);
  camera.lowerRadiusLimit = 3.5; camera.upperRadiusLimit = 20;
  camera.lowerBetaLimit = 0.35; camera.upperBetaLimit = 1.42;
  camera.panningSensibility = 0;
  camera.inputs.removeByType("ArcRotateCameraKeyboardMoveInput");
  scene.activeCamera = camera;

  onGameStartCallback = () => {
    if (playerState.ownedLotId && lotMeshes[playerState.ownedLotId]) {
      lotMeshes[playerState.ownedLotId].material = lotOwnedMat;
    }
    rebuildAllSavedItems();
    if (canvas) canvas.focus();
  };

  // =========================================================================
  // DESMAIO POR FOME / SEDE / EXAUSTÃO -> UNIDADE DE SAÚDE (ATENDIMENTO PAGO)
  // =========================================================================
  let activeJob = null;

  function resetAvatarPose() {
    setHoeVisible(false); wrenchTool.isVisible = false; setBookVisible(false);
    stampTool.isVisible = false; setGuitarVisible(false);
    carriedFurnitureBox.isVisible = false; washSponge.isVisible = false;
    foodBasketGroup.setEnabled(false);
    avatarGroup.rotation.x = 0; avatarGroup.rotation.y = 0; avatarGroup.rotation.z = 0;
    avatarGroup.position.set(0, -0.95, 0);
    rightArm.rotation.x = 0; rightArm.rotation.z = 0; leftArm.rotation.x = 0; leftArm.rotation.z = 0;
    rightLeg.rotation.x = 0; leftLeg.rotation.x = 0; head.rotation.x = 0; head.rotation.y = 0;
    if (targetWheel) targetWheel.position.y = 0.42;
  }

  triggerFaintCallback = () => {
    if (activeJob && activeJob.type === "faint_hospital") return;
    document.getElementById("action-modal").classList.add("hidden");
    resetAvatarPose();
    sfx.ambulance();
    notify("🚑 VOCÊ DESMAIOU DE FRAQUEZA! Levado(a) às pressas para a Unidade de Saúde...");

    activeJob = {
      type: "faint_hospital",
      elapsed: 0,
      duration: 4.2,
      tickTimer: 0,
      onComplete: () => {
        player.position.set(16, 1.0, 10.5);
        const emergencyFee = 120;
        if (playerState.money >= emergencyFee) {
          playerState.money = Math.round((playerState.money - emergencyFee) * 100) / 100;
          notify("🏥 Atendimento de emergência concluído! Taxa hospitalar de R$ 120,00 paga. Vá comer e beber água!");
        } else {
          const paid = playerState.money;
          playerState.money = 0;
          notify(`🏥 Atendimento de emergência realizado (cobrado R$ ${paid.toFixed(2)} disponíveis). Se ficou sem dinheiro, peça Cesta Básica na Prefeitura!`);
        }
        playerState.life = 35;
        playerState.isWeak = true;
        updateHUD();
      }
    };
  };

  // Ciclo Dia / Noite + Fraqueza por Falta de Comida e Água
  let simHour = 8.0;
  let lastCheckedHour = 8;
  let mealReminderShownToday = false;

  function onNewDayStarts() {
    playerState.dayCount = (playerState.dayCount || 1) + 1;

    if (!playerState.ateToday || !playerState.drankToday) {
      playerState.isWeak = true;
      notify("🥵 Você virou o dia sem comer ou beber água! Ficou FRACO(A) (-18 VIDA) e está andando se arrastando!");
      modifyStats({ life: -18 });
    }
    playerState.ateToday = false;
    playerState.drankToday = false;
    mealReminderShownToday = false;

    if (playerState.savings > 0) {
      const interest = Math.round(playerState.savings * 0.03 * 100) / 100;
      playerState.savings = Math.round((playerState.savings + interest) * 100) / 100;
      notify(`🌅 Novo dia! Sua Poupança rendeu +R$ ${interest.toFixed(2)} de juros!`);
    }
    if (playerState.loanDebt > 0) {
      playerState.loanDebt = Math.round(playerState.loanDebt * 1.02 * 100) / 100;
    }
    updateHUD();
  }

  function updateDayNightCycle(delta) {
    const prevHour = simHour;
    simHour = (simHour + delta * 0.14) % 24;
    if (simHour < prevHour) onNewDayStarts();

    const curIntHour = Math.floor(simHour);
    if (curIntHour !== lastCheckedHour) {
      lastCheckedHour = curIntHour;
      if (curIntHour === 14 && (!playerState.ateToday || !playerState.drankToday) && !mealReminderShownToday) {
        mealReminderShownToday = true;
        sfx.alert();
        notify("🍽️💧 ALERTA DE SAÚDE: Beba água no Bebedouro da Praça e coma no Restaurante ou Hotel para não ficar fraco!");
      }
      if (curIntHour === 19 && (!playerState.ateToday || !playerState.drankToday)) {
        playerState.isWeak = true;
        modifyStats({ life: -8 });
        sfx.alert();
        notify("😵 Fome e sede! Você está fraco e andando se arrastando (-8 VIDA).");
      }
      if (curIntHour === 20) {
        sfx.alert();
        notify("🌙 Anoiteceu! Cuidado com o ladrão nas ruas — guarde seu dinheiro no Banco ou vá dormir!");
      }
    }

    const hh = String(curIntHour).padStart(2, "0");
    const mm = String(Math.floor((simHour % 1) * 60)).padStart(2, "0");
    const isNight = simHour >= 20 || simHour < 5.0;
    const isSunset = (simHour >= 17.5 && simHour < 20) || (simHour >= 5.0 && simHour < 7);

    const iconEl = document.getElementById("time-icon");
    const clockEl = document.getElementById("time-clock");

    if (isNight) {
      if (iconEl) iconEl.textContent = "🌙";
      if (clockEl) clockEl.textContent = `Dia ${playerState.dayCount} • ${hh}:${mm} (Noite)`;
      scene.clearColor = BABYLON.Color4.Lerp(scene.clearColor, new BABYLON.Color4(0.05, 0.08, 0.18, 1), 0.05);
      scene.fogColor = new BABYLON.Color3(0.06, 0.09, 0.2);
      hemi.intensity = 0.28; sun.intensity = 0.15;
      windowMat.emissiveColor = new BABYLON.Color3(0.95, 0.85, 0.45);
      lampBulbMat.emissiveColor = new BABYLON.Color3(1.0, 0.9, 0.5);
      thiefRoot.setEnabled(true);
    } else if (isSunset) {
      if (iconEl) iconEl.textContent = "🌅";
      if (clockEl) clockEl.textContent = `Dia ${playerState.dayCount} • ${hh}:${mm} (Entardecer)`;
      scene.clearColor = BABYLON.Color4.Lerp(scene.clearColor, new BABYLON.Color4(0.85, 0.48, 0.32, 1), 0.05);
      scene.fogColor = new BABYLON.Color3(0.85, 0.55, 0.4);
      hemi.intensity = 0.58; sun.intensity = 0.55;
      windowMat.emissiveColor = new BABYLON.Color3(0.45, 0.4, 0.25);
      lampBulbMat.emissiveColor = new BABYLON.Color3(0.7, 0.6, 0.3);
      thiefRoot.setEnabled(false);
    } else {
      if (iconEl) iconEl.textContent = "☀️";
      if (clockEl) clockEl.textContent = `Dia ${playerState.dayCount} • ${hh}:${mm} (Dia)`;
      scene.clearColor = BABYLON.Color4.Lerp(scene.clearColor, new BABYLON.Color4(0.52, 0.78, 0.96, 1), 0.05);
      scene.fogColor = new BABYLON.Color3(0.75, 0.88, 0.96);
      hemi.intensity = 0.84; sun.intensity = 0.88;
      windowMat.emissiveColor = new BABYLON.Color3(0.15, 0.28, 0.38);
      lampBulbMat.emissiveColor = new BABYLON.Color3(0.15, 0.15, 0.1);
      thiefRoot.setEnabled(false);
    }
  }

  function startAnimatedActivity({ type, targetPos, faceAngle, duration = 4.0, requiresEnergy = false, startMsg, onComplete }) {
    if (requiresEnergy && (playerState.life < 20 || playerState.isWeak)) {
      sfx.alert();
      return notify("⚠️ Você está FRACO(A) demais para trabalhar! Beba água na praça, coma no Restaurante ou Hotel antes.");
    }
    document.getElementById("action-modal").classList.add("hidden");
    player.position.set(targetPos.x, 1.0, targetPos.z);
    player.rotation.y = faceAngle;
    setHoeVisible(type === "farm");
    wrenchTool.isVisible = (type === "factory" || type === "mechanic");
    stampTool.isVisible = (type === "office" || type === "bank_office" || type === "car_office");
    carriedFurnitureBox.isVisible = (type === "carry_furniture");
    foodBasketGroup.setEnabled(type === "food_basket");
    washSponge.isVisible = (type === "wash_car");
    setBookVisible(type === "read" || type === "study_desk");
    setGuitarVisible(type === "guitar");
    if (type === "factory") productBox.position.x = -35.8;
    if (type === "farm") weedsMeshes.forEach((w) => { w.isVisible = true; });
    if (type === "soccer") soccerBall.position.set(34, 0.36, 3.0);
    activeJob = { type, elapsed: 0, duration, tickTimer: 0, onComplete };
    notify(startMsg);
  }

  function addActionBtn(container, title, sub, badge, fn) {
    const btn = document.createElement("button");
    btn.className = "action-btn";
    btn.innerHTML = `<div><strong>${title}</strong><small>${sub}</small></div><span class="action-badge">${badge}</span>`;
    btn.onclick = fn;
    container.appendChild(btn);
  }

  function openInteractionModal(target) {
    if (activeJob) return;
    const modal = document.getElementById("action-modal");
    const body = document.getElementById("modal-body");
    document.getElementById("modal-tag").textContent = target.tag;
    document.getElementById("modal-title").textContent = target.name;
    document.getElementById("modal-desc").textContent = target.description;
    body.innerHTML = "";

    // =====================================================================
    // BEBEDOURO PÚBLICO DA PRAÇA: Água gratuita a qualquer hora!
    // =====================================================================
    if (target.isWaterFountain) {
      addActionBtn(body, "Beber Água Potável no Bebedouro da Praça", "Hidratação pública gratuita! Mata a sede do dia e restaura forças", "GRATUITO | Água OK | +6 VIDA", () => {
        startAnimatedActivity({
          type: "drink_fountain", targetPos: { x: 0, z: -2.4 }, faceAngle: Math.PI, duration: 2.4,
          startMsg: "💧 Bebendo água fresca no bebedouro da praça...",
          onComplete: () => {
            playerState.drankToday = true;
            if (playerState.ateToday && playerState.life >= 25) playerState.isWeak = false;
            modifyStats({ life: 6 });
            sfx.drinkWater();
            notify("💧 Hidratação concluída gratuitamente! (+6 VIDA).");
          }
        });
      });
      modal.classList.remove("hidden");
      return;
    }

    // =====================================================================
    // PREFEITURA & ASSISTÊNCIA SOCIAL: Aluguel + Cesta Básica (se perdeu tudo)
    // =====================================================================
    if (target.id === "prefeitura") {
      const totalFunds = playerState.money + playerState.savings;
      const isBroke = totalFunds < 50;

      addActionBtn(
        body,
        "Solicitar Cesta Básica de Emergência (Assistência Social)",
        isBroke
          ? "Disponível pois você ficou sem recursos! O avatar ergue a cesta básica e recupera forças"
          : `🔒 Exclusivo para cidadãos sem recursos (seu saldo total atual é R$ ${totalFunds.toFixed(2)})`,
        isBroke ? "GRATUITO | Comida & Água OK | +28 VIDA" : "APENAS SEM RECURSOS",
        () => {
          if (!isBroke) {
            sfx.alert();
            return notify("🏛️ A Cesta Básica da Prefeitura é destinada apenas a quem perdeu todo o dinheiro por descuido ou roubo!");
          }
          startAnimatedActivity({
            type: "food_basket", targetPos: { x: -16, z: 10.6 }, faceAngle: Math.PI, duration: 3.6,
            startMsg: "📦 Recebendo Cesta Básica da Assistência Social da Prefeitura...",
            onComplete: () => {
              playerState.ateToday = true;
              playerState.drankToday = true;
              playerState.isWeak = false;
              modifyStats({ life: 28 });
              sfx.success();
              notify("🙌 Cesta Básica recebida! Alimentação e hidratação garantidas (+28 VIDA).");
            }
          });
        }
      );

      addActionBtn(body, "Pagar Aluguel Mensal", "Mantém moradia regularizada na cidade", "-R$ 400 | +20 pts | +8 VIDA", () => {
        if (playerState.hasRentPaid) return notify("✅ Aluguel já pago!");
        if (playerState.money < 400) { sfx.alert(); return notify("⚠️ Saldo insuficiente."); }
        playerState.hasRentPaid = true; modifyStats({ money: -400, econPoints: 20, life: 8 }); sfx.coin(); notify("🏠 Aluguel pago!");
      });

      modal.classList.remove("hidden");
      return;
    }

    // =====================================================================
    // UNIDADE DE SAÚDE: Check-up Normal Gratuito vs Atendimento Pago
    // =====================================================================
    if (target.id === "hospital") {
      addActionBtn(body, "Check-up Preventivo Normal (SUS)", "Consulta preventiva gratuita para acompanhar sua saúde", "GRATUITO | +12 VIDA", () => {
        modifyStats({ life: 12 }); sfx.heal(); notify("🩺 Check-up preventivo realizado! +12 VIDA.");
        modal.classList.add("hidden");
      });
      addActionBtn(body, "Tratamento Médico Completo (Recupera Fraqueza)", "Soro, vitaminas e consulta clínica particular", "-R$ 90 | Cura Fraqueza | +30 VIDA", () => {
        if (playerState.money < 90) { sfx.alert(); return notify("⚠️ Saldo insuficiente (R$ 90,00)."); }
        playerState.isWeak = false;
        modifyStats({ money: -90, life: 30 }); sfx.heal();
        notify("💉 Tratamento médico concluído! Você recuperou suas forças (+30 VIDA).");
        modal.classList.add("hidden");
      });
      modal.classList.remove("hidden");
      return;
    }

    // =====================================================================
    // ESCOLA MUNICIPAL: Carteira Escolar + Frequência (10 aulas) + 2 Quizzes
    // =====================================================================
    if (target.id === "escola") {
      const freqInfo = document.createElement("div");
      freqInfo.className = "quiz-box";
      freqInfo.innerHTML = `<strong>📊 Frequência Escolar: ${playerState.schoolAttendance} / 10 presenças</strong><br><small>${playerState.hasDiploma ? "✅ Diploma conquistado! Todos os cargos qualificados estão liberados." : "Complete 10 presenças na escola e acerte o 1º Quiz para liberar a 2ª opção de estudo (Diploma)!"}</small>`;
      body.appendChild(freqInfo);

      addActionBtn(body, "Sentar na Carteira Escolar e Assistir Aula (+1 Presença)", "Aumenta sua frequência escolar rumo às 10 aulas necessárias", "+1 Presença | +15 pts", () => {
        startAnimatedActivity({
          type: "study_desk", targetPos: { x: -16, z: -9.15 }, faceAngle: Math.PI, duration: 3.5,
          startMsg: "🪑 Sentado(a) na carteira escolar estudando...",
          onComplete: () => {
            player.position.set(-14.5, 1.0, -9.15);
            playerState.schoolAttendance += 1;
            modifyStats({ econPoints: 15, life: 3 });
            sfx.success();
            notify(`🎓 Presença registrada! Frequência: ${playerState.schoolAttendance}/10 aulas.`);
          }
        });
      });

      SCHOOL_QUIZZES.forEach((ch) => {
        const locked = ch.requiresTenDays && (playerState.schoolAttendance < 10 || !playerState.level1Passed);
        const done = playerState.completedMissions.includes(ch.id);

        const subText = locked
          ? `🔒 Bloqueado: exige acerto no 1º Quiz e 10 presenças (atual: ${playerState.schoolAttendance}/10)`
          : (done ? `✅ Concluído: ${ch.cert}` : "Sentar na carteira e resolver avaliação");

        addActionBtn(body, ch.level, subText, locked ? "BLOQUEADO" : (done ? "CONCLUÍDO" : `+${ch.rewardPoints} pts`), () => {
          if (locked) {
            sfx.alert();
            return notify(`🔒 Frequente mais a escola! Você tem ${playerState.schoolAttendance}/10 presenças e precisa acertar a 1ª opção primeiro.`);
          }
          body.innerHTML = `<div class="quiz-box"><strong>${ch.level}</strong><p style="margin-top:8px;color:#fff">${ch.question}</p><div class="quiz-options" id="q-opts"></div></div>`;
          const opts = body.querySelector("#q-opts");
          ch.options.forEach((opt) => {
            const ob = document.createElement("button");
            ob.className = "quiz-opt";
            ob.textContent = opt.text;
            ob.onclick = () => {
              if (opt.correct) {
                modal.classList.add("hidden");
                startAnimatedActivity({
                  type: "study_desk", targetPos: { x: -16, z: -9.15 }, faceAngle: Math.PI, duration: 3.2,
                  startMsg: "✍️ Resposta correta! Registrando avaliação na carteira escolar...",
                  onComplete: () => {
                    player.position.set(-14.5, 1.0, -9.15);
                    playerState.schoolAttendance += 1;
                    if (ch.id === "quiz-nivel-1") {
                      playerState.level1Passed = true;
                      if (!playerState.hasDiploma) playerState.educationLevel = "Ensino Fundamental (Em Curso)";
                    }
                    if (ch.id === "quiz-nivel-2") {
                      playerState.hasDiploma = true;
                      playerState.educationLevel = "Diploma Técnico & Gestão";
                    }
                    if (!playerState.completedMissions.includes(ch.id)) {
                      playerState.completedMissions.push(ch.id);
                      modifyStats({ econPoints: ch.rewardPoints, life: 5 });
                    } else {
                      updateHUD();
                    }
                    sfx.success();
                    notify(ch.id === "quiz-nivel-2"
                      ? "🎓 PARABÉNS! Você conquistou seu DIPLOMA! Salários maiores desbloqueados!"
                      : `✅ 1º Quiz aprovado! Frequência atual: ${playerState.schoolAttendance}/10 presenças.`);
                  }
                });
              } else {
                sfx.alert();
                notify("💡 Resposta incorreta! Revise o conteúdo e tente novamente.");
              }
            };
            opts.appendChild(ob);
          });
        });
      });

      modal.classList.remove("hidden");
      return;
    }

    // Loja de Móveis
    if (target.id === "moveis") {
      addActionBtn(body, "Trabalhar Carregando Móveis para Entrega", "O avatar carrega caixas de móveis nos braços até o caminhão", "+R$ 175 | +28 pts | -12 VIDA", () => {
        startAnimatedActivity({
          type: "carry_furniture", targetPos: { x: 34, z: -25.2 }, faceAngle: Math.PI, duration: 4.2, requiresEnergy: true,
          startMsg: "📦 Carregando móveis na Loja de Móveis...",
          onComplete: () => { modifyStats({ money: 175, econPoints: 28, life: -12 }); sfx.coin(); notify("🛋️ Entregas concluídas! +R$ 175,00 e +28 pts."); }
        });
      });

      Object.values(FURNITURE_CATALOG).forEach((item) => {
        const owned = (playerState.furnitureInventory && playerState.furnitureInventory[item.id]) || 0;
        addActionBtn(body, `Comprar ${item.name} (Inventário 2: ${owned})`, "Use a tecla [M] no seu terreno para mobiliar sua casa", `-R$ ${item.price}`, () => {
          if (playerState.money < item.price) { sfx.alert(); return notify(`⚠️ Saldo insuficiente (R$ ${item.price},00).`); }
          modifyStats({ money: -item.price });
          if (!playerState.furnitureInventory) playerState.furnitureInventory = {};
          playerState.furnitureInventory[item.id] = owned + 1;
          sfx.coin(); openInteractionModal(target);
          notify(`🛋️ ${item.name} adicionado ao Inventário 2!`);
        });
      });
      modal.classList.remove("hidden");
      return;
    }

    // Concessionária
    if (target.id === "carros") {
      addActionBtn(body, "Trabalhar Lavando Carros (Sem Diploma)", "Lava e encera os veículos no pátio da concessionária", "+R$ 150 | +22 pts | -12 VIDA", () => {
        startAnimatedActivity({
          type: "wash_car", targetPos: { x: -32.4, z: -27.8 }, faceAngle: -Math.PI / 2, duration: 4.0, requiresEnergy: true,
          startMsg: "🧽 Lavando e encerando carro na Concessionária...",
          onComplete: () => { modifyStats({ money: 150, econPoints: 22, life: -12 }); sfx.coin(); notify("✨ Carro limpo! +R$ 150,00 e +22 pts."); }
        });
      });

      addActionBtn(
        body,
        "Trabalhar no Escritório de Vendas (Com Diploma)",
        playerState.hasDiploma ? "Atendimento consultivo e contratos de veículos" : "🔒 Exige Diploma (10 presenças na Escola + 2º Quiz)",
        playerState.hasDiploma ? "+R$ 350 | +55 pts | -8 VIDA" : "REQUER DIPLOMA",
        () => {
          if (!playerState.hasDiploma) { sfx.alert(); return notify("🎓 Este cargo exige Diploma!"); }
          startAnimatedActivity({
            type: "car_office", targetPos: { x: -34, z: -26.2 }, faceAngle: 0, duration: 4.0, requiresEnergy: true,
            startMsg: "💼 Fechando vendas de veículos no escritório...",
            onComplete: () => { modifyStats({ money: 350, econPoints: 55, life: -8 }); sfx.coin(); notify("🚘 Venda concluída: +R$ 350,00!"); }
          });
        }
      );

      if (!playerState.hasCar) {
        addActionBtn(body, "Comprar Carro Próprio (Estaciona no seu Terreno)", "Conquista pessoal estacionada na frente do seu lote Vila Nova", "-R$ 3.500 | +120 pts", () => {
          if (!playerState.ownedLotId) { sfx.alert(); return notify("⚠️ Compre primeiro um terreno no Vila Nova!"); }
          if (playerState.money < 3500) { sfx.alert(); return notify("⚠️ Você precisa de R$ 3.500,00."); }
          playerState.hasCar = true;
          modifyStats({ money: -3500, econPoints: 120, life: 10 });
          const lot = getOwnedLot();
          if (lot) { ownedCarNode.setEnabled(true); ownedCarNode.position.set(lot.x + 5.2, 0, lot.z - 8.5); }
          sfx.success(); notify("🚗 PARABÉNS! Seu carro próprio está estacionado na frente do seu terreno!");
          modal.classList.add("hidden");
        });
      }
      modal.classList.remove("hidden");
      return;
    }

    // Banco
    if (target.id === "banco") {
      const maxLoan = Math.round(GAME_CONFIG.initialMoney * 0.1);
      addActionBtn(body, "Depositar na Poupança (Protege contra Ladrão Noturno)", "Rende +3% de juros a cada amanhecer e fica seguro", "Depositar R$ 200", () => {
        const amt = Math.min(200, playerState.money);
        if (amt <= 0) { sfx.alert(); return notify("⚠️ Sem dinheiro na carteira para depositar."); }
        modifyStats({ money: -amt, econPoints: 8 });
        playerState.savings = Math.round((playerState.savings + amt) * 100) / 100;
        sfx.coin(); updateHUD(); openInteractionModal(target);
        notify(`🏦 R$ ${amt.toFixed(2)} guardados na Poupança!`);
      });

      addActionBtn(body, "Sacar da Poupança no Caixa Eletrônico", `Saldo atual na Poupança: R$ ${playerState.savings.toFixed(2)}`, "Sacar R$ 200", () => {
        const amt = Math.min(200, playerState.savings);
        if (amt <= 0) { sfx.alert(); return notify("⚠️ Sua Poupança está zerada."); }
        playerState.savings = Math.round((playerState.savings - amt) * 100) / 100;
        modifyStats({ money: amt });
        sfx.coin(); updateHUD(); openInteractionModal(target);
        notify(`💵 Saque de R$ ${amt.toFixed(2)} realizado.`);
      });

      if (playerState.loanDebt <= 0) {
        addActionBtn(body, `Solicitar Empréstimo (10% do Capital Inicial = R$ ${maxLoan},00)`, "Crédito rápido com juros de 2% ao dia até quitar", `+R$ ${maxLoan},00`, () => {
          playerState.loanDebt = maxLoan; modifyStats({ money: maxLoan });
          sfx.coin(); updateHUD(); openInteractionModal(target);
          notify(`💳 Empréstimo de R$ ${maxLoan},00 aprovado!`);
        });
      } else {
        addActionBtn(body, "Quitar Empréstimo Bancário", `Dívida atual com juros: R$ ${playerState.loanDebt.toFixed(2)}`, `-R$ ${playerState.loanDebt.toFixed(2)}`, () => {
          if (playerState.money < playerState.loanDebt) { sfx.alert(); return notify("⚠️ Saldo insuficiente na carteira."); }
          const paid = playerState.loanDebt; playerState.loanDebt = 0;
          modifyStats({ money: -paid, econPoints: 15 });
          sfx.success(); updateHUD(); openInteractionModal(target);
          notify("✅ Empréstimo quitado!");
        });
      }

      addActionBtn(body, "Trabalhar como Auxiliar de Atendimento (Sem Diploma)", "Organiza filas e formulários básicos no banco", "+R$ 150 | +22 pts | -10 VIDA", () => {
        startAnimatedActivity({
          type: "bank_office", targetPos: { x: 34, z: 12.2 }, faceAngle: 0, duration: 4.0, requiresEnergy: true,
          startMsg: "🏦 Trabalhando no atendimento bancário...",
          onComplete: () => { modifyStats({ money: 150, econPoints: 22, life: -10 }); sfx.coin(); notify("💵 Expediente concluído: +R$ 150,00."); }
        });
      });

      addActionBtn(
        body,
        "Trabalhar como Analista Financeiro (Com Diploma)",
        playerState.hasDiploma ? "Análise de crédito e investimentos com alta remuneração" : "🔒 Exige Diploma (10 presenças na Escola + 2º Quiz)",
        playerState.hasDiploma ? "+R$ 340 | +55 pts | -8 VIDA" : "REQUER DIPLOMA",
        () => {
          if (!playerState.hasDiploma) { sfx.alert(); return notify("🎓 Cargo exclusivo para quem tem Diploma!"); }
          startAnimatedActivity({
            type: "bank_office", targetPos: { x: 34, z: 12.2 }, faceAngle: 0, duration: 4.0, requiresEnergy: true,
            startMsg: "📈 Analisando carteiras financeiras no Banco...",
            onComplete: () => { modifyStats({ money: 340, econPoints: 55, life: -8 }); sfx.coin(); notify("💰 Salário de Analista recebido: +R$ 340,00!"); }
          });
        }
      );

      modal.classList.remove("hidden");
      return;
    }

    // Escritório
    if (target.id === "escritorio") {
      addActionBtn(body, "Auxiliar de Arquivo e Carimbo (Sem Diploma)", "Carimba protocolos e organiza pastas físicas", "+R$ 160 | +25 pts | -10 VIDA", () => {
        startAnimatedActivity({
          type: "office", targetPos: { x: -34, z: 11.5 }, faceAngle: 0, duration: 4.0, requiresEnergy: true,
          startMsg: "📋 Carimbando protocolos no Escritório...",
          onComplete: () => { modifyStats({ money: 160, econPoints: 25, life: -10 }); sfx.coin(); notify("📋 Expediente concluído! +R$ 160,00."); }
        });
      });

      addActionBtn(
        body,
        "Gestor Contábil & Administrativo (Com Diploma)",
        playerState.hasDiploma ? "Digita balanços contábeis e assina contratos oficiais" : "🔒 Exige Diploma (10 presenças na Escola + 2º Quiz)",
        playerState.hasDiploma ? "+R$ 360 | +60 pts | -8 VIDA" : "REQUER DIPLOMA",
        () => {
          if (!playerState.hasDiploma) { sfx.alert(); return notify("🎓 Cargo exclusivo para quem conquistou o Diploma!"); }
          startAnimatedActivity({
            type: "office", targetPos: { x: -34, z: 11.5 }, faceAngle: 0, duration: 4.0, requiresEnergy: true,
            startMsg: "⌨️ Digitando balanços e carimbando contratos no Escritório...",
            onComplete: () => { modifyStats({ money: 360, econPoints: 60, life: -8 }); sfx.coin(); notify("💼 Salário de Gestor recebido: +R$ 360,00!"); }
          });
        }
      );

      modal.classList.remove("hidden");
      return;
    }

    // Restaurante & Água
    if (target.id === "restaurante") {
      addActionBtn(body, "Prato Feito Completo + Garrafa de Água Mineral", "Cumpre a alimentação e hidratação do dia e cura a fraqueza!", "-R$ 45 | +22 VIDA | Comida & Água OK", () => {
        if (playerState.money < 45) { sfx.alert(); return notify("⚠️ Saldo insuficiente (R$ 45,00)."); }
        playerState.ateToday = true; playerState.drankToday = true; playerState.isWeak = false;
        modifyStats({ money: -45, life: 22 }); sfx.heal();
        notify("🍽️💧 Refeição e água pagas! Suas forças foram restauradas (+22 VIDA).");
        modal.classList.add("hidden");
      });
      addActionBtn(body, "Comprar Garrafa de Água Mineral Gelada", "Mantém sua hidratação em dia durante o expediente", "-R$ 10 | +6 VIDA | Água OK", () => {
        if (playerState.money < 10) { sfx.alert(); return notify("⚠️ Saldo insuficiente (R$ 10,00)."); }
        playerState.drankToday = true;
        modifyStats({ money: -10, life: 6 }); sfx.heal();
        notify("💧 Água mineral paga e consumida! (+6 VIDA).");
        modal.classList.add("hidden");
      });
      modal.classList.remove("hidden");
      return;
    }

    // Centro Cultural -> Violão
    if (target.id === "cultura") {
      addActionBtn(body, "Tocar Violão no Palco Cultural", "O avatar pega o violão, dedilha acordes musicais e alegra a praça", "Gratuito | +18 VIDA | +15 pts", () => {
        startAnimatedActivity({
          type: "guitar", targetPos: { x: 0, z: 26.2 }, faceAngle: Math.PI, duration: 4.5,
          startMsg: "🎸 Tocando violão no palco do Centro Cultural...",
          onComplete: () => { player.position.set(0, 1.0, 23.8); modifyStats({ life: 18, econPoints: 15 }); sfx.success(); notify("🎶 Apresentação de violão aplaudida! +18 VIDA e +15 pts."); }
        });
      });
      modal.classList.remove("hidden");
      return;
    }

    if (target.isBench) {
      const randomBook = BOOK_TITLES[Math.floor(Math.random() * BOOK_TITLES.length)];
      addActionBtn(body, `Sentar no Banco e Ler "${randomBook}"`, "Momento de leitura tranquila na praça", "Gratuito | +14 VIDA | +10 pts", () => {
        startAnimatedActivity({
          type: "read", targetPos: { x: target.x, z: target.z }, faceAngle: target.sitAngle, duration: 4.5,
          startMsg: `📖 Sentado(a) no banco lendo "${randomBook}"...`,
          onComplete: () => {
            player.position.set(target.x + Math.sin(target.sitAngle) * 1.1, 1.0, target.z + Math.cos(target.sitAngle) * 1.1);
            modifyStats({ life: 14, econPoints: 10 }); sfx.heal();
            notify(`📚 Leitura concluída! +14 VIDA e +10 pts.`);
          }
        });
      });
      modal.classList.remove("hidden");
      return;
    }

    if (target.id === "igreja") {
      addActionBtn(body, "Ajoelhar e Erguer os Braços em Oração", "Ajoelha no genuflexório e ergue os braços em gratidão", "Voluntário | +16 VIDA", () => {
        startAnimatedActivity({
          type: "pray_kneel", targetPos: { x: -28.6, z: 2.0 }, faceAngle: -Math.PI / 2, duration: 4.2,
          startMsg: "🙏 Ajoelhado(a) com os braços erguidos em oração...",
          onComplete: () => { player.position.set(-27.3, 1.0, 2.0); modifyStats({ life: 16 }); sfx.chime(); notify("🕊️ Momento de fé e paz interior! +16 VIDA."); }
        });
      });
      addActionBtn(body, "Erguer os Braços em Celebração Comunitária", "Ergue os braços em louvor e convivência", "Voluntário | +14 VIDA", () => {
        startAnimatedActivity({
          type: "pray_stand", targetPos: { x: -28.2, z: 2.0 }, faceAngle: -Math.PI / 2, duration: 3.8,
          startMsg: "🙌 Erguendo os braços em celebração...",
          onComplete: () => { player.position.set(-27.3, 1.0, 2.0); modifyStats({ life: 14 }); sfx.chime(); notify("✨ Paz renovada! +14 VIDA."); }
        });
      });
      modal.classList.remove("hidden");
      return;
    }

    if (target.isLot) {
      const isThisLotOwned = playerState.ownedLotId === target.id;
      const ownsAnotherLot = playerState.ownedLotId && !isThisLotOwned;
      if (ownsAnotherLot) {
        body.innerHTML = `<div class="quiz-box"><small>Você já é proprietário do ${playerState.ownedLotId.toUpperCase()}.</small></div>`;
      } else if (!isThisLotOwned) {
        addActionBtn(body, `Comprar Escritura do ${target.name}`, "Terreno grande 14x14m para casa espaçosa, móveis e cerca de segurança", "-R$ 950 | +50 pts", () => {
          if (playerState.money < 950) { sfx.alert(); return notify("⚠️ Você precisa de R$ 950,00 para adquirir este terreno grande."); }
          playerState.ownedLotId = target.id; lotMeshes[target.id].material = lotOwnedMat;
          modifyStats({ money: -950, econPoints: 50, life: 5 }); sfx.coin();
          activeEditorMode = "build"; renderHotbar();
          notify("📜 Terreno 14x14m adquirido! Use [B] Construção/Cerca e [M] Móveis (Inventário 2)!");
          modal.classList.add("hidden");
        });
      } else {
        addActionBtn(body, "Abrir Inventário 1: Construção & Cercas (Tecla B)", "Construa paredes, telhados, portas, janelas e cercas de segurança", "Tecla [B]", () => {
          activeEditorMode = (activeEditorMode === "build") ? null : "build";
          renderHotbar(); modal.classList.add("hidden");
        });
        addActionBtn(body, "Abrir Inventário 2: Móveis & Eletrodomésticos (Tecla M)", "Posicione cama, sofá, mesa, geladeira, fogão e TV", "Tecla [M]", () => {
          activeEditorMode = (activeEditorMode === "furniture") ? null : "furniture";
          renderHotbar(); modal.classList.add("hidden");
        });
        if (playerState.placedBlocks.length >= 6) {
          addActionBtn(body, "Dormir na Minha Casa Própria", "Descanso seguro e gratuito no seu lar cercado", "Gratuito | +25 VIDA", () => {
            startAnimatedActivity({
              type: "sleep", targetPos: { x: target.x, z: target.z - 2.2 }, faceAngle: Math.PI, duration: 3.5,
              startMsg: "😴 Dormindo seguro(a) na sua casa própria...",
              onComplete: () => { simHour = 7.0; modifyStats({ life: 25 }); sfx.heal(); notify("☀️ Bom dia! +25 VIDA!"); }
            });
          });
        }
      }
      modal.classList.remove("hidden");
      return;
    }

    // =====================================================================
    // HOTEL & POUSADA: Dormir + Serviço de Quarto (Comida e Água)
    // =====================================================================
    if (target.id === "hotel") {
      addActionBtn(body, "Café da Manhã & Água Mineral (Serviço de Quarto)", "Refeição completa com suco, frutas e água mineral servida no hotel", "-R$ 55 | +22 VIDA | Comida & Água OK", () => {
        if (playerState.money < 55) { sfx.alert(); return notify("⚠️ Saldo insuficiente (R$ 55,00)."); }
        playerState.ateToday = true;
        playerState.drankToday = true;
        playerState.isWeak = false;
        modifyStats({ money: -55, life: 22 });
        sfx.heal();
        notify("🥐💧 Café da manhã e água servidos no Hotel! Comida & Água OK (+22 VIDA).");
        modal.classList.add("hidden");
      });
      addActionBtn(body, "Garrafa de Água Mineral do Frigobar", "Mata a sede rapidamente antes ou depois do descanso", "-R$ 12 | +6 VIDA | Água OK", () => {
        if (playerState.money < 12) { sfx.alert(); return notify("⚠️ Saldo insuficiente (R$ 12,00)."); }
        playerState.drankToday = true;
        modifyStats({ money: -12, life: 6 });
        sfx.drinkWater();
        notify("💧 Água do frigobar consumida! (+6 VIDA).");
        modal.classList.add("hidden");
      });
      addActionBtn(body, "Dormir na Cama do Hotel (Seguro contra Ladrão Noturno)", "Deita com a cabeça no travesseiro e descansa até amanhecer", "-R$ 60 | +25 VIDA", () => {
        if (playerState.money < 60) { sfx.alert(); return notify("⚠️ Saldo insuficiente (R$ 60)."); }
        modifyStats({ money: -60 });
        startAnimatedActivity({
          type: "sleep", targetPos: { x: -16, z: -26.3 }, faceAngle: Math.PI, duration: 4.0,
          startMsg: "😴 Deitado(a) na cama do Hotel descansando... Zzz",
          onComplete: () => { player.position.set(-14.5, 1.0, -26.3); simHour = 7.0; modifyStats({ life: 25 }); sfx.heal(); notify("☀️ Bom dia! Noite segura e bem dormida: +25 VIDA!"); }
        });
      });
      modal.classList.remove("hidden");
      return;
    }

    if (target.id === "esporte") {
      addActionBtn(body, "Bater Pênalti e Jogar Futebol", "Corre, chuta a bola no gol e comemora!", "Gratuito | +20 VIDA", () => {
        startAnimatedActivity({
          type: "soccer", targetPos: { x: 34, z: 4.8 }, faceAngle: Math.PI, duration: 3.6,
          startMsg: "⚽ Preparando o chute para o gol...",
          onComplete: () => {
            player.position.set(26.5, 1.0, 4.8);
            modifyStats({ life: 20 });
            sfx.success();
            notify("🥅 GOLAÇO! +20 VIDA!");
          }
        });
      });
      modal.classList.remove("hidden");
      return;
    }

    if (target.id === "oficina") {
      addActionBtn(body, "Trocar Pneu e Revisar Carro", "Usa a chave de roda para trocar o pneu", "+R$ 230 | +38 pts | -12 VIDA", () => {
        startAnimatedActivity({
          type: "mechanic", targetPos: { x: 14.2, z: -25.1 }, faceAngle: Math.PI / 2, duration: 4.2, requiresEnergy: true,
          startMsg: "🔩 Trocando o pneu dianteiro do carro...",
          onComplete: () => { modifyStats({ money: 230, econPoints: 38, life: -12 }); sfx.coin(); notify("🚗 Roda trocada! +R$ 230,00 e +38 pts."); }
        });
      });
      modal.classList.remove("hidden");
      return;
    }

    if (target.id === "deposito") {
      Object.values(MATERIALS_CATALOG).forEach((item) => {
        const owned = playerState.inventory[item.id] || 0;
        addActionBtn(body, `Comprar ${item.name} (Inventário 1: ${owned})`, item.isPaint ? "Pinta paredes e cercas" : "Adiciona ao Inventário 1", `-R$ ${item.price}`, () => {
          if (playerState.money < item.price) { sfx.alert(); return notify("⚠️ Saldo insuficiente!"); }
          modifyStats({ money: -item.price }); playerState.inventory[item.id] = owned + 1;
          sfx.coin(); renderHotbar(); openInteractionModal(target);
        });
      });
      modal.classList.remove("hidden");
      return;
    }

    if (target.id === "fabrica") {
      addActionBtn(body, "Trabalhar na Linha de Montagem", "Monta módulo eletrônico na esteira", "+R$ 210 | +35 pts | -12 VIDA", () => {
        startAnimatedActivity({
          type: "factory", targetPos: { x: -34, z: -9.8 }, faceAngle: Math.PI, duration: 4.0, requiresEnergy: true,
          startMsg: "🔧 Montando equipamento na esteira...",
          onComplete: () => { modifyStats({ money: 210, econPoints: 35, life: -12 }); sfx.coin(); notify("🏭 +R$ 210,00 e +35 pts!"); }
        });
      });
    } else if (target.id === "fazenda") {
      addActionBtn(body, "Capinar Canteiros com Enxada", "Limpa o mato da plantação", "+R$ 180 | +30 pts | -10 VIDA", () => {
        startAnimatedActivity({
          type: "farm", targetPos: { x: -3, z: -38.8 }, faceAngle: Math.PI, duration: 4.2, requiresEnergy: true,
          startMsg: "🌾 Capinando os canteiros...",
          onComplete: () => {
            weedsMeshes.forEach((w) => { w.isVisible = false; });
            setTimeout(() => weedsMeshes.forEach((w) => { w.isVisible = true; }), 18000);
            modifyStats({ money: 180, econPoints: 30, life: -10 }); sfx.coin(); notify("🌾 +R$ 180,00 e +30 pts!");
          }
        });
      });
      addActionBtn(body, "Colher Hortaliças e Frutas Frescas", "Lanche natural direto da horta", "Gratuito | +12 VIDA", () => {
        playerState.ateToday = true;
        if (playerState.drankToday && playerState.life >= 25) playerState.isWeak = false;
        modifyStats({ life: 12 }); sfx.heal(); notify("🥬 Hortaliças colhidas! +12 VIDA.");
      });
    } else if (target.id === "mercado") {
      addActionBtn(body, "Comprar Cesta de Mantimentos e Água", "Abastece sua alimentação e hidratação do dia", "-R$ 65 | +18 VIDA | Comida & Água OK", () => {
        if (playerState.money < 65) { sfx.alert(); return notify("⚠️ Saldo insuficiente."); }
        playerState.ateToday = true; playerState.drankToday = true; playerState.isWeak = false;
        modifyStats({ money: -65, life: 18 }); sfx.heal(); notify("🛒 Mantimentos e água garantidos! +18 VIDA.");
      });
    }

    modal.classList.remove("hidden");
  }

  const keys = Object.create(null);
  let nearbyTarget = null;
  let walkCycle = 0;
  let paintIndex = 0;

  window.addEventListener("keydown", (e) => {
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
    if (!started || activeJob) return;

    if (k === "e" && nearbyTarget) openInteractionModal(nearbyTarget);
    if (k === "b") {
      if (!playerState.ownedLotId) return notify("⚠️ Compre um terreno grande no Vila Nova antes!");
      activeEditorMode = (activeEditorMode === "build") ? null : "build";
      renderHotbar();
    }
    if (k === "m") {
      if (!playerState.ownedLotId) return notify("⚠️ Compre um terreno grande no Vila Nova antes!");
      activeEditorMode = (activeEditorMode === "furniture") ? null : "furniture";
      renderHotbar();
    }
    if (activeEditorMode === "build" && ["1", "2", "3", "4", "5", "6", "7"].includes(k)) {
      selectedToolIndex = Number(k) - 1; renderHotbar();
    }
    if (activeEditorMode === "furniture" && ["1", "2", "3", "4", "5", "6"].includes(k)) {
      selectedFurnitureIndex = Number(k) - 1; renderHotbar();
    }
    if (activeEditorMode === "build" && k === "c") {
      paintIndex = (paintIndex + 1) % PAINT_COLORS.length;
      playerState.selectedPaintColor = PAINT_COLORS[paintIndex].hex;
      selectedToolIndex = 6; renderHotbar();
    }
    if (activeEditorMode === "build" && k === " ") placeOrPaintBlock();
    if (activeEditorMode === "furniture" && k === " ") placeFurnitureItem();
    if (activeEditorMode && k === "x") removeLastItemAtCursor();
    if (k === "escape") document.getElementById("action-modal").classList.add("hidden");
  });

  window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
  window.addEventListener("blur", () => { Object.keys(keys).forEach((k) => { keys[k] = false; }); });

  const closeBtn = document.getElementById("modal-close");
  if (closeBtn) closeBtn.onclick = () => document.getElementById("action-modal").classList.add("hidden");

  updateHUD();
  const ALL_INTERACTABLES = [FOUNTAIN_DRINKER, ...BENCHES, ...BUILDINGS, ...LOTS];

  engine.runRenderLoop(() => {
    const delta = Math.min(engine.getDeltaTime() / 1000, 0.05);
    const modal = document.getElementById("action-modal");
    const isModalOpen = modal ? !modal.classList.contains("hidden") : false;

    if (started) {
      updateDayNightCycle(delta);

      if (thiefRoot.isEnabled()) {
        thiefAngle += delta * 0.65;
        thiefRoot.position.x = Math.cos(thiefAngle) * 14;
        thiefRoot.position.z = Math.sin(thiefAngle) * 14;
        thiefRoot.rotation.y = -thiefAngle;

        if (robberyCooldown > 0) robberyCooldown -= delta;

        const isSleeping = activeJob && activeJob.type === "sleep";
        const distThief = Math.hypot(player.position.x - thiefRoot.position.x, player.position.z - thiefRoot.position.z);
        if (!isSleeping && robberyCooldown <= 0 && distThief < 1.65 && playerState.money > 0) {
          const stolen = playerState.money;
          modifyStats({ money: -stolen, life: -5 });
          robberyCooldown = 14;
          sfx.robbery();
          notify(`🦹 ASSALTO NOTURNO! O ladrão levou R$ ${stolen.toFixed(2)} da sua carteira! (Peça Cesta Básica na Prefeitura se ficou sem recursos).`);
        }
      }
    }

    if (started && activeJob) {
      activeJob.elapsed += delta;
      activeJob.tickTimer += delta;
      walkCycle += delta * 12;
      const p = activeJob.elapsed / activeJob.duration;

      if (activeJob.type === "faint_hospital") {
        avatarGroup.position.set(0, -0.78, 0);
        avatarGroup.rotation.x = Math.PI / 2;
        if (activeJob.tickTimer >= 1.2) { activeJob.tickTimer = 0; sfx.ambulance(); }
      } else if (activeJob.type === "food_basket") {
        leftArm.rotation.x = -2.85; rightArm.rotation.x = -2.85;
        leftArm.rotation.z = -0.15; rightArm.rotation.z = 0.15;
        avatarGroup.position.y = -0.95 + Math.abs(Math.sin(walkCycle * 0.4)) * 0.05;
      } else if (activeJob.type === "drink_fountain") {
        avatarGroup.rotation.x = 0.35;
        rightArm.rotation.x = -0.95; leftArm.rotation.x = -0.95;
      } else if (activeJob.type === "study_desk") {
        avatarGroup.position.set(0, -1.28, 0.05);
        leftLeg.rotation.x = -Math.PI / 2.2; rightLeg.rotation.x = -Math.PI / 2.2;
        leftArm.rotation.x = -0.9; rightArm.rotation.x = -0.9 + Math.sin(walkCycle * 1.5) * 0.12;
        head.rotation.x = 0.25;
        if (activeJob.tickTimer >= 1.0) { activeJob.tickTimer = 0; sfx.pageTurn(); }
      } else if (activeJob.type === "carry_furniture") {
        leftArm.rotation.x = -1.35; rightArm.rotation.x = -1.35;
        leftArm.rotation.z = -0.15; rightArm.rotation.z = 0.15;
        player.position.z = -25.2 + Math.sin(p * Math.PI * 2) * 1.2;
        leftLeg.rotation.x = Math.sin(walkCycle * 1.2) * 0.5;
        rightLeg.rotation.x = -Math.sin(walkCycle * 1.2) * 0.5;
        if (activeJob.tickTimer >= 0.8) { activeJob.tickTimer = 0; sfx.workTick(); }
      } else if (activeJob.type === "wash_car") {
        rightArm.rotation.x = -1.25 + Math.sin(walkCycle * 2.2) * 0.45;
        rightArm.rotation.z = 0.2 + Math.cos(walkCycle * 2.2) * 0.3;
        leftArm.rotation.x = -0.4;
        if (activeJob.tickTimer >= 0.55) { activeJob.tickTimer = 0; sfx.washSound(); }
      } else if (activeJob.type === "guitar") {
        leftArm.rotation.x = -0.95; leftArm.rotation.z = -0.35;
        rightArm.rotation.x = -0.85 + Math.sin(walkCycle * 1.8) * 0.35; rightArm.rotation.z = 0.25;
        head.rotation.z = Math.sin(walkCycle * 0.35) * 0.1;
        avatarGroup.position.y = -0.95 + Math.abs(Math.sin(walkCycle * 0.4)) * 0.04;
        if (activeJob.tickTimer >= 1.1) { activeJob.tickTimer = 0; sfx.guitarStrum(); }
      } else if (activeJob.type === "sleep") {
        avatarGroup.position.set(0, -0.22, -0.45);
        avatarGroup.rotation.x = Math.PI / 2;
        leftLeg.rotation.x = 0; rightLeg.rotation.x = 0;
        leftArm.rotation.x = 0; rightArm.rotation.x = 0;
        if (activeJob.tickTimer >= 1.3) { activeJob.tickTimer = 0; sfx.snore(); }
      } else if (activeJob.type === "office" || activeJob.type === "bank_office" || activeJob.type === "car_office") {
        const stamping = Math.sin(walkCycle * 0.45) > 0.72;
        if (stamping) {
          rightArm.rotation.x = -0.55; leftArm.rotation.x = -0.95;
          if (activeJob.tickTimer >= 0.9) { activeJob.tickTimer = 0; sfx.stamp(); }
        } else {
          rightArm.rotation.x = -1.05 + Math.sin(walkCycle * 2.4) * 0.14;
          leftArm.rotation.x = -1.05 - Math.sin(walkCycle * 2.4) * 0.14;
          if (activeJob.tickTimer >= 0.25) { activeJob.tickTimer = 0; sfx.typeKey(); }
        }
      } else if (activeJob.type === "pray_kneel") {
        avatarGroup.position.set(0, -1.32, 0);
        leftLeg.rotation.x = Math.PI / 2.1; rightLeg.rotation.x = Math.PI / 2.1;
        leftArm.rotation.x = -2.75; rightArm.rotation.x = -2.75;
        leftArm.rotation.z = -0.22; rightArm.rotation.z = 0.22;
        head.rotation.x = -0.22;
        if (activeJob.tickTimer >= 1.6) { activeJob.tickTimer = 0; sfx.chime(); }
      } else if (activeJob.type === "pray_stand") {
        avatarGroup.position.set(0, -0.95, 0);
        leftArm.rotation.x = -2.75 + Math.sin(walkCycle * 0.35) * 0.08;
        rightArm.rotation.x = -2.75 + Math.sin(walkCycle * 0.35) * 0.08;
        leftArm.rotation.z = -0.25; rightArm.rotation.z = 0.25;
        if (activeJob.tickTimer >= 1.6) { activeJob.tickTimer = 0; sfx.chime(); }
      } else if (activeJob.type === "read") {
        avatarGroup.position.set(0, -1.28, 0.08);
        leftLeg.rotation.x = -Math.PI / 2.2; rightLeg.rotation.x = -Math.PI / 2.2;
        leftArm.rotation.x = -0.85; rightArm.rotation.x = -0.85;
        head.rotation.x = 0.28; head.rotation.y = Math.sin(walkCycle * 0.25) * 0.18;
        if (activeJob.tickTimer >= 1.1) { activeJob.tickTimer = 0; sfx.pageTurn(); }
      } else if (activeJob.type === "soccer") {
        if (p < 0.35) {
          player.position.z = 4.8 - (p / 0.35) * 1.4;
          leftLeg.rotation.x = Math.sin(walkCycle * 1.5) * 0.7; rightLeg.rotation.x = -Math.sin(walkCycle * 1.5) * 0.7;
        } else if (p < 0.5) {
          rightLeg.rotation.x = -1.1;
          if (activeJob.tickTimer > 0) { activeJob.tickTimer = -10; sfx.kick(); }
        } else {
          const ballP = Math.min(1, (p - 0.42) / 0.45);
          soccerBall.position.z = 3.0 - ballP * 6.4;
          soccerBall.position.y = 0.36 + Math.sin(ballP * Math.PI) * 1.1;
          rightLeg.rotation.x = 0; leftLeg.rotation.x = 0;
          leftArm.rotation.x = -2.6; rightArm.rotation.x = -2.6;
          avatarGroup.position.y = -0.95 + Math.abs(Math.sin(walkCycle)) * 0.14;
        }
      } else if (activeJob.type === "mechanic") {
        avatarGroup.position.y = -1.25; leftLeg.rotation.x = -0.9; rightLeg.rotation.x = -0.9;
        rightArm.rotation.x = -1.2 + Math.sin(walkCycle * 1.6) * 0.5; leftArm.rotation.x = -1.0;
        if (targetWheel) targetWheel.rotation.x += delta * 6;
        if (activeJob.tickTimer >= 0.65) { activeJob.tickTimer = 0; sfx.workTick(); }
      } else if (activeJob.type === "factory") {
        rightArm.rotation.x = -1.1 + Math.sin(walkCycle * 1.4) * 0.45;
        leftArm.rotation.x = -0.9 + Math.cos(walkCycle * 1.4) * 0.35;
        productBox.position.x = -35.8 + p * 3.6;
        if (activeJob.tickTimer >= 0.65) { activeJob.tickTimer = 0; sfx.workTick(); }
      } else if (activeJob.type === "farm") {
        const swingHoe = Math.sin(walkCycle * 0.85);
        rightArm.rotation.x = -1.15 + swingHoe * 0.95; leftArm.rotation.x = -0.95 + swingHoe * 0.8;
        player.position.x = -3 + Math.sin(p * Math.PI * 2) * 1.4;
        const clearedCount = Math.floor(p * weedsMeshes.length);
        for (let i = 0; i < clearedCount; i++) { if (weedsMeshes[i]) weedsMeshes[i].isVisible = false; }
        if (activeJob.tickTimer >= 0.72) { activeJob.tickTimer = 0; sfx.hoeHit(); }
      }

      camera.target = BABYLON.Vector3.Lerp(camera.target, player.position.add(new BABYLON.Vector3(0, 0.9, 0)), 0.18);

      if (activeJob.elapsed >= activeJob.duration) {
        const finished = activeJob;
        activeJob = null;
        resetAvatarPose();
        finished.onComplete();
      }
    } else if (started && !isModalOpen) {
      const forward = camera.getForwardRay().direction;
      forward.y = 0; forward.normalize();
      const right = BABYLON.Vector3.Cross(BABYLON.Axis.Y, forward).normalize();

      const move = BABYLON.Vector3.Zero();
      if (keys["w"] || keys["arrowup"]) move.addInPlace(forward);
      if (keys["s"] || keys["arrowdown"]) move.subtractInPlace(forward);
      if (keys["d"] || keys["arrowright"]) move.addInPlace(right);
      if (keys["a"] || keys["arrowleft"]) move.subtractInPlace(right);

      const weakState = playerState.isWeak || playerState.life < 30;

      if (move.lengthSquared() > 0) {
        move.normalize();
        const running = Boolean(keys["shift"]) && !weakState;
        const speed = weakState ? 2.4 : (running ? 11 : 6);
        const vel = move.scale(speed * delta);
        vel.y = 0;
        player.moveWithCollisions(vel);
        player.position.y = 1.0;
        player.rotation.y = Math.atan2(move.x, move.z);

        if (weakState) {
          walkCycle += delta * 4.5;
          avatarGroup.rotation.x = 0.28;
          avatarGroup.rotation.z = Math.sin(walkCycle) * 0.12;
          leftLeg.rotation.x = Math.sin(walkCycle) * 0.25;
          rightLeg.rotation.x = -Math.sin(walkCycle) * 0.22;
          leftArm.rotation.x = 0.22; rightArm.rotation.x = 0.22;
          avatarGroup.position.y = -1.03;
        } else {
          avatarGroup.rotation.x = 0; avatarGroup.rotation.z = 0;
          walkCycle += delta * (running ? 14 : 9);
          const swing = Math.sin(walkCycle) * (running ? 0.85 : 0.55);
          leftLeg.rotation.x = swing; rightLeg.rotation.x = -swing;
          leftArm.rotation.x = -swing * 0.8; rightArm.rotation.x = swing * 0.8;
          avatarGroup.position.y = -0.95 + Math.abs(Math.cos(walkCycle)) * 0.06;
        }
      } else {
        walkCycle += delta * 2.2;
        avatarGroup.rotation.x = weakState ? 0.24 : 0;
        avatarGroup.rotation.z = 0;
        leftLeg.rotation.x *= 0.82; rightLeg.rotation.x *= 0.82;
        leftArm.rotation.x = Math.sin(walkCycle) * 0.04; rightArm.rotation.x = -Math.sin(walkCycle) * 0.04;
        avatarGroup.position.y = weakState ? -1.02 : -0.95;
      }

      const distFountain = Math.hypot(player.position.x, player.position.z);
      if (distFountain < 2.55) {
        const angle = Math.atan2(player.position.z, player.position.x);
        player.position.x = Math.cos(angle) * 2.55;
        player.position.z = Math.sin(angle) * 2.55;
      }

      player.position.x = BABYLON.Scalar.Clamp(player.position.x, -GAME_CONFIG.worldLimit, GAME_CONFIG.worldLimit);
      player.position.z = BABYLON.Scalar.Clamp(player.position.z, -GAME_CONFIG.worldLimit, GAME_CONFIG.worldLimit);
      camera.target = BABYLON.Vector3.Lerp(camera.target, player.position.add(new BABYLON.Vector3(0, 0.9, 0)), 0.18);

      if (activeEditorMode === "build") {
        const cell = getTargetBuildCell();
        const toolKey = BUILD_KEYS[selectedToolIndex];
        const cat = MATERIALS_CATALOG[toolKey];
        if (cell) {
          ghostBox.isVisible = true;
          ghostBox.scaling.set(cat.width, cat.height || 1.0, cat.depth);
          ghostBox.position.set(cell.gx, cell.gy + (cat.height || 1.0) / 2, cell.gz);
          ghostMat.diffuseColor = BABYLON.Color3.FromHexString(toolKey === "tinta" ? playerState.selectedPaintColor : cat.color);
        } else ghostBox.isVisible = false;
      } else if (activeEditorMode === "furniture") {
        const lot = getOwnedLot();
        const gx = Math.round(player.position.x + Math.sin(player.rotation.y) * 1.6);
        const gz = Math.round(player.position.z + Math.cos(player.rotation.y) * 1.6);
        const fKey = FURNITURE_KEYS[selectedFurnitureIndex];
        const cat = FURNITURE_CATALOG[fKey];
        if (lot && isInsideLot(gx, gz, lot)) {
          ghostBox.isVisible = true;
          ghostBox.scaling.set(cat.width, cat.height, cat.depth);
          ghostBox.position.set(gx, cat.height / 2, gz);
          ghostMat.diffuseColor = BABYLON.Color3.FromHexString(cat.color);
        } else ghostBox.isVisible = false;
      } else {
        ghostBox.isVisible = false;
      }

      let found = null;
      for (const item of ALL_INTERACTABLES) {
        const dist = BABYLON.Vector2.Distance(new BABYLON.Vector2(player.position.x, player.position.z), new BABYLON.Vector2(item.x, item.z));
        const radius = item.isWaterFountain ? 1.8 : (item.isBench ? 2.1 : (item.isLot ? 7.8 : Math.max(item.width, item.depth) * 0.72 + 2.5));
        if (dist <= radius) { found = item; break; }
      }
      nearbyTarget = found;
      const prompt = document.getElementById("interact-prompt");
      if (prompt) {
        if (found) {
          document.getElementById("interact-target").textContent = found.name;
          prompt.classList.remove("hidden");
        } else prompt.classList.add("hidden");
      }
    }

    scene.render();
    const fpsEl = document.getElementById("fps");
    if (fpsEl) fpsEl.textContent = `${Math.round(engine.getFps())} FPS`;
  });

  window.addEventListener("resize", () => engine.resize());
})();
