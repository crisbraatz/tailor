import type { SiteLocale } from "../lib/site";
import {
  demoShellCopy,
  featureScenario,
  type DemoCopy,
  type DemoGroup,
  type DemoScenario,
  type DemoScenarioCopy,
} from "./demo";
import { extraDemoScenarios } from "./demoCommands";

export type { DemoScenario };

export const demoCommandOrder: readonly DemoScenario[] = [
  "scaffold",
  "adopt",
  "feature",
  "change",
  "remove",
  "resume",
  "update-stack",
  "update-skills",
  "preferences",
  "status",
];

const scenarioSet = new Set<string>(demoCommandOrder);

export const isDemoScenario = (value: unknown): value is DemoScenario =>
  typeof value === "string" && scenarioSet.has(value);

export const demoIntroduction = {
  en: {
    title: "Try every Tailor command on Encore Festival",
    intro:
      "Switch between all 10 Tailor commands in one continuing project — from scaffolding Encore Festival and adding a waitlist to fixing bugs, resuming across AI tools, and auditing dependencies. Your choices change the plan, criteria, and artifacts.",
  },
  "pt-BR": {
    title: "Experimente cada comando do Tailor no Festival Encore",
    intro:
      "Navegue pelos 10 comandos do Tailor na mesma história — de criar o Festival Encore do zero e lançar a lista de espera até corrigir bugs, retomar em outra IA e atualizar a stack. Suas respostas mudam o plano, os critérios e os registros gerados.",
  },
  es: {
    title: "Prueba cada comando de Tailor en el Festival Encore",
    intro:
      "Alterna entre los 10 comandos de Tailor en un mismo proyecto — desde crear Festival Encore y añadir una lista de espera hasta corregir errores, retomar en otra IA y actualizar dependencias. Tus respuestas cambian el plan, los criterios y los registros.",
  },
} satisfies Record<SiteLocale, { title: string; intro: string }>;

const scaffoldContent: Record<SiteLocale, DemoScenarioCopy> = {
  en: {
    command: "tailor-new-project",
    group: "lifecycle",
    menuLabel: "Start a project — scaffold Encore Festival",
    summary:
      "Interviews on audience, access rules, LTS stack, brand, and delivery, then scaffolds a verified runnable repo + CI.",
    window: "Encore Festival · tailor-new-project",
    request:
      "/tailor-new-project Start Encore, an app for a music festival with multiple stages, live schedule, and limited-capacity shows.",
    confirmation: {
      id: "confirmation",
      title: "Interview summary",
      text: "Here is what we agreed for Encore Festival. Confirm these decisions so Tailor vets official Level 2 skills, writes ADRs, and scaffolds a verified runnable base.",
    },
    questions: [
      {
        text: "How should fans open Encore at the venue? I recommend a mobile-first site opened straight from a QR code with zero app-store friction.",
        choices: [
          {
            label: "Mobile web via QR (Recommended)",
            result: {
              stage: "implementation",
              text: "Platform · Responsive mobile web shell with Playwright viewport check at 390 px.",
            },
            decision:
              "Build a mobile-first responsive web app opened via QR code with automated phone viewport checks.",
          },
          {
            label: "Installable web app (PWA)",
            result: {
              stage: "implementation",
              text: "Platform · App manifest configured and offline schedule recorded for a follow-up feature.",
            },
            decision:
              "Configure an installable web app manifest and log offline schedule support in project memory.",
          },
        ],
      },
      {
        text: "How do fans enter limited-capacity sets? Defining this rule now seeds Encore’s Level 3 business skill.",
        choices: [
          {
            label: "Festival pass + set booking (Recommended)",
            result: {
              stage: "skills",
              text: "Level 3 business skill · Festival pass grants venue entry; each limited-capacity set requires its own reservation.",
            },
            decision:
              "Record that the festival pass admits venue entry while each limited set requires an individual reservation.",
          },
          {
            label: "Separate ticket per set",
            result: {
              stage: "skills",
              text: "Level 3 business skill · Each set sells its own ticket and tracks its own capacity limit.",
            },
            decision:
              "Record that every set manages its own individual ticket and capacity limit.",
          },
        ],
      },
      {
        text: "How should we structure the stack for a single festival team? I recommend one TypeScript full-stack app + PostgreSQL LTS to avoid extra network hops.",
        choices: [
          {
            label: "Single app + PostgreSQL (Recommended)",
            decision:
              "ADR 0001 · Use one TypeScript app with PostgreSQL LTS so screens and reservation transactions stay cohesive.",
            result: {
              stage: "plan",
              text: "ADR 0001 · Single web app owns pages and booking logic backed by PostgreSQL LTS.",
            },
          },
          {
            label: "Frontend + separate API + PostgreSQL",
            decision:
              "ADR 0001 · Separate TypeScript frontend and API backed by PostgreSQL LTS, with contract tests at the boundary.",
            result: {
              stage: "plan",
              text: "ADR 0001 · Separate frontend and API services with contract verification planned.",
            },
          },
        ],
      },
      {
        text: "Do you already have a brand (logo & colors), or should Tailor propose three lightweight logo directions before generating final SVGs?",
        choices: [
          {
            label: "Explore 3 logo directions (Recommended)",
            decision:
              "Two-phase brand approval: review 3 lightweight logo directions first, then generate final brand/encore-* SVGs.",
            result: {
              stage: "implementation",
              text: "brand/ · Approved direction turned into final light/dark SVGs and tokens in .tailor/design.md.",
            },
          },
          {
            label: "Bring our existing logo",
            decision:
              "Normalize existing logo files into brand/ and verify contrast on light and dark backgrounds in .tailor/design.md.",
            result: {
              stage: "implementation",
              text: "brand/ · Supplied artwork normalized and contrast-verified in .tailor/design.md.",
            },
          },
        ],
      },
      {
        text: "Which environments should CI and the deploy guide prepare? I recommend preview + production so the team can test on phones before launch.",
        choices: [
          {
            label: "Preview + production (Recommended)",
            result: {
              stage: "delivery",
              text: "Delivery · Credential-free validation CI + separate preview and production deploy guides in docs/deploy.md.",
            },
            decision:
              "Configure credential-free validation CI plus separate preview and production delivery guides.",
          },
          {
            label: "Local + production only",
            result: {
              stage: "delivery",
              text: "Delivery · Local parity checks, credential-free CI, and a single production guide in docs/deploy.md.",
            },
            decision:
              "Keep environments lean (local + production) with full local/CI validation parity.",
          },
        ],
      },
    ],
    preparation: [
      {
        id: "checkpoint",
        details: [
          ".tailor/session/checkpoint.json · Decisions saved after every answer (<= 8 KB); resumable across compatible AI tools.",
        ],
        title: "Decisions checkpointed",
        text: "Every answer is saved to the local checkpoint. If your laptop sleeps or quota runs out, tailor-resume-session picks up here.",
      },
      {
        id: "skills",
        details: [
          ".tailor/skills/tech/ · Official TypeScript & PostgreSQL LTS skills vetted for security and pinned in SOURCE.md.",
          ".tailor/skills/style/ · Formatter + zero-warning analyzer rules configured from technology owners.",
          ".tailor/skills/business/ · Encore admission, ticketing, and set-capacity rules created.",
        ],
        title: "Official Level 2 & business skills approved",
        text: "Tailor fetched official LTS guidance (never model memory), ran security vetting, and recorded Encore’s domain rules.",
      },
    ],
    plan: {
      id: "plan",
      details: [
        "Batch 1 · Write ADRs (.tailor/decisions/), .tailor/design.md, and repository bridges (AGENTS.md, CLAUDE.md, Copilot).",
        "Batch 2 · Scaffold runnable app shell, zero-warning analyzers, startup smoke test, OSV-Scanner/Gitleaks hook, and CI.",
      ],
      title: "Plan",
      text: "The planning tier scopes the runnable foundation, quality gates, and delivery setup in ordered batches — keeping features for tailor-add-feature.",
    },
    stages: [
      {
        id: "implementation",
        title: "Runnable foundation scaffolded",
        text: "The execute tier creates the clean app shell, brand tokens, strict formatters, zero-warning analyzers, and tool bridges.",
      },
      {
        id: "delivery",
        details: [
          ".github/workflows/ci.yml · Pinned actions, clean lockfile install, lint, build, smoke test — zero deploy credentials.",
          "docs/deploy.md & docs/repository.md · Step-by-step hosting, secrets, and branch-protection guides.",
        ],
        title: "Credential-free CI & deploy guide",
        text: "Validation CI runs without any production secrets. A separate deploy guide explains what the team configures in its own account.",
      },
      {
        id: "checks",
        details: [
          "Clean install · Lockfile install, formatter, zero-warning build, startup smoke test, OSV-Scanner, and Gitleaks all passed.",
        ],
        title: "First-run CI parity verified",
        text: "Tailor ran the exact same checks locally that CI will enforce: clean install, zero-warning build, smoke test, and security scanners.",
      },
      {
        id: "save",
        details: [
          ".tailor/project.md · Compact memory (<= 16 KB) with business goal, stack, ADRs, and delivery.",
          "Next command · tailor-add-feature — Build Encore’s live schedule or waitlist with verified criteria.",
        ],
        title: "Save",
        text: "The runnable scaffold, ADRs, skills, and project memory are committed cleanly. Encore is ready for its first feature.",
      },
    ],
    saved: "Project foundation saved",
    output: "chore: scaffold Encore Festival",
    evidence: {
      title: "How Tailor verifies a brand-new project",
      expectation: "First-run CI parity",
      criterion:
        "Clean lockfile install, zero-warning build, and passing startup smoke test.",
      method: "Automated scaffold verification + scanners",
      proof: "format · lint · build · smoke test · OSV-Scanner · Gitleaks",
      verdict: "Ready for features",
      result: "Passed · .tailor/ memory, ADRs, and bridges committed",
    },
  },
  "pt-BR": {
    command: "tailor-new-project",
    group: "lifecycle",
    menuLabel: "Criar projeto — base do Festival Encore",
    summary:
      "Entrevista público, regras de acesso, stack LTS, marca e entrega; gera base executável, ADRs, CI sem credenciais e guia de deploy.",
    window: "Festival Encore · tailor-new-project",
    request:
      "/tailor-new-project Crie o Encore, um app para um festival de música com vários palcos, programação ao vivo e shows com lotação limitada.",
    confirmation: {
      id: "confirmation",
      title: "Resumo da entrevista",
      text: "Veja o que combinamos para o Festival Encore. Confirme para o Tailor auditar as skills oficiais Nível 2, gravar os ADRs e gerar uma base executável já verificada.",
    },
    questions: [
      {
        text: "Como o público vai abrir o Encore no festival? Recomendo um site mobile que abra direto por QR code, sem fricção de loja de aplicativos.",
        choices: [
          {
            label: "Site mobile por QR (Recomendado)",
            result: {
              stage: "implementation",
              text: "Plataforma · Base web responsiva com teste Playwright validando abertura em 390 px.",
            },
            decision:
              "Construir site web responsivo mobile-first aberto por QR code com testes em tela de celular.",
          },
          {
            label: "App web instalável (PWA)",
            result: {
              stage: "implementation",
              text: "Plataforma · Manifesto PWA configurado e programação offline registrada para feature futura.",
            },
            decision:
              "Configurar manifesto de app web instalável e registrar suporte offline na memória do projeto.",
          },
        ],
      },
      {
        text: "Como o público entra nos shows de lotação limitada? Definir essa regra agora já cria a skill de negócio Nível 3 do Encore.",
        choices: [
          {
            label: "Passe + reserva por show (Recomendado)",
            result: {
              stage: "skills",
              text: "Skill Nível 3 (negócio) · O passe dá entrada ao festival; cada show limitado exige reserva individual.",
            },
            decision:
              "Registrar que o passe libera acesso ao festival e cada show limitado exige reserva individual.",
          },
          {
            label: "Ingresso separado por show",
            result: {
              stage: "skills",
              text: "Skill Nível 3 (negócio) · Cada show vende seu próprio ingresso e controla sua lotação.",
            },
            decision:
              "Registrar que cada show possui ingresso e controle de capacidade próprios.",
          },
        ],
      },
      {
        text: "Como estruturamos a stack para um único time? Recomendo um app TypeScript + PostgreSQL LTS para manter telas e transações coesas.",
        choices: [
          {
            label: "App único + PostgreSQL (Recomendado)",
            decision:
              "ADR 0001 · Um app TypeScript com PostgreSQL LTS reunindo páginas e regras de reserva.",
            result: {
              stage: "plan",
              text: "ADR 0001 · App único concentra telas e lógica de reserva sobre PostgreSQL LTS.",
            },
          },
          {
            label: "Frontend + API separada + PostgreSQL",
            decision:
              "ADR 0001 · Frontend TypeScript e API separados com PostgreSQL LTS e testes de contrato na fronteira.",
            result: {
              stage: "plan",
              text: "ADR 0001 · Frontend e API separados com teste de contrato planejado na fronteira.",
            },
          },
        ],
      },
      {
        text: "O festival já tem marca (logo e cores) ou prefere que o Tailor proponha 3 direções leves antes de gerar os SVGs finais?",
        choices: [
          {
            label: "Explorar 3 direções de logo (Recomendado)",
            decision:
              "Aprovação em duas fases: revisar 3 opções leves primeiro e só então gerar os SVGs finais em brand/.",
            result: {
              stage: "implementation",
              text: "brand/ · Direção aprovada convertida em SVGs finais claro/escuro e tokens em .tailor/design.md.",
            },
          },
          {
            label: "Trazer nosso logo existente",
            decision:
              "Normalizar a marca existente em brand/ e validar contraste claro/escuro em .tailor/design.md.",
            result: {
              stage: "implementation",
              text: "brand/ · Arte fornecida normalizada e conferida em temas claro e escuro em .tailor/design.md.",
            },
          },
        ],
      },
      {
        text: "Quais ambientes o CI e o guia de publicação devem preparar? Recomendo prévia + produção para o time testar no celular antes de lançar.",
        choices: [
          {
            label: "Prévia + produção (Recomendado)",
            result: {
              stage: "delivery",
              text: "Entrega · CI de validação sem credenciais + guias separados de prévia e produção em docs/deploy.md.",
            },
            decision:
              "Configurar CI sem credenciais e guias separados de entrega para prévia e produção.",
          },
          {
            label: "Local + só produção",
            result: {
              stage: "delivery",
              text: "Entrega · Paridade local/CI sem credenciais e guia único de produção em docs/deploy.md.",
            },
            decision:
              "Manter ambientes enxutos (local + produção) com paridade total de validação.",
          },
        ],
      },
    ],
    preparation: [
      {
        id: "checkpoint",
        details: [
          ".tailor/session/checkpoint.json · Decisões salvas a cada resposta (<= 8 KB); retomável em outra ferramenta compatível.",
        ],
        title: "Decisões gravadas em checkpoint",
        text: "Cada resposta fica salva localmente. Se a sessão cair ou a cota acabar, tailor-resume-session continua daqui.",
      },
      {
        id: "skills",
        details: [
          ".tailor/skills/tech/ · Skills oficiais TypeScript e PostgreSQL LTS auditadas e pinadas em SOURCE.md.",
          ".tailor/skills/style/ · Formatador e analisadores com warnings como erro configurados a partir dos mantenedores.",
          ".tailor/skills/business/ · Regras de acesso, ingressos e lotação do Encore criadas.",
        ],
        title: "Skills oficiais Nível 2 e de negócio aprovadas",
        text: "O Tailor buscou orientações oficiais LTS (nunca memória do modelo), passou a auditoria de segurança e gravou as regras do festival.",
      },
    ],
    plan: {
      id: "plan",
      details: [
        "Lote 1 · Gravar ADRs (.tailor/decisions/), .tailor/design.md e bridges (AGENTS.md, CLAUDE.md, Copilot).",
        "Lote 2 · Montar base executável, analisadores zero-warning, teste de inicialização, hooks OSV-Scanner/Gitleaks e CI.",
      ],
      title: "Plano",
      text: "A camada de planejamento organiza a base executável, os portões de qualidade e a entrega em lotes — deixando as features para tailor-add-feature.",
    },
    stages: [
      {
        id: "implementation",
        title: "Base executável criada",
        text: "A camada de execução cria a estrutura limpa do app, tokens visuais, formatadores, analisadores sem warnings e bridges das IAs.",
      },
      {
        id: "delivery",
        details: [
          ".github/workflows/ci.yml · Actions pinadas, instalação limpa pelo lockfile, lint, build e smoke test — zero segredos.",
          "docs/deploy.md e docs/repository.md · Passo a passo de hospedagem, segredos e proteção de branch.",
        ],
        title: "CI sem credenciais e guia de deploy",
        text: "O CI valida o código sem tocar em senhas de produção. Um guia separado orienta a publicação na conta da equipe.",
      },
      {
        id: "checks",
        details: [
          "Instalação limpa · Lockfile, formatador, build sem warnings, smoke test, OSV-Scanner e Gitleaks aprovados.",
        ],
        title: "Paridade de CI verificada na largada",
        text: "O Tailor rodou localmente as mesmas verificações que o CI vai cobrar: instalação limpa, build sem avisos, teste inicial e scanners.",
      },
      {
        id: "save",
        details: [
          ".tailor/project.md · Memória compacta (<= 16 KB) com negócio, stack, ADRs e entrega.",
          "Próximo comando · tailor-add-feature — Construir a programação ou a lista de espera com critérios verificados.",
        ],
        title: "Salvamento",
        text: "Base executável, ADRs, skills e memória do projeto salvos em commit limpo. O Encore está pronto para a primeira feature.",
      },
    ],
    saved: "Base do projeto salva",
    output: "chore: scaffold Encore Festival",
    evidence: {
      title: "Como o Tailor valida um projeto recém-criado",
      expectation: "Paridade de CI desde o dia 1",
      criterion:
        "Instalação limpa pelo lockfile, build sem warnings e smoke test verde.",
      method: "Verificação automatizada + scanners",
      proof: "format · lint · build · smoke test · OSV-Scanner · Gitleaks",
      verdict: "Pronto para features",
      result: "Aprovado · memória .tailor/, ADRs e bridges commitados",
    },
  },
  es: {
    command: "tailor-new-project",
    group: "lifecycle",
    menuLabel: "Crear proyecto — base del Festival Encore",
    summary:
      "Entrevista público, reglas de acceso, stack LTS, marca y entrega; genera base ejecutable, ADRs, CI sin credenciales y guía de despliegue.",
    window: "Festival Encore · tailor-new-project",
    request:
      "/tailor-new-project Crea Encore, una app para un festival de música con varios escenarios, programa en directo y conciertos de aforo limitado.",
    confirmation: {
      id: "confirmation",
      title: "Resumen de la entrevista",
      text: "Esto es lo acordado para Festival Encore. Confirma para auditar skills oficiales Nivel 2, escribir los ADRs y crear una base ejecutable verificada.",
    },
    questions: [
      {
        text: "¿Cómo abrirá el público Encore en el recinto? Recomiendo una web móvil accesible por QR sin fricción de tiendas de apps.",
        choices: [
          {
            label: "Web móvil por QR (Recomendado)",
            result: {
              stage: "implementation",
              text: "Plataforma · Base web adaptable con prueba Playwright validando apertura en 390 px.",
            },
            decision:
              "Crear una web móvil adaptable accesible por código QR con pruebas en pantalla móvil.",
          },
          {
            label: "App web instalable (PWA)",
            result: {
              stage: "implementation",
              text: "Plataforma · Manifiesto PWA configurado y programa sin conexión anotado para una función futura.",
            },
            decision:
              "Configurar manifiesto PWA y registrar el soporte sin conexión en la memoria del proyecto.",
          },
        ],
      },
      {
        text: "¿Cómo entra el público a los conciertos de aforo limitado? Definir esta regla crea la skill de negocio Nivel 3 de Encore.",
        choices: [
          {
            label: "Pase + reserva por concierto (Recomendado)",
            result: {
              stage: "skills",
              text: "Skill Nivel 3 (negocio) · El pase da acceso al festival; cada concierto limitado requiere reserva propia.",
            },
            decision:
              "Registrar que el pase da entrada al recinto y cada concierto limitado exige reserva individual.",
          },
          {
            label: "Entrada individual por concierto",
            result: {
              stage: "skills",
              text: "Skill Nivel 3 (negocio) · Cada concierto vende su entrada y controla su propio aforo.",
            },
            decision:
              "Registrar que cada concierto gestiona su propia entrada y límite de aforo.",
          },
        ],
      },
      {
        text: "¿Cómo estructuramos el stack para un solo equipo? Recomiendo una app TypeScript + PostgreSQL LTS para mantener pantallas y transacciones unidas.",
        choices: [
          {
            label: "App única + PostgreSQL (Recomendado)",
            decision:
              "ADR 0001 · Una app TypeScript con PostgreSQL LTS que reúne vistas y reservas.",
            result: {
              stage: "plan",
              text: "ADR 0001 · Una sola app web gestiona pantallas y reservas sobre PostgreSQL LTS.",
            },
          },
          {
            label: "Frontend + API separada + PostgreSQL",
            decision:
              "ADR 0001 · Frontend TypeScript y API separados con PostgreSQL LTS y pruebas de contrato.",
            result: {
              stage: "plan",
              text: "ADR 0001 · Frontend y API separados con verificación de contrato planificada.",
            },
          },
        ],
      },
      {
        text: "¿Ya tienen marca (logo y colores) o prefieres que Tailor proponga 3 direcciones ligeras antes de generar los SVGs finales?",
        choices: [
          {
            label: "Explorar 3 direcciones (Recomendado)",
            decision:
              "Aprobación en dos fases: revisar 3 propuestas ligeras primero y luego generar los SVGs finales en brand/.",
            result: {
              stage: "implementation",
              text: "brand/ · Dirección aprobada convertida en SVGs claro/oscuro y tokens en .tailor/design.md.",
            },
          },
          {
            label: "Traer nuestro logo actual",
            decision:
              "Normalizar el logo existente en brand/ y comprobar contraste claro/oscuro en .tailor/design.md.",
            result: {
              stage: "implementation",
              text: "brand/ · Arte suministrado normalizado y verificado en .tailor/design.md.",
            },
          },
        ],
      },
      {
        text: "¿Qué entornos deben preparar CI y la guía de despliegue? Recomiendo vista previa + producción para probar en móviles antes de lanzar.",
        choices: [
          {
            label: "Vista previa + producción (Recomendado)",
            result: {
              stage: "delivery",
              text: "Entrega · CI sin credenciales + guías separadas de vista previa y producción en docs/deploy.md.",
            },
            decision:
              "Configurar CI sin credenciales y guías separadas para vista previa y producción.",
          },
          {
            label: "Local + solo producción",
            result: {
              stage: "delivery",
              text: "Entrega · Paridad local/CI sin credenciales y guía única de producción en docs/deploy.md.",
            },
            decision:
              "Mantener entornos ligeros (local + producción) con paridad completa de validación.",
          },
        ],
      },
    ],
    preparation: [
      {
        id: "checkpoint",
        details: [
          ".tailor/session/checkpoint.json · Decisiones guardadas tras cada respuesta (<= 8 KB); retomable en otra IA compatible.",
        ],
        title: "Decisiones guardadas en checkpoint",
        text: "Cada respuesta queda guardada en local. Si se interrumpe la sesión, tailor-resume-session retoma desde aquí.",
      },
      {
        id: "skills",
        details: [
          ".tailor/skills/tech/ · Skills oficiales TypeScript y PostgreSQL LTS auditadas y fijadas en SOURCE.md.",
          ".tailor/skills/style/ · Formateador y analizadores sin avisos tomados de los mantenedores.",
          ".tailor/skills/business/ · Reglas de acceso, entradas y aforo de Encore creadas.",
        ],
        title: "Skills oficiales Nivel 2 y de negocio aprobadas",
        text: "Tailor obtuvo guías oficiales LTS (nunca memoria del modelo), auditó seguridad y guardó las reglas del festival.",
      },
    ],
    plan: {
      id: "plan",
      details: [
        "Lote 1 · Escribir ADRs (.tailor/decisions/), .tailor/design.md y puentes (AGENTS.md, CLAUDE.md, Copilot).",
        "Lote 2 · Crear base ejecutable, analizadores sin avisos, prueba inicial, hooks OSV-Scanner/Gitleaks y CI.",
      ],
      title: "Plan",
      text: "El nivel plan divide la base ejecutable, controles y entrega en lotes claros, dejando las funciones para tailor-add-feature.",
    },
    stages: [
      {
        id: "implementation",
        title: "Base ejecutable creada",
        text: "El nivel execute crea la estructura limpia, tokens de diseño, formateadores, analizadores sin avisos y puentes.",
      },
      {
        id: "delivery",
        details: [
          ".github/workflows/ci.yml · Actions fijadas, instalación limpia desde lockfile, lint, build y smoke test — sin secretos.",
          "docs/deploy.md y docs/repository.md · Guías paso a paso de alojamiento, secretos y protección de ramas.",
        ],
        title: "CI sin credenciales y guía de despliegue",
        text: "La validación CI corre sin secretos de producción. Una guía separada indica al equipo cómo publicar en su propia cuenta.",
      },
      {
        id: "checks",
        details: [
          "Instalación limpia · Lockfile, formateador, compilación sin avisos, smoke test, OSV-Scanner y Gitleaks aprobados.",
        ],
        title: "Paridad de CI verificada desde el inicio",
        text: "Tailor ejecutó en local exactamente las mismas comprobaciones que exigirá CI.",
      },
      {
        id: "save",
        details: [
          ".tailor/project.md · Memoria compacta (<= 16 KB) con negocio, stack, ADRs y entrega.",
          "Siguiente comando · tailor-add-feature — Crear el programa o la lista de espera con criterios verificados.",
        ],
        title: "Guardado",
        text: "Base ejecutable, ADRs, skills y memoria guardados en un commit limpio. Encore queda listo para su primera función.",
      },
    ],
    saved: "Base del proyecto guardada",
    output: "chore: scaffold Encore Festival",
    evidence: {
      title: "Cómo verifica Tailor un proyecto nuevo",
      expectation: "Paridad de CI desde el día 1",
      criterion:
        "Instalación limpia desde lockfile, compilación sin avisos y prueba inicial verde.",
      method: "Verificación automatizada + escáneres",
      proof: "format · lint · build · smoke test · OSV-Scanner · Gitleaks",
      verdict: "Listo para funciones",
      result: "Aprobado · memoria .tailor/, ADRs y puentes guardados",
    },
  },
};

export function getDemo(locale: SiteLocale, scenario: DemoScenario): DemoCopy {
  const shell = demoShellCopy[locale];
  const scenarioCopy =
    scenario === "scaffold"
      ? scaffoldContent[locale]
      : scenario === "feature"
        ? featureScenario[locale]
        : extraDemoScenarios[locale][scenario];

  return { ...shell, ...scenarioCopy };
}

export interface DemoMenuGroup {
  id: DemoGroup;
  label: string;
  items: readonly {
    id: DemoScenario;
    command: string;
    label: string;
    summary: string;
  }[];
}

export function getDemoMenu(locale: SiteLocale): readonly DemoMenuGroup[] {
  const shell = demoShellCopy[locale];
  const groupOrder: readonly DemoGroup[] = [
    "lifecycle",
    "features",
    "maintenance",
  ];

  return groupOrder.map((groupId) => ({
    id: groupId,
    label: shell.groups[groupId],
    items: demoCommandOrder
      .map((id) => ({ id, copy: getDemo(locale, id) }))
      .filter(({ copy }) => copy.group === groupId)
      .map(({ id, copy }) => ({
        id,
        command: copy.command,
        label: copy.menuLabel,
        summary: copy.summary,
      })),
  }));
}
