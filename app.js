(() => {
  "use strict";

  const GAME_CONFIG = {
    initialMoney: 1000,
    initialLife: 80,
    initialEconPoints: 10,
    worldLimit: 58
  };

  const BUILDINGS = [
    {
      id: "escola",
      name: "ESCOLA MUNICIPAL",
      tag: "EDUCAÇÃO & COMPUTAÇÃO",
      x: -16, z: -15, width: 11, depth: 8, height: 5.5,
      color: "#e6b84c", roofColor: "#2b3a42",
      description: "Estude Computação (Recuperação, Reforço e Aprofundamento) para conquistar certificações."
    },
    {
      id: "mercado",
      name: "SUPERMERCADO CENTRAL",
      tag: "COMÉRCIO & TRABALHO",
      x: 16, z: -15, width: 11, depth: 8, height: 4.5,
      color: "#d96b43", roofColor: "#334155",
      description: "Trabalhe para gerar renda ou compre alimentação saudável para manter sua Qualidade de Vida."
    },
    {
      id: "prefeitura",
      name: "PREFEITURA & VILA NOVA",
      tag: "CIDADANIA & MORADIA",
      x: -16, z: 16, width: 11, depth: 8, height: 6,
      color: "#5b8fb9", roofColor: "#1e293b",
      description: "Organize seu aluguel, conheça o loteamento Vila Nova e acompanhe seu Índice de Equilíbrio."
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
      x: -33, z: 0, width: 8, depth: 11, height: 6.5,
      color: "#f8fafc", roofColor: "#7c2d12",
      description: "Espaço voluntário de espiritualidade, reflexão e solidariedade comunitária."
    },
    {
      id: "esporte",
      name: "ARENA ESPORTE & LAZER",
      tag: "ESPORTE & BEM-ESTAR",
      x: 33, z: 0, width: 12, depth: 12, height: 0.35,
      color: "#16a34a", roofColor: "#15803d",
      description: "Pratique esportes coletivos para recuperar disposição física e aumentar sua VIDA."
    }
  ];

  const COMPUTING_CHALLENGES = [
    {
      id: "comp-rec-01",
      level: "RECUPERAÇÃO • Algoritmos no Cotidiano",
      question: "Para que a iluminação pública da praça acenda automaticamente ao anoitecer, qual estrutura lógica usamos?",
      options: [
        { text: "Condicional (SE luminosidade < 30% ENTÃO ligar_postes)", correct: true },
        { text: "Repetição infinita sem ler o sensor de luz", correct: false },
        { text: "Variável fixa desligada durante toda a noite", correct: false }
      ],
      rewardPoints: 45,
      cert: "Lógica Básica em Computação"
    },
    {
      id: "comp-ref-01",
      level: "REFORÇO • Variáveis e Orçamento Familiar",
      question: "Se o aluno recebe salário = 150 e paga alimentação = 90, qual linha de código atualiza corretamente o saldo?",
      options: [
        { text: "saldo = saldo + 150 - 90", correct: true },
        { text: "saldo = 150 + 90", correct: false },
        { text: "saldo = saldo - 150 + 90", correct: false }
      ],
      rewardPoints: 65,
      cert: "Programação Financeira I"
    },
    {
      id: "comp-apr-01",
      level: "APROFUNDAMENTO • Automação & Sociedade",
      question: "Na horta comunitária, a irrigação liga se solo_seco == verdadeiro E reservatorio > 20%. Qual operador lógico une essas duas condições?",
      options: [
        { text: "Operador E (AND)", correct: true },
        { text: "Operador OU (OR)", correct: false },
        { text: "Operador NÃO (NOT)", correct: false }
      ],
      rewardPoints: 95,
      cert: "Automação & IoT Aplicada"
    }
  ];

  // Áudio procedural simples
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
    success() { playTone(523, 0.12, "sine", 0); playTone(659, 0.12, "sine", 0.1); playTone(784, 0.25, "sine", 0.2); },
    heal() { playTone(440, 0.16, "sine", 0); playTone(554, 0.22, "sine", 0.1); },
    alert() { playTone(220, 0.18, "sawtooth", 0); }
  };

  // Estado do jogador
  const STORAGE_KEY = "vida_na_terra_students_v1";
  const playerState = {
    name: "Novo Habitante",
    educationLevel: "Ensino Básico Concluído",
    money: GAME_CONFIG.initialMoney,
    life: GAME_CONFIG.initialLife,
    econPoints: GAME_CONFIG.initialEconPoints,
    hasRentPaid: false,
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
    msg._timer = setTimeout(() => msg.classList.remove("show"), 3200);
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
    ctx.font = "bold 34px Inter, Arial, sans-serif";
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
  fountain.checkCollisions = true;

  const water = BABYLON.MeshBuilder.CreateCylinder("water", { diameter: 3.8, height: 0.7 }, scene);
  water.position.y = 0.35;
  water.material = makeMat("waterMat", "#38bdf8", "#ffffff");

  const roadMat = makeMat("roadMat", "#334155");
  const roadNS = BABYLON.MeshBuilder.CreateBox("roadNS", { width: 7.5, height: 0.06, depth: 115 }, scene);
  roadNS.position.y = 0.03; roadNS.material = roadMat; roadNS.receiveShadows = true;

  const roadEW = BABYLON.MeshBuilder.CreateBox("roadEW", { width: 115, height: 0.06, depth: 7.5 }, scene);
  roadEW.position.y = 0.035; roadEW.material = roadMat; roadEW.receiveShadows = true;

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

  // Loteamento Vila Nova nas laterais
  const lotMat = makeMat("lotMat", "#84cc16");
  [-28, -18, -8, 8, 18, 28].forEach((lx, idx) => {
    const lot = BABYLON.MeshBuilder.CreateBox(`lote-${idx}`, { width: 7.5, height: 0.08, depth: 7.5 }, scene);
    lot.position.set(lx, 0.04, 36);
    lot.material = lotMat;
  });

  // Árvores
  const trunkMat = makeMat("trunkMat", "#6d4c3d");
  const leafMat1 = makeMat("leafMat1", "#2d6a4f");
  const leafMat2 = makeMat("leafMat2", "#40916c");
  [[-9.5, -9.5], [9.5, -9.5], [-9.5, 9.5], [9.5, 9.5], [-25, -24], [-25, 24], [25, -24], [25, 24]].forEach(([tx, tz], idx) => {
    const trunk = BABYLON.MeshBuilder.CreateCylinder(`trunk-${idx}`, { height: 2.3, diameter: 0.55 }, scene);
    trunk.position.set(tx, 1.15, tz);
    trunk.material = trunkMat;
    trunk.checkCollisions = true;
    const crown = BABYLON.MeshBuilder.CreateSphere(`c-${idx}`, { diameter: 3.3, segments: 8 }, scene);
    crown.position.set(tx, 2.9, tz);
    crown.material = idx % 2 === 0 ? leafMat1 : leafMat2;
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

  // Modais e Missões
  function addActionBtn(container, title, sub, badge, fn) {
    const btn = document.createElement("button");
    btn.className = "action-btn";
    btn.innerHTML = `<div><strong>${title}</strong><small>${sub}</small></div><span class="action-badge">${badge}</span>`;
    btn.onclick = fn;
    container.appendChild(btn);
  }

  function openBuildingModal(b) {
    const modal = document.getElementById("action-modal");
    const body = document.getElementById("modal-body");
    document.getElementById("modal-tag").textContent = b.tag;
    document.getElementById("modal-title").textContent = b.name;
    document.getElementById("modal-desc").textContent = b.description;
    body.innerHTML = "";

    if (b.id === "escola") {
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
    } else if (b.id === "mercado") {
      addActionBtn(body, "Trabalhar como Auxiliar de Logística", "Gera renda inicial, mas consome energia", "+R$ 150 | +25 pts | -12 VIDA", () => {
        if (playerState.life < 15) { sfx.alert(); return notify("⚠️ Sua VIDA está baixa! Descanse ou pratique esporte."); }
        modifyStats({ money: 150, econPoints: 25, life: -12 });
        sfx.coin(); notify("💼 Turno concluído! +R$ 150,00.");
      });
      addActionBtn(body, "Comprar Alimentação Saudável", "Repõe nutrientes e melhora sua saúde", "-R$ 90 | +15 VIDA", () => {
        if (playerState.money < 90) { sfx.alert(); return notify("⚠️ Saldo insuficiente."); }
        modifyStats({ money: -90, life: 15 });
        sfx.heal(); notify("🥗 Alimentação garantida! +15 VIDA.");
      });
    } else if (b.id === "prefeitura") {
      addActionBtn(body, "Pagar Aluguel Mensal", "Mantém moradia regularizada", "-R$ 400 | +20 pts | +8 VIDA", () => {
        if (playerState.hasRentPaid) return notify("✅ Aluguel já está pago!");
        if (playerState.money < 400) { sfx.alert(); return notify("⚠️ Saldo insuficiente (R$ 400)."); }
        playerState.hasRentPaid = true;
        modifyStats({ money: -400, econPoints: 20, life: 8 });
        sfx.coin(); notify("🏠 Aluguel pago com sucesso!");
      });
    } else if (b.id === "hospital") {
      addActionBtn(body, "Check-up Preventivo (SUS)", "Atendimento público gratuito", "Gratuito | +12 VIDA", () => {
        modifyStats({ life: 12 }); sfx.heal(); notify("🩺 Check-up realizado! +12 VIDA.");
      });
    } else if (b.id === "igreja") {
      addActionBtn(body, "Encontro Comunitário e Reflexão", "Atividade voluntária de convivência", "Voluntário | +14 VIDA", () => {
        modifyStats({ life: 14 }); sfx.heal(); notify("🕊️ Momento de convivência e paz! +14 VIDA.");
      });
    } else if (b.id === "esporte") {
      addActionBtn(body, "Praticar Esporte Coletivo na Arena", "Recupera disposição física e mental", "Gratuito | +18 VIDA", () => {
        modifyStats({ life: 18 }); sfx.heal(); notify("⚽ Ótima partida! +18 VIDA.");
      });
    }

    modal.classList.remove("hidden");
  }

  // Controles e Loop
  const keys = Object.create(null);
  let started = false;
  let nearbyBuilding = null;
  let walkCycle = 0;

  window.addEventListener("keydown", (e) => {
    if (document.activeElement && document.activeElement.tagName === "INPUT") return;
    const k = e.key.toLowerCase();
    keys[k] = true;
    if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) e.preventDefault();
    if (k === "e" && started && nearbyBuilding) openBuildingModal(nearbyBuilding);
    if (k === "escape") document.getElementById("action-modal").classList.add("hidden");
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
    if (saved) Object.assign(playerState, saved);
    else playerState.name = name;

    started = true;
    document.getElementById("welcome").classList.add("hidden");
    updateHUD();
    canvas.focus();
    notify(`Bem-vindo(a), ${playerState.name}! Use W, A, S, D ou Setas para andar.`);
  };

  updateHUD();

  engine.runRenderLoop(() => {
    const delta = Math.min(engine.getDeltaTime() / 1000, 0.05);
    const modal = document.getElementById("action-modal");
    const isModalOpen = modal ? !modal.classList.contains("hidden") : false;

    if (started && !isModalOpen) {
      const forward = camera.getForwardRay().direction;
      forward.y = 0;
      forward.normalize();
      const right = BABYLON.Vector3.Cross(forward, BABYLON.Axis.Y).normalize();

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

      player.position.x = BABYLON.Scalar.Clamp(player.position.x, -GAME_CONFIG.worldLimit, GAME_CONFIG.worldLimit);
      player.position.z = BABYLON.Scalar.Clamp(player.position.z, -GAME_CONFIG.worldLimit, GAME_CONFIG.worldLimit);
      camera.target = BABYLON.Vector3.Lerp(camera.target, player.position.add(new BABYLON.Vector3(0, 0.9, 0)), 0.18);

      // Verifica proximidade com prédios
      let found = null;
      for (const b of BUILDINGS) {
        const dist = BABYLON.Vector2.Distance(new BABYLON.Vector2(player.position.x, player.position.z), new BABYLON.Vector2(b.x, b.z));
        if (dist <= Math.max(b.width, b.depth) * 0.72 + 2.5) { found = b; break; }
      }
      nearbyBuilding = found;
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
