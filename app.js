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
      description: "Espaço voluntário de espiritualidade, reflexão e solidariedade comunitária."
    },
    {
      id: "esporte",
      name: "ARENA ESPORTE & LAZER",
      tag: "ESPORTE & BEM-ESTAR",
      x: 33, z: 2, width: 12, depth: 12, height: 0.35,
      color: "#16a34a", roofColor: "#15803d",
      description: "Pratique esportes coletivos para recuperar disposição física e aumentar sua VIDA."
    },
    {
      id: "fazenda",
      name: "FAZENDA & AGRICULTURA",
      tag: "AGRICULTURA & MANEJO",
      x: 0, z: -34, width: 12, depth: 8, height: 5.2,
      color: "#b91c1c", roofColor: "#fefce8",
      description: "Trabalhe limpando e capinando os canteiros ou colhendo alimentos orgânicos."
    }
  ];

  // 6 Terrenos lado a lado no Vila Nova (grade 8x8 blocos de 1m cada)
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
      question: "Se o aluno recebe salário = 210 e compra 2 tijolos (2 x 60 = 120), quanto sobra do salário do dia?",
      options: [
        { text: "R$ 90,00 (210 - 120)", correct: true },
        { text: "R$ 330,00 (210 + 120)", correct: false },
        { text: "R$ 150,00 (210 - 60)", correct: false }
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
    workTick() { playTone(320, 0.06, "square", 0); },
    alert() { playTone(220, 0.18, "sawtooth", 0); }
  };

  // Estado do jogador + Inventário de Construção + Blocos colocados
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
    placedBlocks: [], // { gx, gy, gz, type, color }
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

  // Cena e Iluminação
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

  // Detalhes na Praça Central (Bancos e Postes de Luz)
  const benchMat = makeMat("benchMat", "#78350f");
  const lampPostMat = makeMat("lampPostMat", "#1e293b");
  const lampBulbMat = new BABYLON.StandardMaterial("lampBulbMat", scene);
  lampBulbMat.diffuseColor = new BABYLON.Color3(1, 0.95, 0.7);
  lampBulbMat.emissiveColor = new BABYLON.Color3(0.9, 0.8, 0.4);

  [[-6, -6], [6, -6], [-6, 6], [6, 6]].forEach(([bx, bz], i) => {
    const bench = BABYLON.MeshBuilder.CreateBox(`bench-${i}`, { width: 2.2, height: 0.45, depth: 0.7 }, scene);
    bench.position.set(bx, 0.25, bz);
    bench.rotation.y = Math.atan2(bx, bz);
    bench.material = benchMat;

    const pole = BABYLON.MeshBuilder.CreateCylinder(`pole-${i}`, { height: 4.2, diameter: 0.16 }, scene);
    pole.position.set(bx * 1.45, 2.1, bz * 1.45);
    pole.material = lampPostMat;

    const bulb = BABYLON.MeshBuilder.CreateSphere(`bulb-${i}`, { diameter: 0.45 }, scene);
    bulb.position.set(bx * 1.45, 4.25, bz * 1.45);
    bulb.material = lampBulbMat;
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

  // Pilhas de Tijolos e Telhas decorativas na frente do Depósito de Construção
  const brickPile = BABYLON.MeshBuilder.CreateBox("brickPile", { width: 1.6, height: 0.9, depth: 1.2 }, scene);
  brickPile.position.set(30.5, 0.45, -12.5);
  brickPile.material = makeMat("brickPileMat", "#c2410c");
  shadowGen.addShadowCaster(brickPile);

  const tilePile = BABYLON.MeshBuilder.CreateBox("tilePile", { width: 1.6, height: 0.7, depth: 1.2 }, scene);
  tilePile.position.set(35.5, 0.35, -12.5);
  tilePile.material = makeMat("tilePileMat", "#7f1d1d");
  shadowGen.addShadowCaster(tilePile);

  // Bancada e Esteira Industrial da Fábrica
  const conveyor = BABYLON.MeshBuilder.CreateBox("conveyorBelt", { width: 6.5, height: 0.9, depth: 1.4 }, scene);
  conveyor.position.set(-33, 0.45, -13.2);
  conveyor.material = makeMat("convMat", "#1e293b");
  conveyor.receiveShadows = true;
  shadowGen.addShadowCaster(conveyor);

  const productBox = BABYLON.MeshBuilder.CreateBox("factoryProduct", { width: 0.75, height: 0.55, depth: 0.75 }, scene);
  productBox.position.set(-34.8, 1.18, -13.2);
  productBox.material = makeMat("prodMat", "#38bdf8");
  shadowGen.addShadowCaster(productBox);

  // Canteiros de Agricultura + Mato na Fazenda
  const soilMat = makeMat("soilMat", "#5c3a21");
  const cropMat = makeMat("cropMat", "#22c55e");
  const weedMat = makeMat("weedMat", "#a3e635");
  const weedsMeshes = [];

  [-9, -3, 3, 9].forEach((cx, idx) => {
    const bed = BABYLON.MeshBuilder.CreateBox(`canteiro-${idx}`, { width: 4.5, height: 0.18, depth: 6.5 }, scene);
    bed.position.set(cx, 0.09, -43);
    bed.material = soilMat;
    bed.receiveShadows = true;

    for (let row = -2; row <= 2; row += 1.3) {
      const plant = BABYLON.MeshBuilder.CreateSphere(`planta-${idx}-${row}`, { diameter: 0.65, segments: 6 }, scene);
      plant.position.set(cx, 0.35, -43 + row);
      plant.material = cropMat;
      shadowGen.addShadowCaster(plant);

      const weed = BABYLON.MeshBuilder.CreateBox(`mato-${idx}-${row}`, { width: 0.35, height: 0.45, depth: 0.35 }, scene);
      weed.position.set(cx + 1.1, 0.28, -43 + row);
      weed.rotation.y = row;
      weed.material = weedMat;
      weedsMeshes.push(weed);
    }
  });

  // Loteamento Vila Nova (6 terrenos lado a lado)
  const lotMat = makeMat("lotMat", "#65a30d");
  const lotOwnedMat = makeMat("lotOwnedMat", "#a3e635");
  const lotMeshes = {};

  LOTS.forEach((lot) => {
    const mesh = BABYLON.MeshBuilder.CreateBox(lot.id, { width: lot.width, height: 0.08, depth: lot.depth }, scene);
    mesh.position.set(lot.x, 0.04, lot.z);
    mesh.material = lotMat;
    mesh.receiveShadows = true;
    lotMeshes[lot.id] = mesh;

    const post = BABYLON.MeshBuilder.CreateCylinder(`${lot.id}-post`, { height: 1.4, diameter: 0.12 }, scene);
    post.position.set(lot.x - 3.6, 0.7, lot.z - 3.8);
    post.material = makeMat(`${lot.id}-postMat`, "#475569");

    const board = BABYLON.MeshBuilder.CreateBox(`${lot.id}-board`, { width: 1.9, height: 0.55, depth: 0.08 }, scene);
    board.position.set(lot.x - 3.6, 1.35, lot.z - 3.8);
    const bMat = new BABYLON.StandardMaterial(`${lot.id}-bMat`, scene);
    bMat.diffuseTexture = createSignTexture(`LOTE #${lot.index + 1}`);
    board.material = bMat;
  });

  // =========================================================================
  // SISTEMA DE CONSTRUÇÃO MODULAR ESTILO MINECRAFT (BLOCO A BLOCO + PINTURA)
  // =========================================================================
  const placedMeshesMap = new Map(); // chave "gx,gy,gz" -> { mesh, data }
  let buildModeActive = false;
  const BUILD_KEYS = ["tijolo", "telha", "porta", "janela", "cerca", "grama", "tinta"];
  let selectedToolIndex = 0;

  // Cursor holográfico (bloco fantasma que mostra onde o bloco será encaixado)
  const ghostBox = BABYLON.MeshBuilder.CreateBox("buildGhost", { width: 1.0, height: 1.0, depth: 1.0 }, scene);
  const ghostMat = new BABYLON.StandardMaterial("ghostMat", scene);
  ghostMat.diffuseColor = new BABYLON.Color3(0.2, 0.9, 1.0);
  ghostMat.alpha = 0.48;
  ghostBox.material = ghostMat;
  ghostBox.isVisible = false;

  // Barra visual inferior do Modo Construção (hotbar estilo Minecraft)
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
    if (!buildModeActive) {
      hotbar.style.display = "none";
      return;
    }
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

    hotbar.innerHTML = `
      ${itemsHtml}
      <div style="width:100%; text-align:center; font-size:11px; color:#cbd5e1; margin-top:2px;">
        <strong>[ESPAÇO]</strong> Colocar/Pintar • <strong>[X]</strong> Remover Bloco • <strong>[C]</strong> Trocar Cor da Tinta • <strong>[B]</strong> Sair da Obra
      </div>
    `;

    hotbar.querySelectorAll("[data-idx]").forEach((el) => {
      el.onclick = () => {
        selectedToolIndex = Number(el.getAttribute("data-idx"));
        renderHotbar();
      };
    });
  }

  function createBlockMesh(blockData) {
    const cat = MATERIALS_CATALOG[blockData.type] || MATERIALS_CATALOG.tijolo;
    const key = `${blockData.gx},${blockData.gy},${blockData.gz}`;
    if (placedMeshesMap.has(key)) {
      placedMeshesMap.get(key).mesh.dispose();
      placedMeshesMap.delete(key);
    }

    const mesh = BABYLON.MeshBuilder.CreateBox(`blk-${key}`, {
      width: cat.width,
      height: cat.height,
      depth: cat.depth
    }, scene);

    mesh.position.set(blockData.gx, blockData.gy + cat.height / 2, blockData.gz);
    const mat = new BABYLON.StandardMaterial(`blkMat-${key}`, scene);
    mat.diffuseColor = BABYLON.Color3.FromHexString(blockData.color || cat.color);
    if (blockData.type === "janela") {
      mat.alpha = 0.72;
      mat.emissiveColor = new BABYLON.Color3(0.15, 0.35, 0.45);
    }
    mesh.material = mat;
    mesh.receiveShadows = true;
    shadowGen.addShadowCaster(mesh);

    placedMeshesMap.set(key, { mesh, data: blockData });
  }

  function rebuildAllSavedBlocks() {
    placedMeshesMap.forEach((v) => v.mesh.dispose());
    placedMeshesMap.clear();
    (playerState.placedBlocks || []).forEach((blk) => createBlockMesh(blk));
  }

  function getOwnedLot() {
    return LOTS.find((l) => l.id === playerState.ownedLotId) || null;
  }

  function isInsideLot(x, z, lot) {
    if (!lot) return false;
    return Math.abs(x - lot.x) <= 3.6 && Math.abs(z - lot.z) <= 3.6;
  }

  // Calcula a célula 3D (gx, gy, gz) à frente do avatar dentro do terreno
  function getTargetBuildCell() {
    const lot = getOwnedLot();
    if (!lot) return null;
    const forwardX = Math.sin(player.rotation.y);
    const forwardZ = Math.cos(player.rotation.y);
    const rawX = player.position.x + forwardX * 1.45;
    const rawZ = player.position.z + forwardZ * 1.45;

    const gx = Math.round(rawX);
    const gz = Math.round(rawZ);
    if (!isInsideLot(gx, gz, lot)) return null;

    // Empilha automaticamente no eixo Y se já houver bloco naquela coluna
    let gy = 0;
    while (placedMeshesMap.has(`${gx},${gy},${gz}`) && gy < 4) {
      gy += 1;
    }
    return { gx, gy, gz };
  }

  function placeOrPaintBlock() {
    const lot = getOwnedLot();
    if (!lot) return notify("⚠️ Você precisa comprar um lote no Vila Nova primeiro!");

    const toolKey = BUILD_KEYS[selectedToolIndex];
    const cat = MATERIALS_CATALOG[toolKey];
    const count = playerState.inventory[toolKey] || 0;

    // Caso 1: Pincel de Tinta (pinta um bloco já colocado à frente)
    if (toolKey === "tinta") {
      if (count <= 0) {
        sfx.alert();
        return notify("⚠️ Você não tem tinta! Compre no Depósito & Construção.");
      }
      const forwardX = Math.sin(player.rotation.y);
      const forwardZ = Math.cos(player.rotation.y);
      const gx = Math.round(player.position.x + forwardX * 1.45);
      const gz = Math.round(player.position.z + forwardZ * 1.45);

      // Procura o bloco do topo nessa coluna para pintar
      let targetEntry = null;
      for (let y = 4; y >= 0; y--) {
        if (placedMeshesMap.has(`${gx},${y},${gz}`)) {
          targetEntry = placedMeshesMap.get(`${gx},${y},${gz}`);
          break;
        }
      }
      if (!targetEntry) {
        return notify("🎨 Mire em uma parede ou cerca já colocada para pintar!");
      }

      targetEntry.data.color = playerState.selectedPaintColor;
      targetEntry.mesh.material.diffuseColor = BABYLON.Color3.FromHexString(playerState.selectedPaintColor);
      playerState.inventory.tinta = Math.max(0, count - 1);
      sfx.paint();
      renderHotbar();
      saveLocal();
      return notify("🎨 Bloco pintado com sucesso!");
    }

    // Caso 2: Colocar bloco (Tijolo, Telha, Porta, Janela, Cerca, Grama)
    if (count <= 0) {
      sfx.alert();
      return notify(`⚠️ Sem ${cat.name} no inventário! Compre no Depósito & Construção.`);
    }

    const cell = getTargetBuildCell();
    if (!cell) {
      return notify("📐 Aproxime-se de dentro do seu lote no Vila Nova para encaixar o bloco.");
    }

    if (cell.gy > 0 && !cat.stackable) {
      return notify(`⚠️ ${cat.name} deve ser colocado diretamente no chão (nível térreo).`);
    }

    const blockData = {
      gx: cell.gx,
      gy: cell.gy,
      gz: cell.gz,
      type: toolKey,
      color: cat.color
    };

    playerState.placedBlocks.push(blockData);
    playerState.inventory[toolKey] = count - 1;
    createBlockMesh(blockData);

    // Animação rápida do braço colocando o bloco
    rightArm.rotation.x = -1.2;
    setTimeout(() => { rightArm.rotation.x = 0; }, 180);

    modifyStats({ life: cat.lifeBonus || 1, econPoints: 4 });
    sfx.build();
    renderHotbar();
  }

  function removeLastBlockAtCursor() {
    const forwardX = Math.sin(player.rotation.y);
    const forwardZ = Math.cos(player.rotation.y);
    const gx = Math.round(player.position.x + forwardX * 1.45);
    const gz = Math.round(player.position.z + forwardZ * 1.45);

    for (let y = 4; y >= 0; y--) {
      const key = `${gx},${y},${gz}`;
      if (placedMeshesMap.has(key)) {
        const entry = placedMeshesMap.get(key);
        entry.mesh.dispose();
        placedMeshesMap.delete(key);

        playerState.placedBlocks = playerState.placedBlocks.filter(
          (b) => !(b.gx === gx && b.gy === y && b.gz === gz)
        );
        // Devolve o bloco ao inventário do aluno
        playerState.inventory[entry.data.type] = (playerState.inventory[entry.data.type] || 0) + 1;
        sfx.build();
        renderHotbar();
        saveLocal();
        return notify(`♻️ ${MATERIALS_CATALOG[entry.data.type].name} recolhido para o inventário.`);
      }
    }
    notify("Nenhum bloco na mira para remover.");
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

  // Avatar Humanoide Articulado + Ferramentas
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
  torso.parent = avatarGroup; torso.position.y = 1.12; torso.material = shirt; shadowGen.addShadowCaster(torso);

  const head = BABYLON.MeshBuilder.CreateSphere("head", { diameter: 0.44, segments: 14 }, scene);
  head.parent = avatarGroup; head.position.y = 1.72; head.material = skin; shadowGen.addShadowCaster(head);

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
    arm.parent = p; arm.position.y = -0.36; arm.material = skin; shadowGen.addShadowCaster(arm);
  });

  // Enxada (Fazenda)
  const hoeTool = new BABYLON.TransformNode("hoeTool", scene);
  hoeTool.parent = rightArm; hoeTool.position.set(0, -0.52, 0.2); hoeTool.setEnabled(false);
  const hoeHandle = BABYLON.MeshBuilder.CreateCylinder("hoeHandle", { height: 1.35, diameter: 0.06 }, scene);
  hoeHandle.parent = hoeTool; hoeHandle.rotation.x = Math.PI / 2.4; hoeHandle.material = makeMat("woodTool", "#78350f");
  const hoeBlade = BABYLON.MeshBuilder.CreateBox("hoeBlade", { width: 0.34, height: 0.2, depth: 0.05 }, scene);
  hoeBlade.parent = hoeTool; hoeBlade.position.set(0, -0.15, 0.62); hoeBlade.material = makeMat("metalTool", "#94a3b8");

  // Chave (Fábrica)
  const wrenchTool = BABYLON.MeshBuilder.CreateBox("wrenchTool", { width: 0.08, height: 0.08, depth: 0.42 }, scene);
  wrenchTool.parent = rightArm; wrenchTool.position.set(0, -0.52, 0.18);
  wrenchTool.material = makeMat("wrenchMat", "#f59e0b"); wrenchTool.setEnabled(false);

  const leftLeg = new BABYLON.TransformNode("leftLeg", scene);
  leftLeg.parent = avatarGroup; leftLeg.position.set(-0.15, 0.78, 0);
  const rightLeg = new BABYLON.TransformNode("rightLeg", scene);
  rightLeg.parent = avatarGroup; rightLeg.position.set(0.15, 0.78, 0);

  [leftLeg, rightLeg].forEach((p, i) => {
    const leg = BABYLON.MeshBuilder.CreateBox(`leg-${i}`, { width: 0.2, height: 0.66, depth: 0.22 }, scene);
    leg.parent = p; leg.position.y = -0.33; leg.material = pants; shadowGen.addShadowCaster(leg);
    const shoe = BABYLON.MeshBuilder.CreateBox(`shoe-${i}`, { width: 0.21, height: 0.12, depth: 0.3 }, scene);
    shoe.parent = p; shoe.position.set(0, -0.71, 0.04); shoe.material = shoes; shadowGen.addShadowCaster(shoe);
  });

  // Câmera
  const camera = new BABYLON.ArcRotateCamera("cam", -Math.PI / 2, 1.18, 7.5, player.position.clone(), scene);
  camera.attachControl(canvas, true);
  camera.lowerRadiusLimit = 3.5;
  camera.upperRadiusLimit = 18;
  camera.lowerBetaLimit = 0.35;
  camera.upperBetaLimit = 1.42;
  camera.panningSensibility = 0;
  camera.inputs.removeByType("ArcRotateCameraKeyboardMoveInput");
  scene.activeCamera = camera;

  // Trabalho Animado na Fábrica e na Fazenda
  let activeJob = null;

  function startAnimatedJob({ type, targetPos, faceAngle, duration = 4.0, onComplete }) {
    if (playerState.life < 15) {
      sfx.alert();
      return notify("⚠️ Sua VIDA está baixa! Alimente-se ou descanse antes de trabalhar.");
    }
    document.getElementById("action-modal").classList.add("hidden");
    player.position.set(targetPos.x, 1.0, targetPos.z);
    player.rotation.y = faceAngle;
    hoeTool.setEnabled(type === "farm");
    wrenchTool.setEnabled(type === "factory");
    if (type === "factory") productBox.position.x = -34.8;

    activeJob = { type, elapsed: 0, duration, tickTimer: 0, onComplete };
    notify(type === "factory"
      ? "🔧 Montando equipamento na esteira da Fábrica..."
      : "🌾 Capinando e limpando os canteiros da Fazenda...");
  }

  // Modais e Interações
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

    // Terrenos do Vila Nova
    if (target.isLot) {
      const isThisLotOwned = playerState.ownedLotId === target.id;
      const ownsAnotherLot = playerState.ownedLotId && !isThisLotOwned;

      if (ownsAnotherLot) {
        body.innerHTML = `<div class="quiz-box"><small>Você já é proprietário do ${playerState.ownedLotId.toUpperCase()}. Os lotes vizinhos ficam livres para seus colegas construírem ao lado!</small></div>`;
      } else if (!isThisLotOwned) {
        addActionBtn(body, `Comprar Escritura do ${target.name}`, "Terreno 8x8m pronto para construção modular", "-R$ 800 | +40 pts", () => {
          if (playerState.money < 800) {
            sfx.alert();
            return notify("⚠️ Você precisa de R$ 800,00 para comprar o terreno.");
          }
          playerState.ownedLotId = target.id;
          lotMeshes[target.id].material = lotOwnedMat;
          modifyStats({ money: -800, econPoints: 40, life: 5 });
          sfx.coin();
          buildModeActive = true;
          renderHotbar();
          notify(`📜 Terreno adquirido! Modo Construção ativado: use [1-7] e [ESPAÇO] para colocar blocos!`);
          modal.classList.add("hidden");
        });
      } else {
        addActionBtn(
          body,
          buildModeActive ? "Desativar Modo Construção" : "Ativar Modo Construção (Bloco por Bloco)",
          "Coloque tijolos, telhas, porta, janelas, cerca, grama e pinte sua casa",
          "Tecla [B]",
          () => {
            buildModeActive = !buildModeActive;
            renderHotbar();
            modal.classList.add("hidden");
            if (buildModeActive) notify("🧱 Modo Construção ATIVO! Use [1-7] e [ESPAÇO] para construir.");
          }
        );
      }
      modal.classList.remove("hidden");
      return;
    }

    // Depósito & Loja de Materiais de Construção
    if (target.id === "deposito") {
      Object.values(MATERIALS_CATALOG).forEach((item) => {
        const owned = playerState.inventory[item.id] || 0;
        addActionBtn(
          body,
          `Comprar ${item.name} (Você tem: ${owned})`,
          item.isPaint ? "Permite pintar paredes e cercas já colocadas" : "Adiciona ao seu inventário de obra",
          `-R$ ${item.price}`,
          () => {
            if (playerState.money < item.price) {
              sfx.alert();
              return notify("⚠️ Saldo insuficiente! Trabalhe na Fábrica ou Fazenda.");
            }
            modifyStats({ money: -item.price });
            playerState.inventory[item.id] = owned + 1;
            sfx.coin();
            renderHotbar();
            openInteractionModal(target); // Atualiza contagem na loja
            notify(`🧱 +1 ${item.name} adicionado ao inventário!`);
          }
        );
      });
      modal.classList.remove("hidden");
      return;
    }

    if (target.id === "fabrica") {
      addActionBtn(body, "Trabalhar na Linha de Montagem (Animado)", "O avatar vai para a esteira montar um módulo eletrônico", "+R$ 210 | +35 pts | -12 VIDA", () => {
        startAnimatedJob({
          type: "factory",
          targetPos: { x: -33, z: -12.1 },
          faceAngle: Math.PI,
          duration: 4.0,
          onComplete: () => {
            modifyStats({ money: 210, econPoints: 35, life: -12 });
            sfx.coin();
            notify("🏭 Equipamento montado na esteira! +R$ 210,00 e +35 pts.");
          }
        });
      });
    } else if (target.id === "fazenda") {
      addActionBtn(body, "Limpar e Capinar os Canteiros (Animado)", "O avatar pega a enxada e limpa o mato da plantação", "+R$ 180 | +30 pts | -10 VIDA", () => {
        startAnimatedJob({
          type: "farm",
          targetPos: { x: -1.8, z: -42.5 },
          faceAngle: Math.PI / 2,
          duration: 4.0,
          onComplete: () => {
            weedsMeshes.forEach((w) => { w.isVisible = false; });
            setTimeout(() => weedsMeshes.forEach((w) => { w.isVisible = true; }), 15000);
            modifyStats({ money: 180, econPoints: 30, life: -10 });
            sfx.coin();
            notify("🌾 Canteiros limpos e capinados! +R$ 180,00 e +30 pts.");
          }
        });
      });
      addActionBtn(body, "Colher Hortaliças Frescas", "Alimento natural direto da horta comunitária", "Gratuito | +16 VIDA", () => {
        modifyStats({ life: 16 });
        sfx.heal();
        notify("🥬 Hortaliças frescas colhidas! +16 VIDA.");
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
                  playerState.portfolio.push({ id: ch.id, cert: ch.cert, date: new Date().toISOString() });
                  modifyStats({ econPoints: ch.rewardPoints, life: 5 });
                }
                sfx.success();
                notify(`🎓 Certificado conquistado: ${ch.cert}`);
                modal.classList.add("hidden");
              } else {
                sfx.alert();
                notify("💡 Resposta incorreta. Tente novamente!");
              }
            };
            opts.appendChild(ob);
          });
        });
      });
    } else if (target.id === "mercado") {
      addActionBtn(body, "Comprar Alimentação Saudável", "Repõe nutrientes e melhora sua saúde", "-R$ 90 | +15 VIDA", () => {
        if (playerState.money < 90) { sfx.alert(); return notify("⚠️ Saldo insuficiente."); }
        modifyStats({ money: -90, life: 15 });
        sfx.heal(); notify("🥗 Alimentação garantida! +15 VIDA.");
      });
    } else if (target.id === "prefeitura") {
      addActionBtn(body, "Pagar Aluguel Mensal", "Mantém moradia regularizada", "-R$ 400 | +20 pts | +8 VIDA", () => {
        if (playerState.placedBlocks.length >= 6) return notify("🏡 Você já está construindo sua casa própria no Vila Nova!");
        if (playerState.hasRentPaid) return notify("✅ Aluguel já está pago!");
        if (playerState.money < 400) { sfx.alert(); return notify("⚠️ Saldo insuficiente (R$ 400)."); }
        playerState.hasRentPaid = true;
        modifyStats({ money: -400, econPoints: 20, life: 8 });
        sfx.coin(); notify("🏠 Aluguel pago com sucesso!");
      });
    } else if (target.id === "hospital") {
      addActionBtn(body, "Check-up Preventivo (SUS)", "Atendimento público gratuito", "Gratuito | +12 VIDA", () => {
        modifyStats({ life: 12 }); sfx.heal(); notify("🩺 Check-up realizado! +12 VIDA.");
      });
    } else if (target.id === "igreja") {
      addActionBtn(body, "Encontro Comunitário e Reflexão", "Atividade voluntária de convivência", "Voluntário | +14 VIDA", () => {
        modifyStats({ life: 14 }); sfx.heal(); notify("🕊️ Momento de convivência e paz! +14 VIDA.");
      });
    } else if (target.id === "esporte") {
      addActionBtn(body, "Praticar Esporte Coletivo na Arena", "Recupera disposição física e mental", "Gratuito | +18 VIDA", () => {
        modifyStats({ life: 18 }); sfx.heal(); notify("⚽ Ótima partida! +18 VIDA.");
      });
    }

    modal.classList.remove("hidden");
  }

  // Controles e Loop
  const keys = Object.create(null);
  let started = false;
  let nearbyTarget = null;
  let walkCycle = 0;
  let paintIndex = 0;

  window.addEventListener("keydown", (e) => {
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;
    const k = e.key.toLowerCase();
    keys[k] = true;

    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();

    if (!started || activeJob) return;

    if (k === "e" && nearbyTarget) {
      openInteractionModal(nearbyTarget);
    }

    // Alternar Modo Construção com [B]
    if (k === "b") {
      if (!playerState.ownedLotId) {
        return notify("⚠️ Compre um lote no Vila Nova (ao sul) antes de ativar o Modo Construção!");
      }
      buildModeActive = !buildModeActive;
      renderHotbar();
      notify(buildModeActive ? "🧱 Modo Construção ATIVADO!" : "Modo Construção desativado.");
    }

    // Teclas rápidas 1 a 7 para escolher material
    if (buildModeActive && ["1", "2", "3", "4", "5", "6", "7"].includes(k)) {
      selectedToolIndex = Number(k) - 1;
      renderHotbar();
    }

    // Trocar cor da tinta com [C]
    if (buildModeActive && k === "c") {
      paintIndex = (paintIndex + 1) % PAINT_COLORS.length;
      playerState.selectedPaintColor = PAINT_COLORS[paintIndex].hex;
      selectedToolIndex = 6; // Seleciona o pincel
      renderHotbar();
      notify(`🎨 Cor da tinta selecionada: ${PAINT_COLORS[paintIndex].name}`);
    }

    // Colocar bloco / pintar com [ESPAÇO]
    if (buildModeActive && k === " ") {
      placeOrPaintBlock();
    }

    // Remover bloco com [X]
    if (buildModeActive && k === "x") {
      removeLastBlockAtCursor();
    }

    if (k === "escape") {
      document.getElementById("action-modal").classList.add("hidden");
    }
  });

  window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
  window.addEventListener("blur", () => { Object.keys(keys).forEach((k) => { keys[k] = false; }); });

  document.getElementById("modal-close").onclick = () => document.getElementById("action-modal").classList.add("hidden");

  document.getElementById("startButton").onclick = () => {
    const inp = document.getElementById("player-name-input");
    const name = (inp ? inp.value.trim() : "") || "Visitante";
    if (inp) inp.blur();
    const id = name.toLowerCase().replace(/[^a-z0-9]/g, "_");
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}")[id];
    if (saved) {
      Object.assign(playerState, saved);
      if (playerState.ownedLotId && lotMeshes[playerState.ownedLotId]) {
        lotMeshes[playerState.ownedLotId].material = lotOwnedMat;
      }
      rebuildAllSavedBlocks();
    } else {
      playerState.name = name;
    }

    started = true;
    document.getElementById("welcome").classList.add("hidden");
    updateHUD();
    canvas.focus();
    notify(`Bem-vindo(a), ${playerState.name}! Compre um lote no sul e aperte [B] para construir bloco por bloco.`);
  };

  updateHUD();
  const ALL_INTERACTABLES = [...BUILDINGS, ...LOTS];

  engine.runRenderLoop(() => {
    const delta = Math.min(engine.getDeltaTime() / 1000, 0.05);
    const modal = document.getElementById("action-modal");
    const isModalOpen = modal ? !modal.classList.contains("hidden") : false;

    if (started && activeJob) {
      activeJob.elapsed += delta;
      activeJob.tickTimer += delta;
      walkCycle += delta * 12;

      leftLeg.rotation.x = 0;
      rightLeg.rotation.x = 0;

      if (activeJob.type === "factory") {
        rightArm.rotation.x = -1.1 + Math.sin(walkCycle * 1.4) * 0.45;
        leftArm.rotation.x = -0.9 + Math.cos(walkCycle * 1.4) * 0.35;
        avatarGroup.position.y = -0.95 + Math.abs(Math.sin(walkCycle)) * 0.03;
        productBox.position.x = -34.8 + (activeJob.elapsed / activeJob.duration) * 3.6;
      } else if (activeJob.type === "farm") {
        const swingHoe = Math.sin(walkCycle * 0.9);
        rightArm.rotation.x = -0.9 + swingHoe * 0.85;
        leftArm.rotation.x = -0.8 + swingHoe * 0.75;
        avatarGroup.position.y = -0.95 - Math.max(0, swingHoe) * 0.08;
      }

      if (activeJob.tickTimer >= 0.65) {
        activeJob.tickTimer = 0;
        sfx.workTick();
      }

      camera.target = BABYLON.Vector3.Lerp(camera.target, player.position.add(new BABYLON.Vector3(0, 0.9, 0)), 0.18);

      if (activeJob.elapsed >= activeJob.duration) {
        const finished = activeJob;
        activeJob = null;
        hoeTool.setEnabled(false);
        wrenchTool.setEnabled(false);
        avatarGroup.position.y = -0.95;
        finished.onComplete();
      }
    } else if (started && !isModalOpen) {
      const forward = camera.getForwardRay().direction;
      forward.y = 0;
      forward.normalize();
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
        leftLeg.rotation.x = swing;
        rightLeg.rotation.x = -swing;
        leftArm.rotation.x = -swing * 0.8;
        rightArm.rotation.x = swing * 0.8;
        avatarGroup.position.y = -0.95 + Math.abs(Math.cos(walkCycle)) * 0.06;
      } else {
        walkCycle += delta * 2.2;
        leftLeg.rotation.x *= 0.82;
        rightLeg.rotation.x *= 0.82;
        leftArm.rotation.x = Math.sin(walkCycle) * 0.04;
        rightArm.rotation.x = -Math.sin(walkCycle) * 0.04;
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

      // Atualiza o bloco holográfico (ghostBox) quando o Modo Construção está ativo
      if (buildModeActive) {
        const cell = getTargetBuildCell();
        const toolKey = BUILD_KEYS[selectedToolIndex];
        const cat = MATERIALS_CATALOG[toolKey];
        if (cell) {
          ghostBox.isVisible = true;
          ghostBox.scaling.set(cat.width, cat.height || 1.0, cat.depth);
          ghostBox.position.set(cell.gx, cell.gy + (cat.height || 1.0) / 2, cell.gz);
          ghostMat.diffuseColor = BABYLON.Color3.FromHexString(
            toolKey === "tinta" ? playerState.selectedPaintColor : cat.color
          );
        } else {
          ghostBox.isVisible = false;
        }
      } else {
        ghostBox.isVisible = false;
      }

      // Verifica proximidade com prédios e lotes
      let found = null;
      for (const item of ALL_INTERACTABLES) {
        const dist = BABYLON.Vector2.Distance(new BABYLON.Vector2(player.position.x, player.position.z), new BABYLON.Vector2(item.x, item.z));
        const radius = item.isLot ? 4.8 : Math.max(item.width, item.depth) * 0.72 + 2.5;
        if (dist <= radius) { found = item; break; }
      }
      nearbyTarget = found;
      const prompt = document.getElementById("interact-prompt");
      if (prompt) {
        if (found) {
          document.getElementById("interact-target").textContent = found.name;
          prompt.classList.remove("hidden");
        } else {
          prompt.classList.add("hidden");
        }
      }
    }

    scene.render();
    const fpsEl = document.getElementById("fps");
    if (fpsEl) fpsEl.textContent = `${Math.round(engine.getFps())} FPS`;
  });

  window.addEventListener("resize", () => engine.resize());
})();
