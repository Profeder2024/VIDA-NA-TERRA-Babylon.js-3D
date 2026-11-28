import { GAME_CONFIG } from "./config.js";

function makeMat(scene, name, hex) {
  const mat = new BABYLON.StandardMaterial(name, scene);
  mat.diffuseColor = BABYLON.Color3.FromHexString(hex);
  mat.specularColor = new BABYLON.Color3(0.08, 0.08, 0.08);
  return mat;
}

// Avatar humanoide 3D articulado (100% garantido sem depender de downloads externos)
function createHumanRig(scene, parentRoot, shadowGen) {
  const group = new BABYLON.TransformNode("humanAvatar", scene);
  group.parent = parentRoot;
  group.position.y = -0.95;

  const skin = makeMat(scene, "skinMat", "#f1c27d");
  const hair = makeMat(scene, "hairMat", "#2c1e16");
  const shirt = makeMat(scene, "shirtMat", "#2563eb");
  const pants = makeMat(scene, "pantsMat", "#1e293b");
  const shoes = makeMat(scene, "shoeMat", "#f8fafc");
  const eyes = makeMat(scene, "eyeMat", "#0f172a");

  // Tronco
  const torso = BABYLON.MeshBuilder.CreateBox("torso", { width: 0.56, height: 0.68, depth: 0.3 }, scene);
  torso.parent = group;
  torso.position.y = 1.12;
  torso.material = shirt;
  shadowGen.addShadowCaster(torso);

  // Cabeça e Cabelo
  const head = BABYLON.MeshBuilder.CreateSphere("head", { diameter: 0.44, segments: 14 }, scene);
  head.parent = group;
  head.position.y = 1.72;
  head.material = skin;
  shadowGen.addShadowCaster(head);

  const hairMesh = BABYLON.MeshBuilder.CreateSphere("hair", { diameter: 0.47, segments: 14 }, scene);
  hairMesh.parent = head;
  hairMesh.position.set(0, 0.05, -0.03);
  hairMesh.material = hair;

  [-0.08, 0.08].forEach((ex, i) => {
    const eye = BABYLON.MeshBuilder.CreateSphere(`eye-${i}`, { diameter: 0.055 }, scene);
    eye.parent = head;
    eye.position.set(ex, 0.02, 0.2);
    eye.material = eyes;
  });

  // Braços
  const leftArm = new BABYLON.TransformNode("leftArm", scene);
  leftArm.parent = group;
  leftArm.position.set(-0.37, 1.4, 0);

  const rightArm = new BABYLON.TransformNode("rightArm", scene);
  rightArm.parent = group;
  rightArm.position.set(0.37, 1.4, 0);

  [leftArm, rightArm].forEach((pivot, i) => {
    const sleeve = BABYLON.MeshBuilder.CreateBox(`sleeve-${i}`, { width: 0.16, height: 0.22, depth: 0.16 }, scene);
    sleeve.parent = pivot;
    sleeve.position.y = -0.1;
    sleeve.material = shirt;

    const arm = BABYLON.MeshBuilder.CreateCylinder(`arm-${i}`, { height: 0.44, diameter: 0.13 }, scene);
    arm.parent = pivot;
    arm.position.y = -0.36;
    arm.material = skin;
    shadowGen.addShadowCaster(arm);
  });

  // Pernas e Sapatos
  const leftLeg = new BABYLON.TransformNode("leftLeg", scene);
  leftLeg.parent = group;
  leftLeg.position.set(-0.15, 0.78, 0);

  const rightLeg = new BABYLON.TransformNode("rightLeg", scene);
  rightLeg.parent = group;
  rightLeg.position.set(0.15, 0.78, 0);

  [leftLeg, rightLeg].forEach((pivot, i) => {
    const leg = BABYLON.MeshBuilder.CreateBox(`leg-${i}`, { width: 0.2, height: 0.66, depth: 0.22 }, scene);
    leg.parent = pivot;
    leg.position.y = -0.33;
    leg.material = pants;
    shadowGen.addShadowCaster(leg);

    const shoe = BABYLON.MeshBuilder.CreateBox(`shoe-${i}`, { width: 0.21, height: 0.12, depth: 0.3 }, scene);
    shoe.parent = pivot;
    shoe.position.set(0, -0.71, 0.04);
    shoe.material = shoes;
    shadowGen.addShadowCaster(shoe);
  });

  return { group, leftArm, rightArm, leftLeg, rightLeg, cycle: 0 };
}

export async function createPlayer(scene, canvas, shadowGen) {
  const playerRoot = BABYLON.MeshBuilder.CreateBox("playerRoot", { width: 0.8, height: 1.9, depth: 0.8 }, scene);
  playerRoot.position.set(0, 1.0, 11);
  playerRoot.isVisible = false;
  playerRoot.ellipsoid = new BABYLON.Vector3(0.42, 0.95, 0.42);
  playerRoot.checkCollisions = true;

  // Cria o avatar humanoide imediatamente (sem risco de travar a tela)
  const rig = createHumanRig(scene, playerRoot, shadowGen);

  const camera = new BABYLON.ArcRotateCamera("cam", -Math.PI / 2, 1.18, 7.5, playerRoot.position.clone(), scene);
  camera.attachControl(canvas, true);
  camera.lowerRadiusLimit = 3.0;
  camera.upperRadiusLimit = 18;
  camera.lowerBetaLimit = 0.35;
  camera.upperBetaLimit = 1.42;
  camera.panningSensibility = 0;
  camera.inputs.removeByType("ArcRotateCameraKeyboardMoveInput");
  scene.activeCamera = camera;

  // Se o loader externo estiver disponível, tenta substituir pelo modelo .glb em segundo plano
  if (BABYLON.SceneLoader && BABYLON.SceneLoader.IsPluginForExtensionAvailable(".glb")) {
    BABYLON.SceneLoader.ImportMeshAsync("", "https://assets.babylonjs.com/meshes/", "HVGirl.glb", scene)
      .then((result) => {
        rig.group.dispose(); // Remove o avatar provisório quando o .glb terminar de baixar
        const meshRoot = result.meshes[0];
        meshRoot.parent = playerRoot;
        meshRoot.position.set(0, -0.95, 0);
        meshRoot.scaling.setAll(0.11);
        result.meshes.forEach((m) => shadowGen.addShadowCaster(m));

        const anims = { idle: null, walk: null };
        result.animationGroups.forEach((g) => {
          g.stop();
          const n = g.name.toLowerCase();
          if (n.includes("idle")) anims.idle = g;
          if (n.includes("walk")) anims.walk = g;
        });
        if (anims.idle) anims.idle.start(true, 1.0);
        rig.glbAnims = anims;
        rig.currentGlb = anims.idle;
      })
      .catch(() => { /* Mantém o avatar humanoide articulado sem erros */ });
  }

  return { player: playerRoot, camera, rig };
}

export function updatePlayerMovement(playerObj, keys, delta, isModalOpen) {
  const { player, camera, rig } = playerObj;

  const setGlbAnim = (target, speed = 1.0) => {
    if (!target) return;
    if (rig.currentGlb === target) {
      target.speedRatio = speed;
      return;
    }
    if (rig.currentGlb) rig.currentGlb.stop();
    target.start(true, speed);
    rig.currentGlb = target;
  };

  if (isModalOpen) {
    if (rig.glbAnims) setGlbAnim(rig.glbAnims.idle, 1.0);
    return;
  }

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
    const isRunning = Boolean(keys["shift"]);
    const speed = isRunning ? 10.5 : 5.8;
    const velocity = move.scale(speed * delta);
    velocity.y = -0.25;
    player.moveWithCollisions(velocity);

    if (rig.glbAnims) {
      player.rotation.y = Math.atan2(move.x, move.z) + Math.PI;
      setGlbAnim(rig.glbAnims.walk, isRunning ? 1.65 : 1.05);
    } else if (!rig.group.isDisposed()) {
      player.rotation.y = Math.atan2(move.x, move.z);
      rig.cycle += delta * (isRunning ? 14 : 9);
      const swing = Math.sin(rig.cycle) * (isRunning ? 0.85 : 0.55);
      rig.leftLeg.rotation.x = swing;
      rig.rightLeg.rotation.x = -swing;
      rig.leftArm.rotation.x = -swing * 0.8;
      rig.rightArm.rotation.x = swing * 0.8;
      rig.group.position.y = -0.95 + Math.abs(Math.cos(rig.cycle)) * 0.06;
    }
  } else {
    if (rig.glbAnims) {
      setGlbAnim(rig.glbAnims.idle, 1.0);
    } else if (!rig.group.isDisposed()) {
      rig.cycle += delta * 2.2;
      rig.leftLeg.rotation.x *= 0.82;
      rig.rightLeg.rotation.x *= 0.82;
      rig.leftArm.rotation.x = Math.sin(rig.cycle) * 0.04;
      rig.rightArm.rotation.x = -Math.sin(rig.cycle) * 0.04;
      rig.group.position.y = -0.95;
    }
  }

  player.position.x = BABYLON.Scalar.Clamp(player.position.x, -GAME_CONFIG.worldLimit, GAME_CONFIG.worldLimit);
  player.position.z = BABYLON.Scalar.Clamp(player.position.z, -GAME_CONFIG.worldLimit, GAME_CONFIG.worldLimit);
  camera.target = BABYLON.Vector3.Lerp(camera.target, player.position.add(new BABYLON.Vector3(0, 0.9, 0)), 0.18);
}
