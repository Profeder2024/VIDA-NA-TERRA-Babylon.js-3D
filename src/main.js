import { initOrRestoreStudent, updateHUD } from "./state.js";
import { buildWorld } from "./world.js";
import { createPlayer, updatePlayerMovement } from "./player.js";
import { openBuildingModal, openPortfolioModal } from "./missions.js";

const canvas = document.getElementById("renderCanvas");
const engine = new BABYLON.Engine(canvas, true, { preserveDrawingBuffer: true, stencil: true });
const scene = new BABYLON.Scene(engine);

const { buildingMeshes, shadowGen, skyDome } = buildWorld(scene);
// Cria o avatar e a câmera de forma direta e síncrona
const playerObj = createPlayer(scene, canvas, shadowGen);

const keys = Object.create(null);
let started = false;
let nearbyBuilding = null;

function notify(text) {
  const msg = document.getElementById("message");
  if (!msg) return;
  msg.textContent = text;
  msg.classList.add("show");
  clearTimeout(msg._timer);
  msg._timer = setTimeout(() => msg.classList.remove("show"), 3200);
}

function checkProximity() {
  if (!playerObj || !playerObj.player) return;
  let found = null;
  for (const item of buildingMeshes) {
    const b = item.data;
    const dist = BABYLON.Vector2.Distance(
      new BABYLON.Vector2(playerObj.player.position.x, playerObj.player.position.z),
      new BABYLON.Vector2(b.x, b.z)
    );
    const triggerRadius = Math.max(b.width, b.depth) * 0.72 + 2.5;
    if (dist <= triggerRadius) {
      found = b;
      break;
    }
  }

  nearbyBuilding = found;
  const prompt = document.getElementById("interact-prompt");
  if (prompt) {
    if (found && started) {
      document.getElementById("interact-target").textContent = found.name;
      prompt.classList.remove("hidden");
    } else {
      prompt.classList.add("hidden");
    }
  }
}

// Captura das teclas no window e no canvas
function handleKeyDown(e) {
  // Se o aluno estiver a escrever o nome na tela inicial, não bloqueia as letras
  if (document.activeElement && document.activeElement.tagName === "INPUT") return;

  const k = e.key.toLowerCase();
  keys[k] = true;

  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(k)) {
    e.preventDefault();
  }

  if (k === "e" && started && nearbyBuilding) {
    openBuildingModal(nearbyBuilding, notify);
  }
  if (k === "p" && started) {
    openPortfolioModal();
  }
  if (k === "escape") {
    const modal = document.getElementById("action-modal");
    if (modal) modal.classList.add("hidden");
  }
}

window.addEventListener("keydown", handleKeyDown);
window.addEventListener("keyup", (e) => { keys[e.key.toLowerCase()] = false; });
window.addEventListener("blur", () => { Object.keys(keys).forEach((k) => { keys[k] = false; }); });

const closeBtn = document.getElementById("modal-close");
if (closeBtn) {
  closeBtn.onclick = () => document.getElementById("action-modal").classList.add("hidden");
}

const startBtn = document.getElementById("startButton");
if (startBtn) {
  startBtn.onclick = () => {
    const inputEl = document.getElementById("player-name-input");
    const inputName = (inputEl ? inputEl.value.trim() : "") || "Visitante";
    if (inputEl) inputEl.blur(); // Tira o foco do campo de texto para liberar o WASD!

    initOrRestoreStudent(inputName);
    started = true;
    document.getElementById("welcome").classList.add("hidden");
    canvas.focus();
    notify(`Bem-vindo(a), ${inputName}! Use WASD ou Setas para andar.`);
  };
}

updateHUD();

engine.runRenderLoop(() => {
  const delta = Math.min(engine.getDeltaTime() / 1000, 0.05);
  const modal = document.getElementById("action-modal");
  const isModalOpen = modal ? !modal.classList.contains("hidden") : false;

  if (skyDome) skyDome.rotation.y += 0.002 * delta;

  if (started && playerObj) {
    updatePlayerMovement(playerObj, keys, delta, isModalOpen);
    checkProximity();
  }

  scene.render();
  const fpsEl = document.getElementById("fps");
  if (fpsEl) fpsEl.textContent = `${Math.round(engine.getFps())} FPS`;
});

window.addEventListener("resize", () => engine.resize());
