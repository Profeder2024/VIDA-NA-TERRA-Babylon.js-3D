import { playerState, modifyStats, calculateBalanceIndex } from "./state.js";

// Desafios de Computação (Recuperação, Reforço e Aprofundamento)
const COMPUTING_CHALLENGES = [
  {
    id: "comp-rec-01",
    level: "RECUPERAÇÃO • Algoritmos",
    question: "Para que um semáforo inteligente economize energia à noite, qual estrutura lógica usamos?",
    options: [
      { text: "Condicional (SE movimento == falso ENTÃO luz_amarela)", correct: true },
      { text: "Apenas desligar todos os cabos da cidade", correct: false },
      { text: "Repetir a mesma cor sem verificar sensores", correct: false }
    ],
    rewardPoints: 40,
    cert: "Lógica Básica em Computação"
  },
  {
    id: "comp-ref-01",
    level: "REFORÇO • Variáveis e Orçamento",
    question: "No código do jogo, se saldo = 1000 e aluguel = 400, qual expressão calcula o saldo restante?",
    options: [
      { text: "saldo = saldo - aluguel", correct: true },
      { text: "saldo = aluguel - saldo", correct: false },
      { text: "saldo = saldo + aluguel", correct: false }
    ],
    rewardPoints: 60,
    cert: "Programação Financeira I"
  },
  {
    id: "comp-apr-01",
    level: "APROFUNDAMENTO • Otimização de Recursos",
    question: "Uma horta automatizada irriga apenas quando umidade < 30% E temperatura > 25°C. Qual operador lógico une essas condições?",
    options: [
      { text: "Operador E (AND)", correct: true },
      { text: "Operador OU (OR)", correct: false },
      { text: "Operador NÃO (NOT)", correct: false }
    ],
    rewardPoints: 90,
    cert: "Automação & IoT Aplicada"
  }
];

export function openBuildingModal(building, notify) {
  const modal = document.getElementById("action-modal");
  const body = document.getElementById("modal-body");

  document.getElementById("modal-tag").textContent = building.tag;
  document.getElementById("modal-title").textContent = building.name;
  document.getElementById("modal-desc").textContent = building.description;
  body.innerHTML = "";

  if (building.id === "escola") {
    COMPUTING_CHALLENGES.forEach((ch) => {
      const done = playerState.completedMissions.includes(ch.id);
      const btn = document.createElement("button");
      btn.className = "action-btn";
      btn.innerHTML = `
        <div>
          <strong>${ch.level}</strong>
          <small>${done ? "✅ Certificado conquistado: " + ch.cert : "Resolver desafio prático de Computação"}</small>
        </div>
        <span class="action-badge">${done ? "CONCLUÍDO" : "+" + ch.rewardPoints + " pts"}</span>
      `;
      btn.onclick = () => renderQuiz(ch, body, notify);
      body.appendChild(btn);
    });
  }

  if (building.id === "mercado") {
    addActionButton(body, "Trabalhar como Auxiliar de Logística", "Gera renda inicial, mas exige energia física", "+R$ 150 | +25 pts | -12 VIDA", () => {
      if (playerState.life < 15) return notify("⚠️ Sua VIDA está muito baixa! Descanse ou pratique esporte antes.");
      modifyStats({ money: 150, econPoints: 25, life: -12 });
      notify("💼 Turno concluído! Você recebeu R$ 150,00.");
    });

    addActionButton(body, "Comprar Alimentação Saudável (Cesta Básica)", "Repõe nutrientes e melhora sua saúde", "-R$ 90 | +15 VIDA", () => {
      if (playerState.money < 90) return notify("⚠️ Saldo insuficiente para esta compra.");
      modifyStats({ money: -90, life: 15 });
      notify("🥗 Alimentação garantida! +15 de Qualidade de Vida.");
    });
  }

  if (building.id === "prefeitura") {
    addActionButton(body, "Pagar Aluguel Mensal (Moradia Básica)", "Mantém sua estabilidade habitacional", "-R$ 400 | +20 pts | +8 VIDA", () => {
      if (playerState.hasRentPaid) return notify("✅ O aluguel deste ciclo já está pago!");
      if (playerState.money < 400) return notify("⚠️ Você precisa de R$ 400,00 para pagar o aluguel.");
      playerState.hasRentPaid = true;
      modifyStats({ money: -400, econPoints: 20, life: 8 });
      notify("🏠 Aluguel pago! Moradia regularizada.");
    });

    addActionButton(body, "Consultar Loteamento Vila Nova", "Meta de longo prazo: terreno próprio", "Requer 300 pts e R$ 2.500", () => {
      notify(`📊 Seu Índice de Equilíbrio atual é ${calculateBalanceIndex()}%. Continue equilibrando estudo, trabalho e saúde!`);
    });
  }

  if (building.id === "hospital") {
    addActionButton(body, "Check-up Preventivo e Orientação (SUS)", "Atendimento público gratuito para todos", "Gratuito | +12 VIDA", () => {
      modifyStats({ life: 12 });
      notify("🩺 Check-up realizado! Cuide do sono e da alimentação.");
    });
  }

  if (building.id === "igreja") {
    addActionButton(body, "Participar de Encontro Comunitário / Reflexão", "Atividade voluntária de convivência e solidariedade", "Voluntário | +14 VIDA", () => {
      modifyStats({ life: 14 });
      notify("🕊️ Momento de paz e convivência comunitária. +14 VIDA.");
    });
  }

  if (building.id === "esporte") {
    addActionButton(body, "Praticar Esporte Coletivo na Arena", "Recupera disposição física e mental", "Gratuito | +18 VIDA", () => {
      modifyStats({ life: 18 });
      notify("⚽ Ótima partida! Sua Qualidade de Vida subiu +18.");
    });
  }

  modal.classList.remove("hidden");
}

function addActionButton(container, title, subtitle, badge, onClick) {
  const btn = document.createElement("button");
  btn.className = "action-btn";
  btn.innerHTML = `<div><strong>${title}</strong><small>${subtitle}</small></div><span class="action-badge">${badge}</span>`;
  btn.onclick = onClick;
  container.appendChild(btn);
}

function renderQuiz(challenge, container, notify) {
  container.innerHTML = `
    <div class="quiz-box">
      <strong>${challenge.level}</strong>
      <p style="margin-top:8px;color:#fff">${challenge.question}</p>
      <div class="quiz-options" id="quiz-opts"></div>
    </div>
  `;
  const optsDiv = container.querySelector("#quiz-opts");
  challenge.options.forEach((opt) => {
    const b = document.createElement("button");
    b.className = "quiz-opt";
    b.textContent = opt.text;
    b.onclick = () => {
      if (opt.correct) {
        if (!playerState.completedMissions.includes(challenge.id)) {
          playerState.completedMissions.push(challenge.id);
          playerState.educationLevel = challenge.cert;
          playerState.portfolio.push({ id: challenge.id, cert: challenge.cert, date: new Date().toISOString() });
          modifyStats({ econPoints: challenge.rewardPoints, life: 5 });
        }
        notify(`🎓 Parabéns! Certificado obtido: ${challenge.cert}`);
        document.getElementById("action-modal").classList.add("hidden");
      } else {
        notify("💡 Resposta incorreta. Releia o problema e tente novamente!");
      }
    };
    optsDiv.appendChild(b);
  });
}
