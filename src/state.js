import { GAME_CONFIG } from "./config.js";

export const playerState = {
  name: "Novo Habitante",
  educationLevel: "Ensino Básico Concluído",
  money: GAME_CONFIG.initialMoney,
  life: GAME_CONFIG.initialLife,
  econPoints: GAME_CONFIG.initialEconPoints,
  hasRentPaid: false,
  completedMissions: [],
  portfolio: [] // Evidências de aprendizagem para o painel do professor
};

export function calculateBalanceIndex() {
  const V = Math.max(1, Math.min(100, playerState.life));
  // Converte pontos econômicos para escala de 0 a 100 (meta de referência: 500 pts = 100%)
  const P = Math.max(1, Math.min(100, (playerState.econPoints / 500) * 100));
  // Média harmônica: E = (2 * V * P) / (V + P)
  return Math.round((2 * V * P) / (V + P));
}

export function updateHUD() {
  document.getElementById("hud-nome").textContent = playerState.name;
  document.getElementById("hud-formacao").textContent = `Formação: ${playerState.educationLevel}`;

  document.getElementById("val-vida").textContent = `${playerState.life} / 100`;
  document.getElementById("bar-vida").style.width = `${playerState.life}%`;

  document.getElementById("val-dinheiro").textContent = playerState.money.toLocaleString("pt-BR", {
    style: "currency", currency: "BRL"
  });
  document.getElementById("val-pontos").textContent = `${playerState.econPoints} pts`;
  document.getElementById("val-equilibrio").textContent = `${calculateBalanceIndex()}%`;
}

export function modifyStats({ money = 0, life = 0, econPoints = 0 }) {
  playerState.money = Math.max(0, playerState.money + money);
  playerState.life = Math.max(0, Math.min(100, playerState.life + life));
  playerState.econPoints = Math.max(0, playerState.econPoints + econPoints);
  updateHUD();
}
