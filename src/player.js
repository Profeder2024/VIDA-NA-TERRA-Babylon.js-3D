import { GAME_CONFIG } from "./config.js";

function createFallbackAvatar(scene, parentRoot, shadowGen) {
  const body = BABYLON.MeshBuilder.CreateCapsule("fallbackBody", { height: 1.8, radius: 0.38 }, scene);
  body.parent = parentRoot;
  const mat = new BABYLON.StandardMaterial("fbMat", scene);
  mat.diffuseColor = BABYLON.Color3.FromHexString("#2563eb");
  body.material = mat;
  shadowGen.addShadowCaster(body);
}

export async function createPlayer(scene, canvas, shadowGen) {
  const playerRoot = BABYLON.MeshBuilder.CreateBox("playerRoot", { width: 0.8, height: 1.9, depth: 0.8 }, scene);
  playerRoot.position.set(0, 1.0, 11);
  playerRoot.isVisible = false;
  playerRoot.ellipsoid = new BABYLON.Vector3(0.42, 0.95, 0.42);
  playerRoot.checkCollisions = true;

  const anims = { idle: null, walk: null, run: null };
  let currentAnim = null;

  try {
    // Carrega o avatar humanoide 3D real da biblioteca oficial do Babylon.js
    const result = await BABYLON.SceneLoader.ImportMeshAsync(
      "",
      "https://assets.babylonjs.com/meshes/",
      "HVGirl.glb",
      scene
    );

    const meshRoot = result.meshes[0];
    meshRoot.parent = playerRoot;
    meshRoot.position.set(0, -0.95, 0);
    meshRoot.scaling.setAll(0.11); // Ajusta a escala para altura humana (~1,80m)

    result.meshes.forEach((m) => {
      m.receiveShadows = true;
      shadowGen.addShadowCaster(m);
    });

    // Mapeia as animações embutidas no arquivo .glb
    result.animationGroups.forEach((group) => {
      group.stop();
      const name = group.name.toLowerCase();
      if (name.includes("idle")) anims.idle = group;
      if (name.includes("walk")) anims.walk = group;
      if (name.includes("samba") || name.includes("run")) anims.run = group;
    });

    if (!anims.run) anims.run = anims.walk;
    if (anims.idle) {
      anims.idle.start(true, 1.0);
      currentAnim = anims.idle;
    }
  } catch (err) {
    console.warn("Não foi possível carregar o modelo externo, usando avatar simples:", err);
    createFallbackAvatar(scene, playerRoot, shadowGen);
  }

  const camera = new BABYLON.ArcRotateCamera("cam", -Math.PI / 2, 1.18, 7.0, playerRoot.position.clone(), scene);
  camera.attachControl(canvas, true);
  camera.lowerRadiusLimit = 3.0;
  camera.upperRadiusLimit = 18;
  camera.lowerBetaLimit = 0.35;
  camera.upperBetaLimit = 1.42;
  camera.panningSensibility = 0;
  camera.inputs.removeByType("ArcRotateCameraKeyboardMoveInput");
  scene.activeCamera = camera;

  function playAnimation(targetAnim, speed = 1.0) {
    if (!targetAnim) return;
    if (currentAnim === targetAnim) {
      currentAnim.speedRatio = speed;
      return;
    }
    if (currentAnim) currentAnim.stop();
    targetAnim.start(true, speed);
    currentAnim = targetAnim;
  }

  return { player: playerRoot, camera, anims, playAnimation };
}

export function updatePlayerMovement(playerObj, keys, delta, isModalOpen) {
  const { player, camera, anims, playAnimation } = playerObj;

  if (isModalOpen) {
    playAnimation(anims.idle, 1.0);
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

    // Rotaciona o avatar na direção do movimento
    player.rotation.y = Math.atan2(move.x, move.z) + Math.PI;

    // Acelera a animação de caminhada ao segurar Shift
    playAnimation(anims.walk, isRunning ? 1.65 : 1.05);
  } else {
    playAnimation(anims.idle, 1.0);
  }

  player.position.x = BABYLON.Scalar.Clamp(player.position.x, -GAME_CONFIG.worldLimit, GAME_CONFIG.worldLimit);
  player.position.z = BABYLON.Scalar.Clamp(player.position.z, -GAME_CONFIG.worldLimit, GAME_CONFIG.worldLimit);
  camera.target = BABYLON.Vector3.Lerp(camera.target, player.position.add(new BABYLON.Vector3(0, 0.9, 0)), 0.18);
}
