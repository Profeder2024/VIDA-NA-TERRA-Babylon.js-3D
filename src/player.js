import { GAME_CONFIG } from "./config.js";

export function createPlayer(scene, canvas, shadowGen) {
  // Corpo composto estilizado (tronco + cabeça)
  const player = BABYLON.MeshBuilder.CreateCapsule("player", { height: 1.9, radius: 0.42 }, scene);
  player.position.set(0, 1.0, 12);
  player.ellipsoid = new BABYLON.Vector3(0.45, 0.95, 0.45);
  player.checkCollisions = true;

  const bodyMat = new BABYLON.StandardMaterial("playerBodyMat", scene);
  bodyMat.diffuseColor = BABYLON.Color3.FromHexString("#2563eb");
  player.material = bodyMat;

  const head = BABYLON.MeshBuilder.CreateSphere("playerHead", { diameter: 0.62 }, scene);
  head.parent = player;
  head.position.y = 0.72;
  const headMat = new BABYLON.StandardMaterial("playerHeadMat", scene);
  headMat.diffuseColor = BABYLON.Color3.FromHexString("#fcd34d");
  head.material = headMat;

  shadowGen.addShadowCaster(player);
  shadowGen.addShadowCaster(head);

  const camera = new BABYLON.ArcRotateCamera("cam", -Math.PI / 2, 1.15, 9.5, player.position.clone(), scene);
  camera.attachControl(canvas, true);
  camera.lowerRadiusLimit = 5;
  camera.upperRadiusLimit = 18;
  camera.lowerBetaLimit = 0.4;
  camera.upperBetaLimit = 1.42;
  camera.panningSensibility = 0;
  camera.inputs.removeByType("ArcRotateCameraKeyboardMoveInput");
  scene.activeCamera = camera;

  return { player, camera };
}

export function updatePlayerMovement(player, camera, keys, delta, isModalOpen) {
  if (isModalOpen) return;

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
    const speed = keys["shift"] ? 10.5 : 6.0;
    const velocity = move.scale(speed * delta);
    velocity.y = -0.2; // Mantém contato com o solo
    player.moveWithCollisions(velocity);
    player.rotation.y = Math.atan2(move.x, move.z);
  }

  player.position.x = BABYLON.Scalar.Clamp(player.position.x, -GAME_CONFIG.worldLimit, GAME_CONFIG.worldLimit);
  player.position.z = BABYLON.Scalar.Clamp(player.position.z, -GAME_CONFIG.worldLimit, GAME_CONFIG.worldLimit);
  camera.target = BABYLON.Vector3.Lerp(camera.target, player.position.add(new BABYLON.Vector3(0, 0.8, 0)), 0.18);
}
