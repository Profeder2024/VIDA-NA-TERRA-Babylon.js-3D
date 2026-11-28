(() => {
  "use strict";

  const GAME_CONFIG = {
    initialMoney: 1000,
    initialLife: 80,
    initialEconPoints: 10,
    worldLimit: 58
  };

  // Catálogo de materiais estilo Minecraft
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
    {
      id: "escola",
      name: "ESCOLA MUNICIPAL",
      tag: "EDUCAÇÃO & COMPUTAÇÃO",
      x: -16, z: -15, width: 11, depth: 8, height: 5.5,
      color: "#e6b84c", roofColor: "#2b3a42",
      description: "Estude Computação para conquistar certificações e aumentar seu Poder Econômico."
    },
    {
      id: "mercado",
      name: "SUPERMERCADO CENTRAL",
      tag: "COMÉRCIO & ALIMENTAÇÃO",
      x: 16, z: -15, width: 11, depth: 8, height: 4.5,
      color: "#d96b43", roofColor: "#334155",
      description: "Compre alimentação saudável para manter sua Qualidade de Vida."
    },
    {
      id: "deposito",
      name: "DEPÓSITO & CONSTRUÇÃO",
      tag: "MATERIAIS DE OBRA",
      x: 33, z: -18, width: 11, depth: 8, height: 4.8,
      color: "#f59e0b", roofColor: "#1e293b",
      description: "Compre tijolos, telhas, portas, janelas, cercas, grama e tintas para construir no seu lote."
    },
    {
      id: "fabrica",
      name: "FÁBRICA DE ELETRÔNICOS",
      tag: "INDÚSTRIA & MONTAGEM",
      x: -33, z: -20, width: 12, depth: 9, height: 6.0,
      color: "#475569", roofColor: "#0f172a",
      description: "Opere a linha de montagem para gerar renda e financiar sua casa própria."
    },
    {
      id: "oficina",
      name: "OFICINA MECÂNICA",
      tag: "SERVIÇOS AUTOMOTIVOS",
      x: 16, z: -32, width: 11, depth: 8, height: 4.8,
      color: "#0284c7", roofColor: "#0f172a",
      description: "Trabalhe como mecânico(a) trocando pneus e realizando manutenção automotiva."
    },
    {
      id: "hotel",
      name: "HOTEL & POUSADA",
      tag: "DESCANSO & HOSPEDAGEM",
      x: -16, z: -32, width: 10, depth: 8, height: 6.2,
      color: "#8b5cf6", roofColor: "#1e1b4b",
      description: "Durma algumas horas à noite para recuperar sua energia e Qualidade de Vida."
    },
    {
      id: "prefeitura",
      name: "PREFEITURA & VILA NOVA",
      tag: "CIDADANIA & URBANISMO",
      x: -16, z: 16, width: 11, depth: 8, height: 6,
      color: "#5b8fb9", roofColor: "#1e293b",
      description: "Organize seu aluguel e acompanhe o desenvolvimento do loteamento Vila Nova."
    },
    {
      id: "hospital",
      name: "UNIDADE DE SAÚDE",
      tag: "SAÚDE & PREVENÇÃO",
      x: 16, z: 16, width: 11, depth: 8, height: 5,
      color: "#e2e8f0", roofColor: "#b91c1c",
      description: "Atendimento público gratuito para prevenção, descanso orientado e saúde."
    },
    {
      id: "igreja",
      name: "IGREJA & AÇÃO SOCIAL",
      tag: "FÉ, VALORES & CONVIVÊNCIA",
      x: -33, z: 2, width: 8, depth: 11, height: 6.5,
      color: "#f8fafc", roofColor: "#7c2d12",
      description: "Espaço voluntário de espiritualidade, oração, reflexão e solidariedade comunitária."
    },
    {
      id: "esporte",
      name: "ARENA ESPORTE & LAZER",
      tag: "ESPORTE & FUTEBOL",
      x: 34, z: 4, width: 13, depth: 13, height: 0.35,
      color: "#16a34a", roofColor: "#15803d",
      description: "Entre em campo para chutar a bola no gol e recuperar sua disposição física!"
    },
    {
      id: "fazenda",
      name: "FAZENDA & AGRICULTURA",
      tag: "AGRICULTURA & MANEJO",
      x: 0, z: -32, width: 10, depth: 7, height: 5.0,
      color: "#b91c1c", roofColor: "#fefce8",
      description: "Trabalhe limpando e capinando os canteiros ou colhendo alimentos orgânicos."
    }
  ];

  // Bancos da Praça Central interativos para sentar e ler livros
  const BENCHES = [
    { id: "banco-1", name: "BANCO DA PRAÇA (NOROESTE)", tag: "LEITURA & RELAXAMENTO", x: -6.2, z: -6.2, sitAngle: Math.PI / 4, isBench: true, description: "Sente-se à sombra da praça para ler um livro e renovar sua mente." },
    { id: "banco-2", name: "BANCO DA PRAÇA (NORDESTE)", tag: "LEITURA & RELAXAMENTO", x: 6.2, z: -6.2, sitAngle: -Math.PI / 4, isBench: true, description: "Sente-se à sombra da praça para ler um livro e renovar sua mente." },
    { id: "banco-3", name: "BANCO DA PRAÇA (SUDOESTE)", tag: "LEITURA & RELAXAMENTO", x: -6.2, z: 6.2, sitAngle: (3 * Math.PI) / 4, isBench: true, description: "Sente-se à sombra da praça para ler um livro e renovar sua mente." },
    { id: "banco-4", name: "BANCO DA PRAÇA (SUDESTE)", tag: "LEITURA & RELAXAMENTO", x: 6.2, z: 6.2, sitAngle: -(3 * Math.PI) / 4, isBench: true, description: "Sente-se à sombra da praça para ler um livro e renovar sua mente." }
  ];

  // 6 Terrenos lado a lado no Vila Nova
  const LOTS = [-30, -18, -6, 6, 18, 30].map((lx, idx) => ({
    id: `lote-${idx}`,
    index: idx,
    name: `LOTE VILA NOVA #${idx + 1}`,
    tag: "TERRENO RESIDENCIAL",
    x: lx,
    z: 36,
    width: 8,
    depth: 8,
    isLot: true,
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
        { text: "R\$ 110,00 (230 - 120)", correct: true },
        { text: "R\$ 350,00 (230 + 120)", correct: false },
        { text: "R\$ 170,00 (230 - 60)", correct: false }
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

  // Áudio procedural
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

  // Estado do jogador
  const STORAGE_KEY = "vida_na_terra_students_v2";
  const playerState = {
    name: "Novo Habitante",
    educationLevel: "Ensino Básico Concluído",
    money: GAME_CONFIG.initialMoney,
    life: GAME_CONFIG.initialLife,
    econPoints: GAME_CONFIG.initialEconPoints,
    hasRentPaid: false,
    ownedLotId: null,
    inventory: {
      tijolo: 4,
      telha: 2,
      porta: 1,
      janela: 1,
      cerca: 4,
      grama: 4,
      tinta: 1
    },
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

  function notify(text) {
    const msg = document.getElementById("message");
    if (!msg) return;
    msg.textContent = text;
    msg.classList.add("show");
    clearTimeout(msg._timer);
    msg._timer = setTimeout(() => msg.classList.remove("show"), 3600);
  }

  // Relógio visual do Ciclo Dia/Noite no topo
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

  // Inicialização Babylon.js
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

  // Cena e Iluminação (Ciclo Dia e Noite)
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

  // Terreno, Praça e Ruas
  const ground = BABYLON.MeshBuilder.CreateGround("ground", { width: 140, height: 140 }, scene);
  ground.material = makeMat("grassMat", "#5aa14d");
  ground.receiveShadows = true;

  const plaza = BABYLON.MeshBuilder.CreateCylinder("plaza", { diameter: 21, height: 0.08, tessellation: 36 }, scene);
  plaza.position.y = 0.04;
  plaza.material = makeMat("plazaMat", "#e5dec9");
  plaza.receiveShadows = true;

  const fountain = BABYLON.MeshBuilder.CreateCylinder("fountain", { diameter: 4.4, height: 0.65 }, scene);
  fountain.position.y = 0.32;
  fountain.material = makeMat("stoneMat", "#94a3b8");

  const water = BABYLON.MeshBuilder.CreateCylinder("water", { diameter: 3.8, height: 0.7 }, scene);
  water.position.y = 0.35;
  water.material = makeMat("waterMat", "#38bdf8", "#ffffff");

  const roadMat = makeMat("roadMat", "#334155");
  const roadNS = BABYLON.MeshBuilder.CreateBox("roadNS", { width: 7.5, height: 0.06, depth: 115 }, scene);
  roadNS.position.y = 0.03; roadNS.material = roadMat; roadNS.receiveShadows = true;

  const roadEW = BABYLON.MeshBuilder.CreateBox("roadEW", { width: 115, height: 0.06, depth: 7.5 }, scene);
  roadEW.position.y = 0.035; roadEW.material = roadMat; roadEW.receiveShadows = true;

  // Bancos de Madeira e Postes de Luz da Praça Central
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
    seat.parent = benchGroup; seat.position.y = 0.48; seat.material = benchMat; shadowGen.addShadowCaster(seat);

    const backrest = BABYLON.MeshBuilder.CreateBox(`back-${i}`, { width: 2.2, height: 0.52, depth: 0.12 }, scene);
    backrest.parent = benchGroup; backrest.position.set(0, 0.78, -0.3); backrest.material = benchMat; shadowGen.addShadowCaster(backrest);

    [-0.85, 0.85].forEach((lx, li) => {
      const leg = BABYLON.MeshBuilder.CreateBox(`bleg-${i}-${li}`, { width: 0.15, height: 0.48, depth: 0.65 }, scene);
      leg.parent = benchGroup; leg.position.set(lx, 0.24, 0); leg.material = lampPostMat;
    });

    const pole = BABYLON.MeshBuilder.CreateCylinder(`pole-${i}`, { height: 4.2, diameter: 0.16 }, scene);
    pole.position.set(bInfo.x * 1.42, 2.1, bInfo.z * 1.42); pole.material = lampPostMat;

    const bulb = BABYLON.MeshBuilder.CreateSphere(`bulb-${i}`, { diameter: 0.45 }, scene);
    bulb.position.set(bInfo.x * 1.42, 4.25, bInfo.z * 1.42); bulb.material = lampBulbMat;
  });

  // Prédios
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
      shadowGen.addShadowCaster(roof);

      const facingCenter = b.z > 0 ? -1 : 1;
      const frontZ = b.z + facingCenter * (b.depth / 2 + 0.07);

      const door = BABYLON.MeshBuilder.CreateBox(`${b.id}-door`, { width: 1.7, height: 2.4, depth: 0.14 }, scene);
      door.position.set(
