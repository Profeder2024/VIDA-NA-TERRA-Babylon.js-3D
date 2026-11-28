import { BUILDINGS } from "./config.js";

function makeMaterial(scene, name, hexColor, specularHex = "#111111") {
  const mat = new BABYLON.StandardMaterial(name, scene);
  mat.diffuseColor = BABYLON.Color3.FromHexString(hexColor);
  mat.specularColor = BABYLON.Color3.FromHexString(specularHex);
  return mat;
}

function createSignTexture(scene, text, bgColor = "#fefce8", textColor = "#1e293b") {
  const tex = new BABYLON.DynamicTexture(`tex-${text}`, { width: 512, height: 128 }, scene, false);
  const ctx = tex.getContext();
  ctx.fillStyle = bgColor;
  ctx.fillRect(0, 0, 512, 128);
  ctx.strokeStyle = "#334155";
  ctx.lineWidth = 10;
  ctx.strokeRect(5, 5, 502, 118);

  ctx.font = "bold 34px Inter, Arial, sans-serif";
  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 66);
  tex.update();
  return tex;
}

export function buildWorld(scene) {
  scene.clearColor = new BABYLON.Color4(0.52, 0.78, 0.96, 1);
  scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.004;
  scene.fogColor = new BABYLON.Color3(0.75, 0.88, 0.96);
  scene.collisionsEnabled = true;

  // Céu abóbada com textura procedural de nuvens
  const skyDome = BABYLON.MeshBuilder.CreateSphere("skyDome", { diameter: 260, segments: 24 }, scene);
  const skyMat = new BABYLON.StandardMaterial("skyMat", scene);
  skyMat.backFaceCulling = false;
  skyMat.disableLighting = true;
  if (BABYLON.CloudProceduralTexture) {
    const cloudTex = new BABYLON.CloudProceduralTexture("clouds", 512, scene);
    cloudTex.skyColor = new BABYLON.Color4(0.32, 0.65, 0.92, 1);
    cloudTex.cloudColor = new BABYLON.Color4(0.98, 0.99, 1.0, 1);
    skyMat.emissiveTexture = cloudTex;
  } else {
    skyMat.emissiveColor = new BABYLON.Color3(0.55, 0.80, 0.96);
  }
  skyDome.material = skyMat;

  // Iluminação e Sombras
  const hemi = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene);
  hemi.intensity = 0.8;
  hemi.groundColor = new BABYLON.Color3(0.28, 0.38, 0.25);

  const sun = new BABYLON.DirectionalLight("sun", new BABYLON.Vector3(-0.6, -1, 0.4), scene);
  sun.position = new BABYLON.Vector3(35, 55, -35);
  sun.intensity = 0.85;

  const shadowGen = new BABYLON.ShadowGenerator(1024, sun);
  shadowGen.useBlurExponentialShadowMap = true;

  // Terreno gramado
  const ground = BABYLON.MeshBuilder.CreateGround("ground", { width: 140, height: 140 }, scene);
  ground.material = makeMaterial(scene, "grassMat", "#5aa14d");
  ground.receiveShadows = true;
  ground.checkCollisions = true;

  // Praça Central
  const plaza = BABYLON.MeshBuilder.CreateCylinder("plaza", { diameter: 21, height: 0.08, tessellation: 36 }, scene);
  plaza.position.y = 0.04;
  plaza.material = makeMaterial(scene, "plazaMat", "#e5dec9");
  plaza.receiveShadows = true;

  // Fonte com água e partículas
  const fountainBase = BABYLON.MeshBuilder.CreateCylinder("fountain", { diameter: 4.4, height: 0.65 }, scene);
  fountainBase.position.y = 0.32;
  fountainBase.material = makeMaterial(scene, "stoneMat", "#94a3b8");
  fountainBase.checkCollisions = true;

  const water = BABYLON.MeshBuilder.CreateCylinder("water", { diameter: 3.8, height: 0.7 }, scene);
  water.position.y = 0.35;
  water.material = makeMaterial(scene, "waterMat", "#38bdf8", "#ffffff");

  const spray = new BABYLON.ParticleSystem("spray", 120, scene);
  spray.particleTexture = new BABYLON.DynamicTexture("dropTex", 32, scene, false);
  const dCtx = spray.particleTexture.getContext();
  dCtx.fillStyle = "#e0f2fe";
  dCtx.beginPath(); dCtx.arc(16, 16, 12, 0, Math.PI * 2); dCtx.fill();
  spray.particleTexture.update();
  spray.emitter = new BABYLON.Vector3(0, 0.8, 0);
  spray.minEmitBox = new BABYLON.Vector3(-0.3, 0, -0.3);
  spray.maxEmitBox = new BABYLON.Vector3(0.3, 0, 0.3);
  spray.direction1 = new BABYLON.Vector3(-0.6, 2.5, -0.6);
  spray.direction2 = new BABYLON.Vector3(0.6, 3.4, 0.6);
  spray.gravity = new BABYLON.Vector3(0, -6.5, 0);
  spray.minSize = 0.08; spray.maxSize = 0.16;
  spray.minLifeTime = 0.5; spray.maxLifeTime = 0.9;
  spray.emitRate = 45;
  spray.start();

  // Ruas asfaltadas
  const roadMat = makeMaterial(scene, "roadMat", "#334155");
  const roadNS = BABYLON.MeshBuilder.CreateBox("roadNS", { width: 7.5, height: 0.06, depth: 115 }, scene);
  roadNS.position.y = 0.03; roadNS.material = roadMat; roadNS.receiveShadows = true;

  const roadEW = BABYLON.MeshBuilder.CreateBox("roadEW", { width: 115, height: 0.06, depth: 7.5 }, scene);
  roadEW.position.y = 0.035; roadEW.material = roadMat; roadEW.receiveShadows = true;

  // Postes de Iluminação Urbana
  const poleMat = makeMaterial(scene, "poleMat", "#1e293b");
  const lampMat = new BABYLON.StandardMaterial("lampMat", scene);
  lampMat.emissiveColor = new BABYLON.Color3(1, 0.92, 0.65);

  [[-6, -12], [6, -12], [-6, 12], [6, 12], [-12, -6], [12, -6], [-12, 6], [12, 6]].forEach(([px, pz], i) => {
    const pole = BABYLON.MeshBuilder.CreateCylinder(`pole-${i}`, { height: 4.2, diameter: 0.18 }, scene);
    pole.position.set(px, 2.1, pz);
    pole.material = poleMat;
    const bulb = BABYLON.MeshBuilder.CreateSphere(`bulb-${i}`, { diameter: 0.45 }, scene);
    bulb.position.set(px, 4.25, pz);
    bulb.material = lampMat;
  });

  // Prédios da Sociedade com fachadas voltadas para a praça/avenida central
  const windowMat = new BABYLON.StandardMaterial("winMat", scene);
  windowMat.diffuseColor = BABYLON.Color3.FromHexString("#bae6fd");
  windowMat.emissiveColor = new BABYLON.Color3(0.15, 0.28, 0.38);

  const buildingMeshes = [];

  BUILDINGS.forEach((b) => {
    const base = BABYLON.MeshBuilder.CreateBox(b.id, { width: b.width, depth: b.depth, height: b.height }, scene);
    base.position.set(b.x, b.height / 2, b.z);
    base.material = makeMaterial(scene, `${b.id}-mat`, b.color);
    base.checkCollisions = true;
    base.receiveShadows = true;
    shadowGen.addShadowCaster(base);

    if (b.height > 1) {
      const roof = BABYLON.MeshBuilder.CreateBox(`${b.id}-roof`, {
        width: b.width + 0.6, depth: b.depth + 0.6, height: 0.45
      }, scene);
      roof.position.set(b.x, b.height + 0.2, b.z);
      roof.material = makeMaterial(scene, `${b.id}-roofMat`, b.roofColor);
      shadowGen.addShadowCaster(roof);

      const facingCenter = b.z > 0 ? -1 : 1;
      const frontZ = b.z + facingCenter * (b.depth / 2 + 0.07);

      const door = BABYLON.MeshBuilder.CreateBox(`${b.id}-door`, { width: 1.7, height: 2.4, depth: 0.14 }, scene);
      door.position.set(b.x, 1.2, frontZ);
      door.material = makeMaterial(scene, `${b.id}-doorMat`, "#1e293b");

      [-b.width * 0.28, b.width * 0.28].forEach((offsetX, wIdx) => {
        const win = BABYLON.MeshBuilder.CreateBox(`${b.id}-win-${wIdx}`, { width: 1.6, height: 1.3, depth: 0.12 }, scene);
        win.position.set(b.x + offsetX, 2.2, frontZ);
        win.material = windowMat;
      });

      const sign = BABYLON.MeshBuilder.CreateBox(`${b.id}-sign`, { width: Math.min(b.width * 0.85, 5.6), height: 0.9, depth: 0.14 }, scene);
      sign.position.set(b.x, Math.min(b.height - 0.75, 4.1), frontZ);
      if (facingCenter > 0) sign.rotation.y = Math.PI;
      const signMat = new BABYLON.StandardMaterial(`${b.id}-signMat`, scene);
      signMat.diffuseTexture = createSignTexture(scene, b.name);
      sign.material = signMat;
    }

    buildingMeshes.push({ data: b, mesh: base });
  });

  // Loteamento Vila Nova (3 lotes à esquerda e 3 à direita da avenida, sem cruzar o asfalto)
  const lotMat = makeMaterial(scene, "lotMat", "#84cc16");
  [-28, -18, -8, 8, 18, 28].forEach((lx, idx) => {
    const lot = BABYLON.MeshBuilder.CreateBox(`lote-${idx}`, { width: 7.5, height: 0.08, depth: 7.5 }, scene);
    lot.position.set(lx, 0.04, 36);
    lot.material = lotMat;
  });

  // Árvores estilizadas
  const trunkMat = makeMaterial(scene, "trunkMat", "#6d4c3d");
  const leafMat1 = makeMaterial(scene, "leafMat1", "#2d6a4f");
  const leafMat2 = makeMaterial(scene, "leafMat2", "#40916c");

  [
    [-9.5, -9.5], [9.5, -9.5], [-9.5, 9.5], [9.5, 9.5],
    [-25, -24], [-25, 24], [25, -24], [25, 24],
    [-40, -16], [-40, 16], [40, -16], [40, 16]
  ].forEach(([tx, tz], idx) => {
    const trunk = BABYLON.MeshBuilder.CreateCylinder(`trunk-${idx}`, { height: 2.3, diameter: 0.55 }, scene);
    trunk.position.set(tx, 1.15, tz);
    trunk.material = trunkMat;
    trunk.checkCollisions = true;
    shadowGen.addShadowCaster(trunk);

    const crown = BABYLON.MeshBuilder.CreateSphere(`c-${idx}`, { diameter: 3.3, segments: 8 }, scene);
    crown.position.set(tx, 2.9, tz);
    crown.material = idx % 2 === 0 ? leafMat1 : leafMat2;
    shadowGen.addShadowCaster(crown);
  });

  return { buildingMeshes, shadowGen, skyDome };
}
