export const GAME_CONFIG = {
  initialMoney: 1000,       // R$ 1.000,00 sem herança
  initialLife: 80,          // Qualidade de vida (0 a 100)
  initialEconPoints: 10,    // Poder econômico inicial
  worldLimit: 55
};

// Prédios da sociedade já existente
export const BUILDINGS = [
  {
    id: "escola",
    name: "ESCOLA MUNICIPAL",
    tag: "EDUCAÇÃO & COMPUTAÇÃO",
    x: -16, z: -15, width: 11, depth: 8, height: 5.5,
    color: "#e6b84c", roofColor: "#2b3a42",
    description: "Estude Computação e outras áreas para conquistar certificações e acessar profissões melhores."
  },
  {
    id: "mercado",
    name: "SUPERMERCADO CENTRAL",
    tag: "COMÉRCIO & TRABALHO",
    x: 16, z: -15, width: 11, depth: 8, height: 4.5,
    color: "#d96b43", roofColor: "#334155",
    description: "Trabalhe para gerar renda ou compre alimentos saudáveis para manter sua Qualidade de Vida."
  },
  {
    id: "prefeitura",
    name: "PREFEITURA & VILA NOVA",
    tag: "CIDADANIA & MORADIA",
    x: -16, z: 16, width: 11, depth: 8, height: 6,
    color: "#5b8fb9", roofColor: "#1e293b",
    description: "Gerencie seu aluguel, conheça o loteamento Vila Nova e acompanhe seu Índice de Equilíbrio."
  },
  {
    id: "hospital",
    name: "UNIDADE DE SAÚDE",
    tag: "SAÚDE & PREVENÇÃO",
    x: 16, z: 16, width: 11, depth: 8, height: 5,
    color: "#e2e8f0", roofColor: "#b91c1c",
    description: "Acompanhe sua saúde preventiva, alimentação e descanso para nunca esgotar sua energia."
  },
  {
    id: "igreja",
    name: "IGREJA & AÇÃO SOCIAL",
    tag: "FÉ, VALORES & CONVIVÊNCIA",
    x: -32, z: 0, width: 8, depth: 11, height: 6.5,
    color: "#f8fafc", roofColor: "#7c2d12",
    description: "Espaço voluntário de espiritualidade, reflexão e solidariedade comunitária."
  },
  {
    id: "esporte",
    name: "ARENA ESPORTE & LAZER",
    tag: "ESPORTE & BEM-ESTAR",
    x: 32, z: 0, width: 12, depth: 12, height: 0.4,
    color: "#16a34a", roofColor: "#15803d",
    description: "Pratique esportes e conviva com outros habitantes para recuperar sua Qualidade de Vida."
  }
];
