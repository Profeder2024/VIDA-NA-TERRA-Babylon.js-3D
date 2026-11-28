import { playerState, updateHUD } from "./state.js";
import { buildWorld } from "./world.js";
import { createPlayer, updatePlayerMovement } from "./player.js";
import { openBuildingModal } from "./missions.js";

const canvas = document.getElementById("renderCanvas");
const engine = new BABYLON.Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true });
const scene = new BABYLON.Scene(engine);

const { buildingMeshes, shadowGen } = buildWorld(scene);
const { player, camera } = createPlayer(scene, canvas, shadowGen);

const keys = Object.create(null);
let started = false;
let nearbyBuilding = null;

function notify(text) {
  const msg = document.getElementById("message");
  msg.textContent = text;
  msg.classList.add("show");
  clearTimeout(msg._timer);
  msg._timer = setTimeout(() => msg.classList.remove("show"), 3000);
}

function checkProximity() {
  let found = null;
  for (const item of buildingMeshes) {
    const b = item.data;
    const dist = BABYLON.Vector2.Distance(
      new BABYLON.Vector2(player.position.x, player.position.z),
      new BABYLON.Vector2(b.x, b.z)
    );
    const triggerRadius = Math.max(b.width, b.depth) * 0.7 + 2.5;
    if (dist <= triggerRadius) {
      found = b;
      break;
    }
  }

  nearbyBuilding = found;
  const prompt = document.getElementById("interact-prompt");
  if (found && started) {
    document.getElementById("interact-target").textContent = found.name;
    prompt.classList.remove("hidden");
  } else {
    prompt.classList.add("hidden");
  }
}

window.addEventListener("keydown", (e) => {
  const k = e.key.toLowerCase();
  keys[k] = true;

  if (k === "e" && started && nearbyBuilding) {
    openBuildingModal(nearbyBuilding, notify);
  }
  if (k === "escape") {
    document.getElementById("action-modal").classList.add("hidden");
  }
});

window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
window.addEventListener("blur", () => { Object.keys(keys).forEach((k) => keys[k] = false); });

document.getElementById("modal-close").onclick = () => {
  document.getElementById("action-modal").classList.add("hidden");
};

document.getElementById("startButton").onclick = () => {
  const inputName = document.getElementById("player-name-input").value.trim();
  if (inputName) playerState.name = inputName;
  started = true;
  document.getElementById("welcome").classList.add("hidden");
  updateHUD();
  canvas.focus();
  notify(`Bem-vindo(a), ${playerState.name}! Explore a cidade e equilibre sua vida.`);
};

updateHUD();

engine.runRenderLoop(() => {
  const delta = Math.min(engine.getDeltaTime() / 1000, 0.05);
  const isModalOpen = !document.getElementById("action-modal").classList.contains("hidden");

  if (started) {
    updatePlayerMovement(player, camera, keys, delta, isModalOpen);
    checkProximity();
  }

  scene.render();
  document.getElementById("fps").textContent = `${Math.round(engine.getFps())} FPS`;
});

window.addEventListener("resize", () => engine.resize());
