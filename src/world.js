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

  ctx.font = "bold 36px Inter, Arial, sans-serif";
  ctx.fillStyle = textColor;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 66);
  tex.update();
  return tex;
}

export function buildWorld(scene) {
  scene.clearColor = new BABYLON.Color4(0.55, 0.80, 0.95, 1);
  scene.fogMode = BABYLON.Scene.FOGMODE_EXP2;
  scene.fogDensity = 0.0045;
  scene.fogColor = new BABYLON.Color3(0.75, 0.88, 0.96);
  scene.collisionsEnabled = true;

  // Iluminação estilizada com sombras
  const hemi = new BABYLON.HemisphericLight("hemi", new BABYLON.Vector3(0, 1, 0), scene);
  hemi.intensity = 0.78;
  hemi.groundColor = new BABYLON.Color3(0.25, 0.35, 0.25);

  const sun = new BABYLON.DirectionalLight("sun", new BABYLON.Vector3(-0.6, -1, 0.4), scene);
  sun.position = new BABYLON.Vector3(30, 50, -30);
  sun.intensity = 0.85;

  const shadowGen = new BABYLON.ShadowGenerator(1024, sun);
  shadowGen.useBlurExponentialShadowMap = true;

  // Terreno gramado
  const ground = BABYLON.MeshBuilder.CreateGround("ground", { width: 130, height: 130 }, scene);
  ground.material = makeMaterial(scene, "grassMat", "#5fa052");
  ground.receiveShadows = true;
  ground.checkCollisions = true;

  // Praça Central de Convivência
  const plaza = BABYLON.MeshBuilder.CreateCylinder("plaza", { diameter: 20, height: 0.08, tessellation: 32 }, scene);
  plaza.position.y = 0.04;
  plaza.material = makeMaterial(scene, "plazaMat", "#e2dcc8");
  plaza.receiveShadows = true;

  // Monumento central da praça
  const fountainBase = BABYLON.MeshBuilder.CreateCylinder("fountain", { diameter: 4.2, height: 0.6 }, scene);
  fountainBase.position.y = 0.3;
  fountainBase.material = makeMaterial(scene, "stoneMat", "#94a3b8");
  fountainBase.checkCollisions = true;

  const water = BABYLON.MeshBuilder.CreateCylinder("water", { diameter: 3.6, height: 0.65 }, scene);
  water.position.y = 0.32;
  water.material = makeMaterial(scene, "waterMat", "#38bdf8", "#ffffff");

  // Ruas asfaltadas e calçadas
  const roadMat = makeMaterial(scene, "roadMat", "#334155");
  const sidewalkMat = makeMaterial(scene, "sidewalkMat", "#cbd5e1");

  const roadNS = BABYLON.MeshBuilder.CreateBox("roadNS", { width: 7, height: 0.06, depth: 110 }, scene);
  roadNS.position.y = 0.03;
  roadNS.material = roadMat;
  roadNS.receiveShadows = true;

  const roadEW = BABYLON.MeshBuilder.CreateBox("roadEW", { width: 110, height: 0.06, depth: 7 }, scene);
  roadEW.position.y = 0.035;
  roadEW.material = roadMat;
  roadEW.receiveShadows = true;

  // Construção dos Prédios da Sociedade
  const buildingMeshes = [];

  BUILDINGS.forEach((b) => {
    const base = BABYLON.MeshBuilder.CreateBox(b.id, { width: b.width, depth: b.depth, height: b.height }, scene);
    base.position.set(b.x, b.height / 2, b.z);
    base.material = makeMaterial(scene, `${b.id}-mat`, b.color);
    base.checkCollisions = true;
    base.receiveShadows = true;
    shadowGen.addShadowCaster(base);

    // Telhado (exceto quadra esportiva)
    if (b.height > 1) {
      const roof = BABYLON.MeshBuilder.CreateBox(`${b.id}-roof`, {
        width: b.width + 0.6, depth: b.depth + 0.6, height: 0.45
      }, scene);
      roof.position.set(b.x, b.height + 0.2, b.z);
      roof.material = makeMaterial(scene, `${b.id}-roofMat`, b.roofColor);
      shadowGen.addShadowCaster(roof);

      // Porta visual
      const door = BABYLON.MeshBuilder.CreateBox(`${b.id}-door`, { width: 1.6, height: 2.3, depth: 0.15 }, scene);
      const frontZ = b.z > 0 ? b.z - b.depth / 2 - 0.05 : b.z + b.depth / 2 + 0.05;
      door.position.set(b.x, 1.15, frontZ);
      door.material = makeMaterial(scene, `${b.id}-doorMat`, "#1e293b");

      // Placa com texto legível
      const sign = BABYLON.MeshBuilder.CreateBox(`${b.id}-sign`, { width: Math.min(b.width * 0.85, 5.5), height: 0.9, depth: 0.15 }, scene);
      sign.position.set(b.x, Math.min(b.height - 0.8, 3.8), frontZ);
      if (b.z < 0) sign.rotation.y = Math.PI;
      const signMat = new BABYLON.StandardMaterial(`${b.id}-signMat`, scene);
      signMat.diffuseTexture = createSignTexture(scene, b.name);
      sign.material = signMat;
    }

    buildingMeshes.push({ data: b, mesh: base });
  });

  // Loteamento Vila Nova (terrenos disponíveis ao norte para futura conquista)
  const lotMat = makeMaterial(scene, "lotMat", "#84cc16");
  for (let i = -2; i <= 2; i++) {
    const lot = BABYLON.MeshBuilder.CreateBox(`lote-${i}`, { width: 7, height: 0.08, depth: 7 }, scene);
    lot.position.set(i * 10, 0.04, 34);
    lot.material = lotMat;
  }

  // Árvores estilizadas (Copa dupla)
  const trunkMat = makeMaterial(scene, "trunkMat", "#6d4c3d");
  const leafMat1 = makeMaterial(scene, "leafMat1", "#2d6a4f");
  const leafMat2 = makeMaterial(scene, "leafMat2", "#40916c");

  const trees = [
    [-9, -9], [9, -9], [-9, 9], [9, 9],
    [-25, -24], [-25, 24], [25, -24], [25, 24],
    [-38, -16], [-38, 16], [38, -16], [38, 16]
  ];

  trees.forEach(([tx, tz], idx) => {
    const trunk = BABYLON.MeshBuilder.CreateCylinder(`trunk-${idx}`, { height: 2.2, diameter: 0.55 }, scene);
    trunk.position.set(tx, 1.1, tz);
    trunk.material = trunkMat;
    trunk.checkCollisions = true;
    shadowGen.addShadowCaster(trunk);

    const crown1 = BABYLON.MeshBuilder.CreateSphere(`c1-${idx}`, { diameter: 3.1, segments: 8 }, scene);
    crown1.position.set(tx, 2.8, tz);
    crown1.material = idx % 2 === 0 ? leafMat1 : leafMat2;
    shadowGen.addShadowCaster(crown1);
  });

  return { buildingMeshes, shadowGen };
}
