import type { CaseItem } from "./casesStorage";

export const CASES: CaseItem[] = [
  {
    title: "Investment Funds Marketplace",
    image: "/cases/investment-funds.jpg",
    heroImage: "/cases/investment-funds.jpg",
    heroCompare: {
      before: "/cases/funds-before.jpg",
      after: "/cases/funds-after.jpg",
      beforeAlt: "Before: the fund showcase as an endless list of 264 legal fund names",
      afterAlt: "After: curated suggestions titled by what each fund delivers, like Highest liquidity",
    },
    description:
      "Making it easier for businesses to compare funds by risk, return and liquidity.",
    tags: ["Product Design", "Investments", "Fintech"],
    pt: {
      title: "Vitrine de Fundos de Investimento",
      description: "Facilitando para empresas a comparação de fundos por risco, retorno e liquidez.",
    },
    year: "2026",
  },
  {
    title: "Account Opening Experience",
    description:
      "Turning personal clients into business clients with a near-seamless account opening.",
    tags: ["Product Design", "UX", "Mobile"],
    pt: {
      title: "Abertura de Conta PJ",
      description: "Transformando clientes pessoa física em clientes PJ com uma abertura de conta quase sem atrito.",
    },
    year: "2025",
    image: "/cases/account-opening.webp",
    heroImage: "/cases/account-opening.webp",
  },
  {
    title: "PJ Onboarding",
    // Curto: fica numa linha só na página interna
    heroTitle: "PJ Onboarding",
    image: "/cases/pj-onboarding.jpg",
    heroImage: "/cases/pj-onboarding.jpg",
    description:
      "Turning a newly opened business account into an active one, with one-click setup steps.",
    tags: ["Product Design", "Onboarding", "Mobile"],
    pt: {
      title: "Onboarding PJ",
      heroTitle: "Onboarding PJ",
      description: "Transformando uma conta PJ recém-aberta em uma conta ativa, com passos de configuração em um clique.",
    },
    year: "2025",
  },
];
