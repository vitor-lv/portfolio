import type { CaseItem } from "./casesStorage";

export const CASES: CaseItem[] = [
  {
    title: "Investment Fund Marketplace",
    image: "/cases/investment-funds.jpg",
    heroImage: "/cases/investment-funds.jpg",
    heroCompare: {
      before: "/cases/funds-before.jpg",
      after: "/cases/funds-after.jpg",
      beforeAlt: "Before: the fund showcase as an endless list of 264 legal fund names",
      afterAlt: "After: curated suggestions titled by what each fund delivers, like Highest liquidity",
    },
    description:
      "Helping businesses discover, compare, and manage investment funds based on risk, returns, and liquidity.",
    tags: ["Product Design", "Investments", "Fintech"],
    pt: {
      title: "Vitrine de Fundos de Investimento",
      description: "Ajudando empresas a encontrar, comparar e acompanhar fundos de investimento com base em risco, rentabilidade e liquidez.",
    },
    year: "2026",
  },
  {
    title: "Business Account Onboarding",
    // Curto: fica numa linha só na página interna (o conteúdo interno não muda com o título do card)
    heroTitle: "PJ Onboarding",
    image: "/cases/pj-onboarding.jpg",
    heroImage: "/cases/pj-onboarding.jpg",
    description:
      "Helping businesses activate newly opened accounts with one-click setup steps.",
    tags: ["Product Design", "Onboarding", "Mobile"],
    pt: {
      title: "Onboarding PJ",
      heroTitle: "Onboarding PJ",
      description: "Ajudando empresas a ativar suas novas contas PJ com etapas de configuração em um clique.",
    },
    year: "2025",
  },
  {
    title: "Account Opening Experience",
    description:
      "Helping personal banking clients open a business account with minimal friction.",
    tags: ["Product Design", "UX", "Mobile"],
    pt: {
      title: "Abertura de Conta PJ",
      description: "Facilitando a abertura de contas PJ para clientes pessoa física, com menos etapas e atritos.",
    },
    year: "2025",
    image: "/cases/account-opening.webp",
    heroImage: "/cases/account-opening.webp",
  },
  {
    title: "Digital Scale",
    // Texto provisório: trocar pela descrição real do case
    description: "Full case study coming soon.",
    tags: ["Product Design"],
    pt: {
      title: "Digital Scale",
      description: "Case completo em breve.",
    },
    year: "2025",
    image: "/cases/digital-scale.webp",
  },
  {
    title: "Beyond Banking",
    description: "The bank that travels with you.",
    tags: ["Product Design", "Travel", "Mobile"],
    pt: {
      title: "Beyond Banking",
      description: "O banco que viaja com você.",
    },
    year: "2026",
    image: "/cases/beyond-banking.webp",
  },
];
