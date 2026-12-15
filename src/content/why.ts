import type { BenefitIconName } from "./home";
import type { SiteLocale } from "../lib/site";

interface Reason {
  id: string;
  icon: BenefitIconName;
  eyebrow: string;
  title: string;
  description: string;
  details: string;
}

interface ContrastSide {
  label: string;
  items: readonly string[];
}

interface WhyCopy {
  title: string;
  intro: string;
  contrast: {
    without: ContrastSide;
    with: ContrastSide;
  };
  details: string;
  back: string;
  backTitle: string;
  reasons: readonly Reason[];
}

export const whyContent = {
  "pt-BR": {
    title: "Por que a sua IA rende muito mais com o Tailor",
    intro:
      "IAs de código são rápidas, mas sozinhas operam no chute: pulam perguntas, misturam bibliotecas velhas, geram retrabalho e esquecem tudo amanhã. O Tailor transforma a IA que você já paga em um time de engenharia disciplinado.",
    contrast: {
      without: {
        label: "Prompt solto na IA",
        items: [
          "Chuta requisitos e entrega algo diferente do que você pensou",
          "Usa pacotes antigos, betas ou APIs da memória defasada",
          "Esquece decisões e padrões assim que o chat termina",
          "Diz “pronto” sem provar que cada regra realmente passou",
        ],
      },
      with: {
        label: "Com Tailor",
        items: [
          "Entrevista uma pergunta por vez e fecha critérios AC-1, AC-2…",
          "Só versões LTS/estáveis com skills oficiais auditadas",
          "Memória compacta em .tailor/ + retomada até em outra IA",
          "Revisão independente do git diff com provas reais e zero warnings",
        ],
      },
    },
    details: "Detalhes",
    back: "Voltar",
    backTitle: "Por baixo dos panos",
    reasons: [
      {
        id: "why-interview",
        icon: "conversation",
        eyebrow: "Zero retrabalho",
        title: "Entrevista objetiva antes da primeira linha",
        description:
          "Nada de escrever código em cima de suposições. O Tailor faz uma pergunta clara por vez, sempre traz uma recomendação e explica os impactos antes de você confirmar.",
        details:
          "Transforma regras e casos de borda em critérios de aceite observáveis (AC-1, AC-2…), reaproveita respostas já ditas sem repetir perguntas e adapta o tom ao seu perfil (leigo ou profissional) salvo em tailor-preferences.",
      },
      {
        id: "why-tiers",
        icon: "plan",
        eyebrow: "Mais assertivo, menos tokens",
        title: "Modelo forte planeja e revisa; execução roda em paralelo",
        description:
          "Em vez de queimar o modelo mais caro em cada arquivo — ou deixar um modelo fraco arquitetar tudo — o Tailor divide estratégia e execução na medida certa.",
        details:
          "A camada plan desenha a arquitetura, mapeia dependências e revisa o git diff real. A camada execute recebe tarefas curtas (briefings <= 4 KB) em modos agent, pair ou human, rodando lotes independentes em paralelo com checagem de integração.",
      },
      {
        id: "why-proof",
        icon: "evidence",
        eyebrow: "Prova, não palpite",
        title: "Cada regra combinada exige evidência concreta",
        description:
          "O trabalho só fecha quando cada critério combinado tem prova verificável — um teste automatizado que rodou ou uma conferência sua — junto de build sem nenhum warning.",
        details:
          "O registro ## Verification vincula cada AC-N ao teste nominal ou aprovação humana. Os portões rodam formatador, analisadores com warnings como erro, revisão de legibilidade contra o exemplar, OWASP, OSV-Scanner e Gitleaks.",
      },
      {
        id: "why-skills",
        icon: "layers",
        eyebrow: "Sempre atualizado",
        title: "Skills oficiais da versão estável, nunca chute de memória",
        description:
          "Chega de APIs obsoletas ou pacotes em beta. O Tailor busca a orientação oficial da versão LTS/estável atual e audita cada skill antes de trazê-la para o projeto.",
        details:
          "Três níveis rastreáveis: Nível 1 global curado (Tailor, Addy Osmani, Trail of Bits, Anthropic, Vercel, Emil Kowalski, Chrome) sob demanda; Nível 2 oficial com SOURCE.md e catálogo local reutilizável com SHA-256; Nível 3 com regras do seu negócio.",
      },
      {
        id: "why-memory",
        icon: "history",
        eyebrow: "Continuidade real",
        title: "Memória compacta no Git e retomada até em outra IA",
        description:
          "Bateu no limite do Claude Code ou fechou o notebook no meio de uma entrega? Continue exatamente de onde parou no Codex, Copilot, OpenCode ou Antigravity.",
        details:
          "A pasta .tailor/ versionada guarda project.md (<= 16 KB), índice de features, ADRs e bridges (AGENTS.md, CLAUDE.md, Copilot). O checkpoint local (<= 8 KB) salva entrevista, plano e tarefa ativa para retomada entre ferramentas na mesma máquina.",
      },
      {
        id: "why-craft",
        icon: "shield",
        eyebrow: "Sob medida e seguro",
        title: "Visual autoral, zero credenciais e caminho até produção",
        description:
          "Seu produto não sai com cara genérica de IA nem expõe senhas. Você aprova marca e telas antes de salvar e recebe CI limpo separado do guia de deploy.",
        details:
          "Aprova 3 direções de marca antes dos SVGs finais e passa por revisão visual anti-genérica em 4 breakpoints. Zero telemetria, nunca digita senhas, protege ações destrutivas com consentimento explícito e adota projetos legados sem reescrevê-los.",
      },
    ],
  },
  en: {
    title: "Why your AI delivers far better work with Tailor",
    intro:
      "AI coding tools are fast, but left on their own they guess: they skip questions, mix outdated libraries, cause rework, and forget everything tomorrow. Tailor turns the AI you already pay for into a disciplined engineering team.",
    contrast: {
      without: {
        label: "Raw AI prompting",
        items: [
          "Guesses requirements and builds something different from what you meant",
          "Picks stale packages, betas, or APIs from outdated model memory",
          "Forgets decisions and conventions as soon as the chat ends",
          "Says “done” without proving each agreed rule actually passes",
        ],
      },
      with: {
        label: "With Tailor",
        items: [
          "Interviews one question at a time and locks in AC-1, AC-2… criteria",
          "LTS/stable releases only, guided by audited official skills",
          "Compact .tailor/ Git memory + cross-tool resume on the same machine",
          "Independent git diff review with concrete proof and zero warnings",
        ],
      },
    },
    details: "Details",
    back: "Back",
    backTitle: "Under the hood",
    reasons: [
      {
        id: "why-interview",
        icon: "conversation",
        eyebrow: "Zero rework",
        title: "Clarify every rule before writing a single line",
        description:
          "Stop building on hidden assumptions. Tailor asks one clear question at a time, always includes a recommendation, and explains trade-offs before you confirm.",
        details:
          "Turns business rules and edge cases into observable acceptance criteria (AC-1, AC-2…), reuses answers you already gave without re-asking, and adapts depth to your profile (layperson or professional) saved in tailor-preferences.",
      },
      {
        id: "why-tiers",
        icon: "plan",
        eyebrow: "Sharper & token-smart",
        title: "Senior model plans and reviews; bounded tasks run in parallel",
        description:
          "Instead of burning top-tier tokens on every file — or letting a fast model guess the architecture — Tailor splits planning from parallel execution.",
        details:
          "The plan tier designs architecture, maps dependencies, and reviews the real git diff. The execute tier runs focused tasks (briefings <= 4 KB) in agent, pair, or human mode, executing independent batches in parallel with integration checks.",
      },
      {
        id: "why-proof",
        icon: "evidence",
        eyebrow: "Proof, not promises",
        title: "Every agreed rule requires concrete verification",
        description:
          "Work closes only when each requirement carries real proof — a named automated test that passed or your explicit check — alongside a zero-warning build.",
        details:
          "The ## Verification ledger binds every AC-N criterion to its named test or human verdict. Quality gates enforce formatting, analyzers with warnings as errors, exemplar readability review, OWASP checks, OSV-Scanner, and Gitleaks.",
      },
      {
        id: "why-skills",
        icon: "layers",
        eyebrow: "Never outdated",
        title: "Audited official skills, never stale model memory",
        description:
          "No deprecated APIs or preview packages sneaking into production. Tailor pulls official guidance for the current LTS/stable release and vets every skill first.",
        details:
          "Three auditable levels: Level 1 curated global skills (Tailor, Addy Osmani, Trail of Bits, Anthropic, Vercel, Emil Kowalski, Chrome) loaded on demand; Level 2 official tech skills with SOURCE.md and a local SHA-256 catalog; Level 3 business domain rules.",
      },
      {
        id: "why-memory",
        icon: "history",
        eyebrow: "True continuity",
        title: "Compact Git memory and resume across AI tools",
        description:
          "Hit a Claude Code usage cap or closed your laptop mid-feature? Pick up at the exact step in Codex, Copilot, OpenCode, or Antigravity without re-explaining your app.",
        details:
          "Versioned .tailor/ keeps project.md (<= 16 KB), feature index, ADRs, and tool bridges (AGENTS.md, CLAUDE.md, Copilot). Local checkpoint.json (<= 8 KB) tracks interview, plan, and active task across compatible tools on the same machine.",
      },
      {
        id: "why-craft",
        icon: "shield",
        eyebrow: "Tailored & safe",
        title: "Distinct design, zero secrets, clear path to production",
        description:
          "No cookie-cutter AI look and no leaked passwords. Approve brand directions and screens before saving, and ship with credential-free CI plus a deploy guide.",
        details:
          "Approves 3 logo directions before final SVGs and runs anti-generic visual reviews across 4 breakpoints. Zero telemetry, never handles credentials, guards destructive actions with explicit consent, and adopts legacy repos without rewriting them.",
      },
    ],
  },
  es: {
    title: "Por qué tu IA rinde mucho más con Tailor",
    intro:
      "Las IA de código son rápidas, pero solas improvisan: omiten preguntas, mezclan librerías antiguas, generan retrabajo y olvidan todo mañana. Tailor convierte la IA que ya pagas en un equipo de ingeniería disciplinado.",
    contrast: {
      without: {
        label: "Prompt suelto en la IA",
        items: [
          "Adivina requisitos y entrega algo distinto a lo que pediste",
          "Elige paquetes viejos, betas o APIs de memoria desactualizada",
          "Olvida decisiones y convenciones al cerrar el chat",
          "Dice “listo” sin demostrar que cada regla realmente funciona",
        ],
      },
      with: {
        label: "Con Tailor",
        items: [
          "Entrevista una pregunta por vez y fija criterios AC-1, AC-2…",
          "Solo versiones LTS/estables con skills oficiales auditadas",
          "Memoria compacta en .tailor/ + reanudación incluso en otra IA",
          "Revisión independiente del git diff con pruebas reales y cero avisos",
        ],
      },
    },
    details: "Detalles",
    back: "Volver",
    backTitle: "Bajo el capó",
    reasons: [
      {
        id: "why-interview",
        icon: "conversation",
        eyebrow: "Cero retrabajo",
        title: "Entrevista clara antes de escribir una sola línea",
        description:
          "Deja de programar sobre suposiciones. Tailor hace una pregunta precisa a la vez, siempre propone una recomendación y explica las consecuencias antes de confirmar.",
        details:
          "Convierte reglas y casos límite en criterios de aceptación observables (AC-1, AC-2…), reutiliza respuestas previas sin repetirlas y adapta el nivel técnico a tu perfil (no técnico o profesional) guardado en tailor-preferences.",
      },
      {
        id: "why-tiers",
        icon: "plan",
        eyebrow: "Más certero, menos tokens",
        title:
          "El modelo fuerte planifica y revisa; la ejecución corre en paralelo",
        description:
          "En lugar de gastar el modelo más caro en cada archivo — o dejar que uno ligero improvise la arquitectura — Tailor separa estrategia y ejecución.",
        details:
          "El nivel plan diseña la arquitectura, define dependencias y revisa el git diff real. El nivel execute ejecuta tareas acotadas (briefings <= 4 KB) en modo agent, pair o human, corriendo lotes independientes en paralelo con verificación de integración.",
      },
      {
        id: "why-proof",
        icon: "evidence",
        eyebrow: "Pruebas, no promesas",
        title: "Cada regla acordada exige evidencia verificable",
        description:
          "Nada se da por cerrado sin pruebas concretas: una prueba automatizada que pasó o tu validación explícita, además de una compilación limpia sin avisos.",
        details:
          "El registro ## Verification vincula cada AC-N con su prueba nominal o veredicto humano. Los controles ejecutan formateador, analizadores con avisos como error, revisión de legibilidad contra el ejemplar, OWASP, OSV-Scanner y Gitleaks.",
      },
      {
        id: "why-skills",
        icon: "layers",
        eyebrow: "Siempre al día",
        title: "Skills oficiales auditadas, nunca memoria obsoleta",
        description:
          "Sin APIs obsoletas ni paquetes en beta colándose en tu proyecto. Tailor consulta la documentación oficial de la versión LTS/estable y audita cada skill antes de usarla.",
        details:
          "Tres niveles auditables: Nivel 1 global curado (Tailor, Addy Osmani, Trail of Bits, Anthropic, Vercel, Emil Kowalski, Chrome) bajo demanda; Nivel 2 oficial con SOURCE.md y catálogo local con SHA-256; Nivel 3 con las reglas de tu negocio.",
      },
      {
        id: "why-memory",
        icon: "history",
        eyebrow: "Continuidad real",
        title: "Memoria compacta en Git y reanudación en otra IA",
        description:
          "¿Llegaste al límite de Claude Code o cerraste el portátil en mitad de una función? Retoma exactamente donde quedó en Codex, Copilot, OpenCode o Antigravity.",
        details:
          "La carpeta .tailor/ versionada guarda project.md (<= 16 KB), índice de funciones, ADRs y puentes (AGENTS.md, CLAUDE.md, Copilot). El checkpoint local (<= 8 KB) conserva entrevista, plan y tarea activa entre herramientas compatibles en el mismo equipo.",
      },
      {
        id: "why-craft",
        icon: "shield",
        eyebrow: "A medida y seguro",
        title: "Diseño propio, cero secretos y camino limpio a producción",
        description:
          "Sin aspecto genérico de IA ni contraseñas expuestas. Apruebas marca y pantallas antes de guardar y recibes CI sin credenciales separado de la guía de despliegue.",
        details:
          "Aprueba 3 direcciones de marca antes de los SVGs finales y pasa revisión visual anti-genérica en 4 breakpoints. Cero telemetría, nunca toca credenciales, exige permiso explícito en acciones destructivas y adopta proyectos existentes sin reescribirlos.",
      },
    ],
  },
} satisfies Record<SiteLocale, WhyCopy>;
