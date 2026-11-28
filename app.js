(() => {
  "use strict";

  // 1. Garante que o botão Iniciar funcione imediatamente ao carregar a página
  let started = false;
  const startBtn = document.getElementById("startButton");
  const welcomeScreen = document.getElementById("welcome");

  function notify(text) {
    const msg = document.getElementById("message");
    if (!msg) return;
    msg.textContent = text;
    msg.classList.add("show");
    clearTimeout(msg._timer);
    msg._timer = setTimeout(() => msg.classList.remove("show"), 3600);
  }

  const GAME_CONFIG = {
    initialMoney: 1000,
    initialLife: 80,
    initialEconPoints: 10,
    worldLimit: 58
  };

  const MATERIALS_CATALOG = {
    tijolo: { id: "tijolo", key: "1", name: "Bloco de Tijolo", price: 60, color: "#c2410c", height: 1.0, width: 1.0, depth: 1.0, stackable: true, lifeBonus: 1 },
    telha:  { id: "telha",  key: "2", name: "Bloco de Telha",  price: 75, color: "#7f1d1d", height: 0.65, width: 1.06, depth: 1.06, stackable: true, lifeBonus: 1 },
    porta:  { id: "porta",  key: "3", name: "Porta de Madeira",price: 150, color: "#451a03", height: 2.0, width: 0.95, depth: 0.25, stackable: false, lifeBonus: 3 },
    janela: { id: "janela", key: "4", name: "Janela de Vidro", price: 120, color: "#38bdf8", height: 1.0, width: 0.95, depth: 0.25, stackable: true, lifeBonus: 2 },
    cerca:  { id: "cerca",  key: "5", name: "Cerca de Madeira",price: 50, color: "#a16207", height: 0.95, width: 1.0, depth: 0.22, stackable: false, lifeBonus: 1 },
    grama:  { id: "grama",  key: "6", name: "Tapete de Grama", price: 40, color: "#16a34a", height: 0.16, width: 1.0, depth: 1.0, stackable: false, lifeBonus: 1 },
    tinta:  { id: "tinta",  key: "7", name: "Pincel / Tinta",  price: 80, color: "#3b82f6", isPaint: true }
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
    { id: "escola", name: "ESCOLA MUNICIPAL", tag: "EDUCAÇÃO & COMPUTAÇÃO", x: -16, z: -15, width: 11, depth: 8, height: 5.5, color: "#e6b84c", roofColor: "#2b3a42", description: "Estude Computação para conquistar certificações e aumentar seu Poder Econômico." },
    { id: "mercado", name: "SUPERMERCADO CENTRAL", tag: "COMÉRCIO & ALIMENTAÇÃO", x: 16, z: -15, width: 11, depth: 8, height: 4.5, color: "#d96b43", roofColor: "#334155", description: "Compre alimentação saudável para manter sua Qualidade de Vida." },
    { id: "deposito", name: "DEPÓSITO & CONSTRUÇÃO", tag: "MATERIAIS DE OBRA", x: 33, z: -18, width: 11, depth: 8, height: 4.8, color: "#f59e0b", roofColor: "#1e293b", description: "Compre tijolos, telhas, portas, janelas, cercas, grama e tintas para construir no seu lote." },
    { id: "fabrica", name: "FÁBRICA DE ELETRÔNICOS", tag: "INDÚSTRIA & MONTAGEM", x: -33, z: -20, width: 12, depth: 9, height: 6.0, color: "#475569", roofColor: "#0f172a", description: "Opere a linha de montagem para gerar renda e financiar sua casa própria." },
    { id: "oficina", name: "OFICINA MECÂNICA", tag: "SERVIÇOS AUTOMOTIVOS", x: 16, z: -32, width: 11, depth: 8, height: 4.8, color: "#0284c7", roofColor: "#0f172a", description: "Trabalhe como mecânico(a) trocando pneus e realizando manutenção automotiva." },
    { id: "hotel", name: "HOTEL & POUSADA", tag: "DESCANSO & HOSPEDAGEM", x: -16, z: -32, width: 10, depth: 8, height: 6.2, color: "#8b5cf6", roofColor: "#1e1b4b", description: "Durma algumas horas à noite para recuperar sua energia e Qualidade de Vida." },
    { id: "prefeitura", name: "PREFEITURA & VILA NOVA", tag: "CIDADANIA & URBANISMO", x: -16, z: 16, width: 11, depth: 8, height: 6, color: "#5b8fb9", roofColor: "#1e293b", description: "Organize seu aluguel e acompanhe o desenvolvimento do loteamento Vila Nova." },
    { id: "hospital", name: "UNIDADE DE SAÚDE", tag: "SAÚDE & PREVENÇÃO", x: 16, z: 16, width: 11, depth: 8, height: 5, color: "#e2e8f0", roofColor: "#b91c1c", description: "Atendimento público gratuito para prevenção, descanso orientado e saúde." },
    { id: "igreja", name: "IGREJA & AÇÃO SOCIAL", tag: "FÉ, VALORES & CONVIVÊNCIA", x: -33, z: 2, width: 8, depth: 11, height: 6.5, color: "#f8fafc", roofColor: "#7c2d12", description: "Espaço voluntário de espiritualidade, oração, reflexão e solidariedade comunitária." },
    { id: "esporte", name: "ARENA ESPORTE & LAZER", tag: "ESPORTE & FUTEBOL", x: 34, z: 4, width: 13, depth: 13, height: 0.35, color: "#16a34a", roofColor: "#15803d", description: "Entre em campo para chutar a bola no gol e recuperar sua disposição física!" },
    { id: "fazenda", name: "FAZENDA & AGRICULTURA", tag: "AGRICULTURA & MANEJO", x: 0, z: -32, width: 10, depth: 7, height: 5.0, color: "#b91c1c", roofColor: "#fefce8", description: "Trabalhe limpando e capinando os canteiros ou colhendo alimentos orgânicos." }
  ];

  const BENCHES = [
    { id: "banco-1", name: "BANCO DA PRAÇA (NOROESTE)", tag: "LEITURA & RELAXAMENTO", x: -6.2, z: -6.2, sitAngle: Math.PI / 4, isBench: true, description: "Sente-se à sombra da praça para ler um livro e renovar sua mente." },
    { id: "banco-2", name: "BANCO DA PRAÇA (NORDESTE)", tag: "LEITURA & RELAXAMENTO", x: 6.2, z: -6.2, sitAngle: -Math.PI / 4, isBench: true, description: "Sente-se à sombra da praça para ler um livro e renovar sua mente." },
    { id: "banco-3", name: "BANCO DA PRAÇA (SUDOESTE)", tag: "LEITURA & RELAXAMENTO", x: -6.2, z: 6.2, sitAngle: (3 * Math.PI) / 4, isBench: true, description: "Sente-se à sombra da praça para ler um livro e renovar sua mente." },
    { id: "banco-4", name: "BANCO DA PRAÇA (SUDESTE)", tag: "LEITURA & RELAXAMENTO", x: 6.2, z: 6.2, sitAngle: -(3 * Math.PI) / 4, isBench: true, description: "Sente-se à sombra da praça para ler um livro e renovar sua mente." }
  ];

  const LOTS = [-30, -18, -6, 6, 18, 30].map((lx, idx) => ({
    id: `lote-${idx}`, index: idx, name: `LOTE VILA NOVA #${idx + 1}`, tag: "TERRENO RESIDENCIAL",
    x: lx, z: 36, width: 8, depth: 8, isLot: true,
    description: "Terreno 8x8m no bairro Vila Nova. Compre a escritura e construa bloco por bloco."
  }));

  const COMPUTING_CHALLENGES = [
    {
      id: "comp-rec-01",
      level: "RECUPERAÇÃO • Algoritmos no Cotidiano",
      question: "Para que a iluminação pública da praça acenda automaticamente ao anoitecer, qual estrutura lógica usamos?",
      options: [
        { text: "Condicional (SE luminosidade menor que 30% ENTÃO ligar_postes)", correct: true },
        { text: "Repetição infinita sem ler o sensor de luz", correct: false },
        { text: "Variável fixa desligada durante toda a noite", correct: false }
      ],
      rewardPoints: 45,
      cert: "Lógica Básica em Computação"
    },
    {
      id: "comp-ref-01",
      level: "REFORÇO • Variáveis e Orçamento Familiar",
      question: "Se o aluno recebe salário = 230 na Oficina e compra 2 tijolos (2 x 60 = 120), quanto sobra do salário do dia?",
      options: [
        { text: "R$ 110,00 (230 - 120)", correct: true },
        { text: "R$ 350,00 (230 + 120)", correct: false },
        { text: "R$ 170,00 (230 - 60)", correct: false }
      ],
      rewardPoints: 65,
      cert: "Programação Financeira I"
    },
    {
      id: "comp-apr-01",
      level: "APROFUNDAMENTO • Coordenadas 3D na Construção",
      question: "No terreno 3D, para empilhar uma telha exatamente em cima de uma parede de 2 blocos de altura, qual eixo aumentamos?",
      options: [
        { text: "Eixo Y (altura vertical)", correct: true },
        { text: "Apenas o Eixo X (largura lateral)", correct: false },
        { text: "Apenas o Eixo Z (profundidade)", correct: false }
      ],
      rewardPoints: 95,
      cert: "Modelagem Espacial & Coordenadas 3D"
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
    chime() { playTone(523.25, 0.35, "sine", 0); playTone(659.25, 0.35, "sine", 0.18); playTone(783.99, 0.5, "sine", 0.36); },
    workTick() { playTone(320, 0.06, "square", 0); },
    hoeHit() { playTone(180, 0.09, "triangle", 0); playTone(120, 0.08, "sine", 0.04); },
    kick() { playTone(140, 0.12, "sine", 0); playTone(95, 0.15, "triangle", 0.03); },
    pageTurn() { playTone(720, 0.05, "sine", 0); },
    snore() { playTone(190, 0.25, "sine", 0); playTone(165, 0.3, "sine", 0.25); },
    alert() { playTone(220, 0.18, "sawtooth", 0); }
  };

  const STORAGE_KEY = "vida_na_terra_students_v2";
  const playerState = {
    name: "Novo Habitante",
    educationLevel: "Ensino Básico Concluído",
    money: GAME_CONFIG.initialMoney,
    life: GAME_CONFIG.initialLife,
    econPoints: GAME_CONFIG.initialEconPoints,
    hasRentPaid: false,
    ownedLotId: null,
    inventory: { tijolo: 4, telha: 2, porta: 1, janela: 1, cerca: 4, grama: 4, tinta: 1 },
    selectedPaintColor: PAINT_COLORS[0].hex,
    placedBlocks: [],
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

  function updateHUD() {
    const eq = calculateBalanceIndex();
    const elNome = document.getElementById("hud-nome");
    if (elNome) elNome.textContent = playerState.name;
    const elForm = document.getElementById("hud-formacao");
    if (elForm) elForm.textContent = `Formação: ${playerState.educationLevel}`;
    const elVida = document.getElementById("val-vida");
    if (elVida) elVida.textContent = `${playerState.life} / 100`;
    const barVida = document.getElementById("bar-vida");
    if (barVida) barVida.style.width = `${playerState.life}%`;
    const elDin = document.getElementById("val-dinheiro");
    if (elDin) elDin.textContent = playerState.money.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    const elPts = document.getElementById("val-pontos");
    if (elPts) elPts.textContent = `${playerState.econPoints} pts`;
    const elEq = document.getElementById("val-equilibrio");
    if (elEq) elEq.textContent = `${eq}%`;
    saveLocal();
  }

  function modifyStats({ money = 0, life = 0, econPoints = 0 }) {
    playerState.money = Math.max(0, playerState.money + money);
    playerState.life = Math.max(0, Math.min(100, playerState.life + life));
    playerState.econPoints = Math.max(0, playerState.econPoints + econPoints);
    updateHUD();
  }

  // Botão Iniciar blindado (funciona mesmo antes ou durante o carregamento do 3D)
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
      notify(`Bem-vindo(a), ${playerState.name}! Use W A S D para andar e E para interagir.`);
    });
  }

  if (typeof BABYLON === "undefined") {
    notify("⚠️ Erro ao carregar motor 3D Babylon.js. Verifique sua conexão com a internet.");
    return;
  }

  const clockBadge = document.createElement("div");
  clockBadge.style.cssText = `
    position: fixed; top: 82px; right: 16px; z-index: 15;
    background: rgba(15, 23, 42, 0.86); border: 1px solid rgba(255,255,255,0.16);
    padding: 8px 14px; border-radius: 12px; color: #f8fafc;
    font-family: Inter, sans-serif; font-size: 13px; font-weight: 700;
    display: flex; align-items: center; gap: 8px; backdrop-filter: blur(8px);
  `;
  clockBadge.innerHTML = `<span id="time-icon">☀️</span><span id="time-clock">08:00 • Manhã</span>`;
  document.body.appendChild(clockBadge);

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
    ctx.font = "bold 31px Inter, Arial, sans-serif";
    ctx.fillStyle = "#1e293b";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(text, 256, 66);
    tex.update();
    return tex;
  }

  scene.clearColor = new BABYLON.Color4(0.52, 0.78, 0.96, 1);
  scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.004;
  scene.fogColor = new BABYLON.Color3(0.75, 0.88, 0.96);
  scene.collisionsEnabled = true;

  const hemi = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene);
  hemi.intensity = 0.82;
  const sun = new BABYLON.DirectionalLight("sun", new BABYLON.Vector3(-0.6, -1, 0.4), scene);
  sun.position = new BABYLON.Vector3(35, 55, -35);
  sun.intensity = 0.85;

  const shadowGen = new BABYLON.ShadowGenerator(1024, sun);
  shadowGen.useBlurExponentialShadowMap = true;

  const ground = BABYLON.MeshBuilder.CreateGround("ground", { width: 140, height: 140 }, scene);
  ground.material = makeMat("grassMat", "#5aa14d");
  ground.receiveShadows = true;

  const plaza = BABYLON.MeshBuilder.CreateCylinder("plaza", { diameter: 21, height: 0.08, tessellation: 36 }, scene);
  plaza.position.y = 0.04; plaza.material = makeMat("plazaMat", "#e5dec9"); plaza.receiveShadows = true;

  const fountain = BABYLON.MeshBuilder.CreateCylinder("fountain", { diameter: 4.4, height: 0.65 }, scene);
  fountain.position.y = 0.32; fountain.material = makeMat("stoneMat", "#94a3b8");

  const water = BABYLON.MeshBuilder.CreateCylinder("water", { diameter: 3.8, height: 0.7 }, scene);
  water.position.y = 0.35; water.material = makeMat("waterMat", "#38bdf8", "#ffffff");

  const roadMat = makeMat("roadMat", "#334155");
  const roadNS = BABYLON.MeshBuilder.CreateBox("roadNS", { width: 7.5, height: 0.06, depth: 115 }, scene);
  roadNS.position.y = 0.03; roadNS.material = roadMat; roadNS.receiveShadows = true;

  const roadEW = BABYLON.MeshBuilder.CreateBox("roadEW", { width: 115, height: 0.06, depth: 7.5 }, scene);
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
    base.checkCollisions = true;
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

  // Tapete e Genuflexório da Igreja
  const churchCarpet = BABYLON.MeshBuilder.CreateBox("churchCarpet", { width: 2.4, height: 0.04, depth: 1.8 }, scene);
  churchCarpet.position.set(-27.4, 0.02, 2); churchCarpet.material = makeMat("carpetMat", "#991b1b");
  const kneelerPad = BABYLON.MeshBuilder.CreateBox("kneelerPad", { width: 0.55, height: 0.16, depth: 1.3 }, scene);
  kneelerPad.position.set(-27.8, 0.08, 2); kneelerPad.material = makeMat("kneelerMat", "#78350f");
  const kneelerRail = BABYLON.MeshBuilder.CreateBox("kneelerRail", { width: 0.35, height: 0.75, depth: 1.3 }, scene);
  kneelerRail.position.set(-28.25, 0.38, 2); kneelerRail.material = makeMat("kneelerRailMat", "#451a03");

  // Cama do Hotel
  const bedFrame = BABYLON.MeshBuilder.CreateBox("hotelBedFrame", { width: 1.5, height: 0.45, depth: 2.3 }, scene);
  bedFrame.position.set(-16, 0.25, -26.4); bedFrame.material = makeMat("bedWood", "#78350f");
  const mattress = BABYLON.MeshBuilder.CreateBox("hotelMattress", { width: 1.38, height: 0.25, depth: 2.15 }, scene);
  mattress.position.set(-16, 0.56, -26.4); mattress.material = makeMat("mattressMat", "#f8fafc");
  const blanket = BABYLON.MeshBuilder.CreateBox("hotelBlanket", { width: 1.4, height: 0.28, depth: 1.35 }, scene);
  blanket.position.set(-16, 0.58, -26.05); blanket.material = makeMat("blanketMat", "#7c3aed");
  const pillow = BABYLON.MeshBuilder.CreateBox("hotelPillow", { width: 0.95, height: 0.16, depth: 0.45 }, scene);
  pillow.position.set(-16, 0.72, -27.15); pillow.material = makeMat("pillowMat", "#e2e8f0");

  // Carro 3D na Oficina Mecânica
  const carGroup = new BABYLON.TransformNode("mechanicCar", scene);
  carGroup.position.set(16, 0, -26.2);
  const carBody = BABYLON.MeshBuilder.CreateBox("carBody", { width: 2.1, height: 0.75, depth: 3.8 }, scene);
  carBody.parent = carGroup; carBody.position.y = 0.72; carBody.material = makeMat("carPaint", "#ef4444");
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

  // Traves e Bola de Futebol na Arena
  const goalPostMat = makeMat("goalMat", "#ffffff");
  const leftPost = BABYLON.MeshBuilder.CreateCylinder("goalLeft", { height: 2.2, diameter: 0.14 }, scene);
  leftPost.position.set(32.2, 1.1, -1.5); leftPost.material = goalPostMat;
  const rightPost = BABYLON.MeshBuilder.CreateCylinder("goalRight", { height: 2.2, diameter: 0.14 }, scene);
  rightPost.position.set(35.8, 1.1, -1.5); rightPost.material = goalPostMat;
  const crossBar = BABYLON.MeshBuilder.CreateCylinder("goalTop", { height: 3.75, diameter: 0.14 }, scene);
  crossBar.rotation.z = Math.PI / 2; crossBar.position.set(34, 2.2, -1.5); crossBar.material = goalPostMat;

  const soccerBall = BABYLON.MeshBuilder.CreateSphere("soccerBall", { diameter: 0.48, segments: 12 }, scene);
  soccerBall.position.set(34, 0.42, 4.5);
  soccerBall.material = makeMat("ballMat", "#ffffff", "#ffffff");

  // Depósito, Esteira da Fábrica e Canteiros da Fazenda
  const brickPile = BABYLON.MeshBuilder.CreateBox("brickPile", { width: 1.6, height: 0.9, depth: 1.2 }, scene);
  brickPile.position.set(30.5, 0.45, -12.5); brickPile.material = makeMat("brickPileMat", "#c2410c");
  const tilePile = BABYLON.MeshBuilder.CreateBox("tilePile", { width: 1.6, height: 0.7, depth: 1.2 }, scene);
  tilePile.position.set(35.5, 0.35, -12.5); tilePile.material = makeMat("tilePileMat", "#7f1d1d");

  const conveyor = BABYLON.MeshBuilder.CreateBox("conveyorBelt", { width: 6.5, height: 0.9, depth: 1.4 }, scene);
  conveyor.position.set(-33, 0.45, -13.2); conveyor.material = makeMat("convMat", "#1e293b");
  const productBox = BABYLON.MeshBuilder.CreateBox("factoryProduct", { width: 0.75, height: 0.55, depth: 0.75 }, scene);
  productBox.position.set(-34.8, 1.18, -13.2); productBox.material = makeMat("prodMat", "#38bdf8");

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

  // Lotes Vila Nova
  const lotMat = makeMat("lotMat", "#65a30d");
  const lotOwnedMat = makeMat("lotOwnedMat", "#a3e635");
  const lotMeshes = {};

  LOTS.forEach((lot) => {
    const mesh = BABYLON.MeshBuilder.CreateBox(lot.id, { width: lot.width, height: 0.08, depth: lot.depth }, scene);
    mesh.position.set(lot.x, 0.04, lot.z); mesh.material = lotMat;
    lotMeshes[lot.id] = mesh;

    const post = BABYLON.MeshBuilder.CreateCylinder(`${lot.id}-post`, { height: 1.4, diameter: 0.12 }, scene);
    post.position.set(lot.x - 3.6, 0.7, lot.z - 3.8); post.material = makeMat(`${lot.id}-postMat`, "#475569");
    const board = BABYLON.MeshBuilder.CreateBox(`${lot.id}-board`, { width: 1.9, height: 0.55, depth: 0.08 }, scene);
    board.position.set(lot.x - 3.6, 1.35, lot.z - 3.8);
    const bMat = new BABYLON.StandardMaterial(`${lot.id}-bMat`, scene);
    bMat.diffuseTexture = createSignTexture(`LOTE #${lot.index + 1}`);
    board.material = bMat;
  });

  // Sistema de Construção Modular
  const placedMeshesMap = new Map();
  let buildModeActive = false;
  const BUILD_KEYS = ["tijolo", "telha", "porta", "janela", "cerca", "grama", "tinta"];
  let selectedToolIndex = 0;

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
    background: rgba(15, 23, 42, 0.92); border: 1px solid rgba(255,255,255,0.22);
    z-index: 25; color: #fff; font-family: Inter, sans-serif; font-size: 12px;
    box-shadow: 0 12px 30px rgba(0,0,0,0.45); flex-wrap: wrap; justify-content: center;
  `;
  document.body.appendChild(hotbar);

  function renderHotbar() {
    if (!buildModeActive) { hotbar.style.display = "none"; return; }
    hotbar.style.display = "flex";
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

    hotbar.innerHTML = `${itemsHtml}<div style="width:100%; text-align:center; font-size:11px; color:#cbd5e1; margin-top:2px;"><strong>[ESPAÇO]</strong> Colocar/Pintar • <strong>[X]</strong> Remover • <strong>[C]</strong> Cor • <strong>[B]</strong> Sair</div>`;
    hotbar.querySelectorAll("[data-idx]").forEach((el) => {
      el.onclick = () => { selectedToolIndex = Number(el.getAttribute("data-idx")); renderHotbar(); };
    });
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

  function rebuildAllSavedBlocks() {
    placedMeshesMap.forEach((v) => v.mesh.dispose());
    placedMeshesMap.clear();
    (playerState.placedBlocks || []).forEach((blk) => createBlockMesh(blk));
  }

  function getOwnedLot() { return LOTS.find((l) => l.id === playerState.ownedLotId) || null; }
  function isInsideLot(x, z, lot) { return lot ? Math.abs(x - lot.x) <= 3.6 && Math.abs(z - lot.z) <= 3.6 : false; }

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
    if (!lot) return notify("⚠️ Você precisa comprar um lote no Vila Nova primeiro!");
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

    if (count <= 0) { sfx.alert(); return notify(`⚠️ Sem ${cat.name} no inventário!`); }
    const cell = getTargetBuildCell();
    if (!cell) return notify("📐 Aproxime-se de dentro do seu lote no Vila Nova para encaixar o bloco.");
    if (cell.gy > 0 && !cat.stackable) return notify(`⚠️ ${cat.name} deve ser colocado diretamente no chão.`);

    const blockData = { gx: cell.gx, gy: cell.gy, gz: cell.gz, type: toolKey, color: cat.color };
    playerState.placedBlocks.push(blockData);
    playerState.inventory[toolKey] = count - 1;
    createBlockMesh(blockData);
    modifyStats({ life: cat.lifeBonus || 1, econPoints: 4 });
    sfx.build(); renderHotbar();
  }

  function removeLastBlockAtCursor() {
    const gx = Math.round(player.position.x + Math.sin(player.rotation.y) * 1.45);
    const gz = Math.round(player.position.z + Math.cos(player.rotation.y) * 1.45);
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

  const camera = new BABYLON.ArcRotateCamera("cam", -Math.PI / 2, 1.18, 7.5, player.position.clone(), scene);
  camera.attachControl(canvas, true);
  camera.lowerRadiusLimit = 3.5; camera.upperRadiusLimit = 18;
  camera.lowerBetaLimit = 0.35; camera.upperBetaLimit = 1.42;
  camera.panningSensibility = 0;
  camera.inputs.removeByType("ArcRotateCameraKeyboardMoveInput");
  scene.activeCamera = camera;

  onGameStartCallback = () => {
    if (playerState.ownedLotId && lotMeshes[playerState.ownedLotId]) {
      lotMeshes[playerState.ownedLotId].material = lotOwnedMat;
    }
    rebuildAllSavedBlocks();
    if (canvas) canvas.focus();
  };

  let simHour = 8.0;
  function updateDayNightCycle(delta) {
    simHour = (simHour + delta * 0.125) % 24;
    const hh = String(Math.floor(simHour)).padStart(2, "0");
    const mm = String(Math.floor((simHour % 1) * 60)).padStart(2, "0");
    const isNight = simHour >= 19 || simHour < 5.5;
    const isSunset = (simHour >= 17 && simHour < 19) || (simHour >= 5.5 && simHour < 7);
    const iconEl = document.getElementById("time-icon");
    const clockEl = document.getElementById("time-clock");

    if (isNight) {
      if (iconEl) iconEl.textContent = "🌙";
      if (clockEl) clockEl.textContent = `${hh}:${mm} • Noite`;
      scene.clearColor = BABYLON.Color4.Lerp(scene.clearColor, new BABYLON.Color4(0.05, 0.08, 0.18, 1), 0.05);
      scene.fogColor = new BABYLON.Color3(0.06, 0.09, 0.2);
      hemi.intensity = 0.28; sun.intensity = 0.15;
      windowMat.emissiveColor = new BABYLON.Color3(0.95, 0.85, 0.45);
      lampBulbMat.emissiveColor = new BABYLON.Color3(1.0, 0.9, 0.5);
    } else if (isSunset) {
      if (iconEl) iconEl.textContent = "🌅";
      if (clockEl) clockEl.textContent = `${hh}:${mm} • Entardecer`;
      scene.clearColor = BABYLON.Color4.Lerp(scene.clearColor, new BABYLON.Color4(0.85, 0.48, 0.32, 1), 0.05);
      scene.fogColor = new BABYLON.Color3(0.85, 0.55, 0.4);
      hemi.intensity = 0.58; sun.intensity = 0.55;
      windowMat.emissiveColor = new BABYLON.Color3(0.45, 0.4, 0.25);
      lampBulbMat.emissiveColor = new BABYLON.Color3(0.7, 0.6, 0.3);
    } else {
      if (iconEl) iconEl.textContent = "☀️";
      if (clockEl) clockEl.textContent = `${hh}:${mm} • Dia`;
      scene.clearColor = BABYLON.Color4.Lerp(scene.clearColor, new BABYLON.Color4(0.52, 0.78, 0.96, 1), 0.05);
      scene.fogColor = new BABYLON.Color3(0.75, 0.88, 0.96);
      hemi.intensity = 0.84; sun.intensity = 0.88;
      windowMat.emissiveColor = new BABYLON.Color3(0.15, 0.28, 0.38);
      lampBulbMat.emissiveColor = new BABYLON.Color3(0.15, 0.15, 0.1);
    }
  }

  let activeJob = null;
  function resetAvatarPose() {
    setHoeVisible(false); wrenchTool.isVisible = false; setBookVisible(false);
    avatarGroup.rotation.x = 0; avatarGroup.rotation.z = 0; avatarGroup.position.set(0, -0.95, 0);
    rightArm.rotation.x = 0; rightArm.rotation.z = 0; leftArm.rotation.x = 0; leftArm.rotation.z = 0;
    rightLeg.rotation.x = 0; leftLeg.rotation.x = 0; head.rotation.x = 0; head.rotation.y = 0;
    if (targetWheel) targetWheel.position.y = 0.42;
  }

  function startAnimatedActivity({ type, targetPos, faceAngle, duration = 4.0, requiresEnergy = false, startMsg, onComplete }) {
    if (requiresEnergy && playerState.life < 15) {
      sfx.alert();
      return notify("⚠️ Sua VIDA está baixa! Durma no Hotel, leia na praça ou jogue futebol antes de trabalhar.");
    }
    document.getElementById("action-modal").classList.add("hidden");
    player.position.set(targetPos.x, 1.0, targetPos.z);
    player.rotation.y = faceAngle;
    setHoeVisible(type === "farm");
    wrenchTool.isVisible = (type === "factory" || type === "mechanic");
    setBookVisible(type === "read");
    if (type === "factory") productBox.position.x = -34.8;
    if (type === "farm") weedsMeshes.forEach((w) => { w.isVisible = true; });
    if (type === "soccer") soccerBall.position.set(34, 0.42, 4.5);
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
          type: "pray_kneel", targetPos: { x: -27.6, z: 2.0 }, faceAngle: -Math.PI / 2, duration: 4.2,
          startMsg: "🙏 Ajoelhado(a) com os braços erguidos em oração...",
          onComplete: () => { player.position.set(-26.3, 1.0, 2.0); modifyStats({ life: 16 }); sfx.chime(); notify("🕊️ Momento de fé e paz interior! +16 VIDA."); }
        });
      });
      addActionBtn(body, "Erguer os Braços em Celebração Comunitária", "Ergue os braços em louvor e convivência", "Voluntário | +14 VIDA", () => {
        startAnimatedActivity({
          type: "pray_stand", targetPos: { x: -27.2, z: 2.0 }, faceAngle: -Math.PI / 2, duration: 3.8,
          startMsg: "🙌 Erguendo os braços em celebração...",
          onComplete: () => { player.position.set(-26.3, 1.0, 2.0); modifyStats({ life: 14 }); sfx.chime(); notify("✨ Paz renovada! +14 VIDA."); }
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
        addActionBtn(body, `Comprar Escritura do ${target.name}`, "Terreno 8x8m pronto para construção modular", "-R$ 800 | +40 pts", () => {
          if (playerState.money < 800) { sfx.alert(); return notify("⚠️ Você precisa de R$ 800,00."); }
          playerState.ownedLotId = target.id; lotMeshes[target.id].material = lotOwnedMat;
          modifyStats({ money: -800, econPoints: 40, life: 5 }); sfx.coin(); buildModeActive = true; renderHotbar();
          notify("📜 Terreno adquirido! Modo Construção ativado: [1-7] e [ESPAÇO]!");
          modal.classList.add("hidden");
        });
      } else {
        addActionBtn(body, buildModeActive ? "Desativar Modo Construção" : "Ativar Modo Construção", "Construa bloco por bloco no seu lote", "Tecla [B]", () => {
          buildModeActive = !buildModeActive; renderHotbar(); modal.classList.add("hidden");
        });
        if (playerState.placedBlocks.length >= 6) {
          addActionBtn(body, "Dormir na Minha Casa Própria", "Descanso gratuito no seu lar (amanhece o dia)", "Gratuito | +25 VIDA", () => {
            startAnimatedActivity({
              type: "sleep", targetPos: { x: target.x, z: target.z - 2.2 }, faceAngle: Math.PI, duration: 3.5,
              startMsg: "😴 Dormindo na sua casa própria...",
              onComplete: () => { simHour = 7.0; modifyStats({ life: 25 }); sfx.heal(); notify("☀️ Bom dia! +25 VIDA!"); }
            });
          });
        }
      }
      modal.classList.remove("hidden");
      return;
    }

    if (target.id === "hotel") {
      addActionBtn(body, "Dormir na Cama do Hotel", "Deita na cama, descansa e o dia amanhece", "-R$ 60 | +25 VIDA", () => {
        if (playerState.money < 60) { sfx.alert(); return notify("⚠️ Saldo insuficiente (R$ 60)."); }
        modifyStats({ money: -60 });
        startAnimatedActivity({
          type: "sleep", targetPos: { x: -16, z: -26.4 }, faceAngle: Math.PI, duration: 4.0,
          startMsg: "😴 Deitado(a) na cama do Hotel descansando... Zzz",
          onComplete: () => { player.position.set(-14.5, 1.0, -26.4); simHour = 7.0; modifyStats({ life: 25 }); sfx.heal(); notify("☀️ Bom dia! +25 VIDA!"); }
        });
      });
      modal.classList.remove("hidden");
      return;
    }

    if (target.id === "esporte") {
      addActionBtn(body, "Bater Pênalti e Jogar Futebol", "Corre, chuta a bola no gol e comemora!", "Gratuito | +20 VIDA", () => {
        startAnimatedActivity({
          type: "soccer", targetPos: { x: 34, z: 6.2 }, faceAngle: Math.PI, duration: 3.6,
          startMsg: "⚽ Preparando o chute para o gol...",
          onComplete: () => { modifyStats({ life: 20 }); sfx.success(); notify("🥅 GOLAÇO! +20 VIDA!"); }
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
        addActionBtn(body, `Comprar ${item.name} (Você tem: ${owned})`, item.isPaint ? "Pinta paredes e cercas" : "Adiciona ao inventário", `-R$ ${item.price}`, () => {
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
          type: "factory", targetPos: { x: -33, z: -11.8 }, faceAngle: Math.PI, duration: 4.0, requiresEnergy: true,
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
      addActionBtn(body, "Colher Hortaliças Frescas", "Alimento natural da horta", "Gratuito | +16 VIDA", () => {
        modifyStats({ life: 16 }); sfx.heal(); notify("🥬 +16 VIDA!");
      });
    } else if (target.id === "escola") {
      COMPUTING_CHALLENGES.forEach((ch) => {
        const done = playerState.completedMissions.includes(ch.id);
        addActionBtn(body, ch.level, done ? `✅ Certificado: ${ch.cert}` : "Resolver desafio de Computação", done ? "CONCLUÍDO" : `+${ch.rewardPoints} pts`, () => {
          body.innerHTML = `<div class="quiz-box"><strong>${ch.level}</strong><p style="margin-top:8px;color:#fff">${ch.question}</p><div class="quiz-options" id="q-opts"></div></div>`;
          const opts = body.querySelector("#q-opts");
          ch.options.forEach((opt) => {
            const ob = document.createElement("button");
            ob.className = "quiz-opt";
            ob.textContent = opt.text;
            ob.onclick = () => {
              if (opt.correct) {
                if (!playerState.completedMissions.includes(ch.id)) {
                  playerState.completedMissions.push(ch.id);
                  playerState.educationLevel = ch.cert;
                  modifyStats({ econPoints: ch.rewardPoints, life: 5 });
                }
                sfx.success(); notify(`🎓 Certificado: ${ch.cert}`); modal.classList.add("hidden");
              } else { sfx.alert(); notify("💡 Tente novamente!"); }
            };
            opts.appendChild(ob);
          });
        });
      });
    } else if (target.id === "mercado") {
      addActionBtn(body, "Comprar Alimentação Saudável", "Repõe nutrientes e saúde", "-R$ 90 | +15 VIDA", () => {
        if (playerState.money < 90) { sfx.alert(); return notify("⚠️ Saldo insuficiente."); }
        modifyStats({ money: -90, life: 15 }); sfx.heal(); notify("🥗 +15 VIDA!");
      });
    } else if (target.id === "prefeitura") {
      addActionBtn(body, "Pagar Aluguel Mensal", "Mantém moradia regularizada", "-R$ 400 | +20 pts | +8 VIDA", () => {
        if (playerState.hasRentPaid) return notify("✅ Aluguel já pago!");
        if (playerState.money < 400) { sfx.alert(); return notify("⚠️ Saldo insuficiente."); }
        playerState.hasRentPaid = true; modifyStats({ money: -400, econPoints: 20, life: 8 }); sfx.coin(); notify("🏠 Aluguel pago!");
      });
    } else if (target.id === "hospital") {
      addActionBtn(body, "Check-up Preventivo (SUS)", "Atendimento público gratuito", "Gratuito | +12 VIDA", () => {
        modifyStats({ life: 12 }); sfx.heal(); notify("🩺 +12 VIDA!");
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
      if (!playerState.ownedLotId) return notify("⚠️ Compre um lote no Vila Nova antes!");
      buildModeActive = !buildModeActive; renderHotbar();
    }
    if (buildModeActive && ["1", "2", "3", "4", "5", "6", "7"].includes(k)) { selectedToolIndex = Number(k) - 1; renderHotbar(); }
    if (buildModeActive && k === "c") {
      paintIndex = (paintIndex + 1) % PAINT_COLORS.length;
      playerState.selectedPaintColor = PAINT_COLORS[paintIndex].hex;
      selectedToolIndex = 6; renderHotbar();
    }
    if (buildModeActive && k === " ") placeOrPaintBlock();
    if (buildModeActive && k === "x") removeLastBlockAtCursor();
    if (k === "escape") document.getElementById("action-modal").classList.add("hidden");
  });

  window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
  window.addEventListener("blur", () => { Object.keys(keys).forEach((k) => { keys[k] = false; }); });

  const closeBtn = document.getElementById("modal-close");
  if (closeBtn) closeBtn.onclick = () => document.getElementById("action-modal").classList.add("hidden");

  updateHUD();
  const ALL_INTERACTABLES = [...BENCHES, ...BUILDINGS, ...LOTS];

  engine.runRenderLoop(() => {
    const delta = Math.min(engine.getDeltaTime() / 1000, 0.05);
    const modal = document.getElementById("action-modal");
    const isModalOpen = modal ? !modal.classList.contains("hidden") : false;

    if (started) updateDayNightCycle(delta);

    if (started && activeJob) {
      activeJob.elapsed += delta;
      activeJob.tickTimer += delta;
      walkCycle += delta * 12;
      const p = activeJob.elapsed / activeJob.duration;

      if (activeJob.type === "pray_kneel") {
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
      } else if (activeJob.type === "sleep") {
        avatarGroup.position.set(0, -0.35, 0); avatarGroup.rotation.x = -Math.PI / 2;
        if (activeJob.tickTimer >= 1.3) { activeJob.tickTimer = 0; sfx.snore(); }
      } else if (activeJob.type === "soccer") {
        if (p < 0.35) {
          player.position.z = 6.2 - (p / 0.35) * 1.3;
          leftLeg.rotation.x = Math.sin(walkCycle * 1.5) * 0.7; rightLeg.rotation.x = -Math.sin(walkCycle * 1.5) * 0.7;
        } else if (p < 0.5) {
          rightLeg.rotation.x = -1.1;
          if (activeJob.tickTimer > 0) { activeJob.tickTimer = -10; sfx.kick(); }
        } else {
          const ballP = Math.min(1, (p - 0.42) / 0.45);
          soccerBall.position.z = 4.5 - ballP * 6.3;
          soccerBall.position.y = 0.42 + Math.sin(ballP * Math.PI) * 1.1;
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
        productBox.position.x = -34.8 + p * 3.6;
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

      if (move.lengthSquared() > 0) {
        move.normalize();
        const running = Boolean(keys["shift"]);
        const speed = running ? 11 : 6;
        const vel = move.scale(speed * delta);
        vel.y = 0;
        player.moveWithCollisions(vel);
        player.position.y = 1.0;
        player.rotation.y = Math.atan2(move.x, move.z);

        walkCycle += delta * (running ? 14 : 9);
        const swing = Math.sin(walkCycle) * (running ? 0.85 : 0.55);
        leftLeg.rotation.x = swing; rightLeg.rotation.x = -swing;
        leftArm.rotation.x = -swing * 0.8; rightArm.rotation.x = swing * 0.8;
        avatarGroup.position.y = -0.95 + Math.abs(Math.cos(walkCycle)) * 0.06;
      } else {
        walkCycle += delta * 2.2;
        leftLeg.rotation.x *= 0.82; rightLeg.rotation.x *= 0.82;
        leftArm.rotation.x = Math.sin(walkCycle) * 0.04; rightArm.rotation.x = -Math.sin(walkCycle) * 0.04;
        avatarGroup.position.y = -0.95;
      }

      const distFountain = Math.hypot(player.position.x, player.position.z);
      if (distFountain < 2.65) {
        const angle = Math.atan2(player.position.z, player.position.x);
        player.position.x = Math.cos(angle) * 2.65;
        player.position.z = Math.sin(angle) * 2.65;
      }

      player.position.x = BABYLON.Scalar.Clamp(player.position.x, -GAME_CONFIG.worldLimit, GAME_CONFIG.worldLimit);
      player.position.z = BABYLON.Scalar.Clamp(player.position.z, -GAME_CONFIG.worldLimit, GAME_CONFIG.worldLimit);
      camera.target = BABYLON.Vector3.Lerp(camera.target, player.position.add(new BABYLON.Vector3(0, 0.9, 0)), 0.18);

      if (buildModeActive) {
        const cell = getTargetBuildCell();
        const toolKey = BUILD_KEYS[selectedToolIndex];
        const cat = MATERIALS_CATALOG[toolKey];
        if (cell) {
          ghostBox.isVisible = true;
          ghostBox.scaling.set(cat.width, cat.height || 1.0, cat.depth);
          ghostBox.position.set(cell.gx, cell.gy + (cat.height || 1.0) / 2, cell.gz);
          ghostMat.diffuseColor = BABYLON.Color3.FromHexString(toolKey === "tinta" ? playerState.selectedPaintColor : cat.color);
        } else ghostBox.isVisible = false;
      } else ghostBox.isVisible = false;

      let found = null;
      for (const item of ALL_INTERACTABLES) {
        const dist = BABYLON.Vector2.Distance(new BABYLON.Vector2(player.position.x, player.position.z), new BABYLON.Vector2(item.x, item.z));
        const radius = item.isBench ? 2.1 : (item.isLot ? 4.8 : Math.max(item.width, item.depth) * 0.72 + 2.5);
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
