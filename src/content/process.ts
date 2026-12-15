import type { BenefitIconName } from "./home";
import type { DemoScenario } from "./demo";
import type { SiteLocale } from "../lib/site";
import { extraProcessWorkflows } from "./processCommands";

export type Skill = "global" | "technology" | "business";
type CoreScenario = "feature" | "scaffold";
type ExampleTerm = "input" | "evidence" | "output";

export interface Step {
  icon: BenefitIconName;
  title: string;
  body: string;
  details: string;
  skills: readonly Skill[];
}

export interface ProcessExample {
  title: string;
  entries: Record<ExampleTerm, { label: string; value: string }>;
}

interface ArchitectureCard {
  id: string;
  icon: BenefitIconName;
  eyebrow: string;
  title: string;
  body: string;
  details: string;
}

interface BaseProcessCopy {
  label: string;
  title: string;
  intro: string;
  detailsLabel: string;
  backLabel: string;
  backTitle: string;
  flows: Record<CoreScenario, readonly Step[]>;
  examples: Record<CoreScenario, ProcessExample>;
  skillsTitle: string;
  skillsIntro: string;
  skills: Record<Skill, string>;
  architecture: readonly ArchitectureCard[];
  docs: string;
}

export interface ProcessCopy extends Omit<
  BaseProcessCopy,
  "flows" | "examples"
> {
  flows: Record<DemoScenario, readonly Step[]>;
  examples: Record<DemoScenario, ProcessExample>;
}

const baseProcessContent: Record<SiteLocale, BaseProcessCopy> = {
  en: {
    label: "Choose a command workflow",
    title: "How Tailor builds with you",
    intro:
      "Describe what you want, agree on what should happen, and see the evidence that it works. Pick any of the 10 Tailor commands to trace its step-by-step workflow from top to bottom.",
    detailsLabel: "Details",
    backLabel: "Back",
    backTitle: "Technical details",
    flows: {
      scaffold: [
        {
          icon: "conversation",
          title: "Describe your idea",
          body: "Tell Tailor who it’s for and what you want them to be able to do. You can use your own words.",
          details:
            "Tailor asks who will use the software, what they need, and where it should run. Expected usage helps size the architecture without over-engineering.",
          skills: ["global"],
        },
        {
          icon: "design",
          title: "Choose a starting point",
          body: "Tailor asks one question at a time. For a festival, you might choose a site people can open on their phones.",
          details:
            "You approve the platform, LTS/stable technologies, brand direction (3 lightweight options before final SVGs), and delivery. Tailor proposes official technology guidance.",
          skills: ["global", "technology"],
        },
        {
          icon: "plan",
          title: "Approve the plan",
          body: "Tailor explains what it will set up and checks that you agree. If you have a logo or an example you like, share it here.",
          details:
            "The plan tier separates startup, automated checks, and delivery work into verifiable tasks with explicit dependencies, recording architectural decisions in ADRs.",
          skills: ["global", "business"],
        },
        {
          icon: "build",
          title: "Get a project you can open",
          body: "Tailor prepares the files and tells you how to open the project on your computer.",
          details:
            "Tailor sets up a runnable project, style checks, tests, and automated validation. Deployment gets a separate workflow and step-by-step guide.",
          skills: ["technology"],
        },
        {
          icon: "test",
          title: "Check that it runs",
          body: "Tailor tests whether the project starts. Ask it to show how you can check the result yourself.",
          details:
            "Verifies a clean install from the lockfile, build with warnings treated as errors, and the smoke test. CI runs the same validation independently of deploy credentials.",
          skills: ["global", "technology"],
        },
        {
          icon: "output",
          title: "Ask for your first feature",
          body: "The project keeps your decisions. Next time, ask for something people can do in it, like booking a spot at a show.",
          details:
            "Git records the scaffold under the configured branch policy. Compact .tailor/ memory and skills give the next session immediate context.",
          skills: ["business"],
        },
      ],
      feature: [
        {
          icon: "change",
          title: "Say what you want to add",
          body: "For example, ask for a waitlist for a sold-out show. Tailor reads the project and uses the decisions you’ve already made.",
          details:
            "Tailor reads the recent-first feature index, affected code, and project rules. It acquires a session lock and checkpoints every answer and task for cross-tool resume.",
          skills: ["global", "business"],
        },
        {
          icon: "conversation",
          title: "Decide what happens",
          body: "What should visitors see when they join? Who gets an offer if a spot opens? Tailor walks you through each choice.",
          details:
            "The interview records observable Given/When/Then criteria (AC-1, AC-2…) and edge cases. You approve the summary before planning breaks down the change.",
          skills: ["global", "business"],
        },
        {
          icon: "plan",
          title: "Agree on how you’ll check it",
          body: "Try this example: after a cancellation, the first person in line should get the offer.",
          details:
            "The plan tier defines bounded tasks with explicit dependencies and acceptance criteria, assigning agent, pair, or human mode so your involvement is clear upfront.",
          skills: ["global", "technology"],
        },
        {
          icon: "build",
          title: "Let Tailor build it",
          body: "Tailor breaks down the work, then connects the new behavior to the rest of the project.",
          details:
            "The execute tier works in dependency order with focused briefings (<= 4 KB) and project skills. Compatible tools run independent tasks in parallel and verify integration.",
          skills: ["technology", "business"],
        },
        {
          icon: "evidence",
          title: "See what passed",
          body: "Tailor tests the rules you agreed on. If you’ve asked to review the screens, you can try them before saving.",
          details:
            "An independent plan-tier review inspects the real git diff and gate outputs. Every AC-N requires a passing named test or explicit human check in ## Verification.",
          skills: ["global", "technology", "business"],
        },
        {
          icon: "history",
          title: "Keep building from there",
          body: "The project keeps what changed and how it was checked, ready for your next idea.",
          details:
            "After required checks and approvals, Tailor updates the feature record and compact project memory, then commits on the configured branch or work branch.",
          skills: ["business"],
        },
      ],
    },
    examples: {
      scaffold: {
        title: "How you know the project opens",
        entries: {
          input: {
            label: "Input",
            value:
              "Start a festival website that people can open on their phones. You approve the platform and how it will be delivered.",
          },
          evidence: {
            label: "Evidence",
            value:
              "An automated startup test opens the site. The build also passes from a clean installation using the locked dependencies.",
          },
          output: {
            label: "Output",
            value:
              "A runnable project you can try, the same checks locally and in CI, and a guide for publishing it when you’re ready.",
          },
        },
      },
      feature: {
        title: "How the waitlist proves it sends one offer",
        entries: {
          input: {
            label: "Input",
            value:
              "Agree that if the same cancellation arrives twice, the waitlist must make just one offer. This is acceptance criterion AC-1.",
          },
          evidence: {
            label: "Evidence",
            value:
              "The integration test “creates one offer for a duplicate cancellation” runs the scenario and passes.",
          },
          output: {
            label: "Output",
            value:
              "The waitlist is ready to try. The project records that AC-1 passed and points to the exact test.",
          },
        },
      },
    },
    skillsTitle: "Architecture and skills behind every step",
    skillsIntro:
      "Tailor separates planning from execution and loads the right instructions on demand — so your AI stays sharp without drowning in irrelevant context.",
    skills: {
      global: "Global skills",
      technology: "Technology & style skills",
      business: "Business skills",
    },
    architecture: [
      {
        id: "arch-tiers",
        icon: "plan",
        eyebrow: "Two-tier execution",
        title: "Plan big, execute small",
        body: "One senior planning model understands the whole goal and reviews the final result, while focused workers execute bounded tasks in dependency order.",
        details:
          "Plans declare task dependencies and agent, pair, or human modes. Compatible hosts run independent batches in parallel with integration checkpoints, while a plan-tier reviewer audits the actual git diff independently before saving.",
      },
      {
        id: "arch-global",
        icon: "layers",
        eyebrow: "Level 1",
        title: "Global skills",
        body: "Curated engineering, security, accessibility, and design practices shipped with Tailor and loaded only for the step that needs them.",
        details:
          "Includes Tailor-authored skills (OWASP, data modeling, resilience, testing, CLI, modern web) plus unmodified vendored groups from Addy Osmani, Trail of Bits, Anthropic, Vercel, Emil Kowalski, and Chrome — pinned in vendor.lock so unused platforms cost zero tokens.",
      },
      {
        id: "arch-tech",
        icon: "design",
        eyebrow: "Level 2",
        title: "Technology & style skills",
        body: "Official guidance for your exact LTS/stable stack, paired with strict formatting, zero-warning analyzers, and your project’s code exemplar.",
        details:
          "Sourced strictly from each technology owner or live official docs — never model memory — vetted for security and recorded in SOURCE.md. Open-license tech skills can be reused across projects through an opt-in local catalog with SHA-256 verification.",
      },
      {
        id: "arch-business",
        icon: "conversation",
        eyebrow: "Level 3",
        title: "Business skills",
        body: "Your product’s glossary, business rules, and domain entities live right beside the code so future changes stay faithful to the product.",
        details:
          "Generated from your interview in .tailor/skills/business/ and kept in sync by every add, change, or remove command alongside project.md (<= 16 KB), feature specs, and tool bridges (AGENTS.md, CLAUDE.md, Copilot).",
      },
    ],
    docs: "Read the technical reference for skills and architecture",
  },
  "pt-BR": {
    label: "Escolha o fluxo de um comando",
    title: "Como o Tailor constrói com você",
    intro:
      "Conte o que quer, combine o que deve acontecer e veja como o Tailor comprova que funciona. Escolha qualquer um dos 10 comandos do Tailor para acompanhar o fluxo passo a passo.",
    detailsLabel: "Detalhes",
    backLabel: "Voltar",
    backTitle: "Detalhes técnicos",
    flows: {
      scaffold: [
        {
          icon: "conversation",
          title: "Conte o que quer criar",
          body: "Diga quem vai usar e o que essas pessoas precisam fazer. Pode falar com suas próprias palavras.",
          details:
            "O Tailor pergunta quem vai usar o software, do que essas pessoas precisam e onde o projeto deve rodar. A estimativa de uso dimensiona a arquitetura sem exagero.",
          skills: ["global"],
        },
        {
          icon: "design",
          title: "Escolha por onde começar",
          body: "O Tailor pergunta uma coisa por vez. Para um festival, você pode escolher um site que o público abre pelo celular.",
          details:
            "Você aprova plataforma, tecnologias LTS/estáveis, direção de marca (3 opções leves antes dos SVGs finais) e entrega. O Tailor propõe as orientações oficiais de cada tecnologia.",
          skills: ["global", "technology"],
        },
        {
          icon: "plan",
          title: "Confira o plano",
          body: "O Tailor explica o que vai preparar e pede sua confirmação. Se você já tem uma marca ou um exemplo de que gosta, pode mostrar.",
          details:
            "O nível plan separa inicialização, verificações automáticas e entrega em tarefas verificáveis com dependências explícitas, registrando escolhas de arquitetura em ADRs.",
          skills: ["global", "business"],
        },
        {
          icon: "build",
          title: "Receba um projeto que já abre",
          body: "O Tailor prepara os arquivos e mostra como abrir o projeto no seu computador.",
          details:
            "O Tailor prepara a estrutura executável, verificações de estilo, testes e validação automática do código. A publicação ganha seu próprio fluxo e guia passo a passo.",
          skills: ["technology"],
        },
        {
          icon: "test",
          title: "Veja se a base funciona",
          body: "O Tailor testa se o projeto abre. Você pode pedir para ele mostrar como conferir o resultado.",
          details:
            "Verifica a instalação limpa pelo lockfile, o build com avisos tratados como erros e o teste de inicialização. O CI roda as mesmas validações sem credenciais de deploy.",
          skills: ["global", "technology"],
        },
        {
          icon: "output",
          title: "Peça sua primeira funcionalidade",
          body: "O projeto guarda suas decisões. Na próxima conversa, você pode pedir algo que o público já consiga fazer, como reservar uma vaga.",
          details:
            "O Git registra a base conforme a política de branches do projeto. A memória compacta em .tailor/ e as skills dão contexto imediato para a próxima sessão.",
          skills: ["business"],
        },
      ],
      feature: [
        {
          icon: "change",
          title: "Diga o que quer acrescentar",
          body: "Peça, por exemplo, uma lista de espera para um show lotado. O Tailor lê o projeto e aproveita o que você já decidiu.",
          details:
            "O Tailor consulta o índice de funcionalidades mais recentes, o código afetado e as regras do projeto. Cria o lock da sessão e salva checkpoint a cada resposta e tarefa.",
          skills: ["global", "business"],
        },
        {
          icon: "conversation",
          title: "Decida o que deve acontecer",
          body: "O que a pessoa vê quando entra na fila? Quem recebe a oferta quando abre uma vaga? O Tailor orienta cada escolha.",
          details:
            "A entrevista registra critérios observáveis Dado/Quando/Então (AC-1, AC-2…) e casos de borda. Você aprova o resumo antes de o planejamento quebrar a mudança.",
          skills: ["global", "business"],
        },
        {
          icon: "plan",
          title: "Combine como conferir",
          body: "Um exemplo: depois de um cancelamento, o primeiro da fila deve receber a oferta.",
          details:
            "O nível plan define tarefas com escopo, dependências explícitas e critérios de aceite, marcando o modo agent, pair ou human para deixar claro onde você participa.",
          skills: ["global", "technology"],
        },
        {
          icon: "build",
          title: "Deixe o Tailor construir",
          body: "O Tailor divide o trabalho em partes menores e encaixa a nova função no restante do projeto.",
          details:
            "O nível execute atua na ordem das dependências com briefings enxutos (<= 4 KB) e skills do projeto. Ferramentas compatíveis rodam tarefas independentes em paralelo e checam a integração.",
          skills: ["technology", "business"],
        },
        {
          icon: "evidence",
          title: "Veja o que passou nos testes",
          body: "O Tailor testa as regras que vocês combinaram. Se você pediu para conferir as telas, pode experimentá-las antes de salvar.",
          details:
            "Uma revisão independente na camada plan inspeciona o git diff real e os portões. Cada AC-N exige teste nominal aprovado ou checagem humana explícita em ## Verification.",
          skills: ["global", "technology", "business"],
        },
        {
          icon: "history",
          title: "Continue a partir daí",
          body: "O projeto guarda o que mudou e como foi conferido. Na próxima conversa, você pode retomar desse ponto.",
          details:
            "Após as verificações e aprovações exigidas, o Tailor atualiza o registro da funcionalidade e a memória compacta, salvando na branch configurada ou de trabalho.",
          skills: ["business"],
        },
      ],
    },
    examples: {
      scaffold: {
        title: "Como você sabe que o projeto abre",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Crie a base de um site do festival que o público possa abrir no celular. Você aprova a plataforma e como o site será entregue.",
          },
          evidence: {
            label: "Evidência",
            value:
              "Um teste automatizado de inicialização abre o site. O build também passa após uma instalação limpa usando as dependências registradas.",
          },
          output: {
            label: "Saída",
            value:
              "Um projeto que você pode experimentar, as mesmas verificações no ambiente local e no CI, e um guia para publicar quando quiser.",
          },
        },
      },
      feature: {
        title: "Como provar que a fila envia uma única oferta",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Combine que, se o mesmo cancelamento chegar duas vezes, a fila deve criar uma única oferta. Esse é o critério de aceite AC-1.",
          },
          evidence: {
            label: "Evidência",
            value:
              "O teste de integração “creates one offer for a duplicate cancellation” executa esse cenário e passa.",
          },
          output: {
            label: "Saída",
            value:
              "A lista de espera está pronta para experimentar. O projeto registra que o AC-1 passou e aponta para o teste que comprova o resultado.",
          },
        },
      },
    },
    skillsTitle: "Arquitetura e skills por trás de cada etapa",
    skillsIntro:
      "O Tailor separa planejamento de execução e carrega só as orientações certas para cada etapa — mantendo a IA afiada sem poluir o contexto.",
    skills: {
      global: "Skills globais",
      technology: "Skills de tecnologia e estilo",
      business: "Skills de negócio",
    },
    architecture: [
      {
        id: "arch-tiers",
        icon: "plan",
        eyebrow: "Execução em dois níveis",
        title: "Planeje o todo, execute em partes",
        body: "Um modelo forte entende o objetivo inteiro e revisa o resultado final, enquanto executores focados entregam tarefas menores na ordem das dependências.",
        details:
          "Os planos declaram dependências e modos agent, pair ou human. Ferramentas compatíveis rodam lotes independentes em paralelo com checagens de integração, e um revisor de camada plan audita o git diff real antes de salvar.",
      },
      {
        id: "arch-global",
        icon: "layers",
        eyebrow: "Nível 1",
        title: "Skills globais",
        body: "Boas práticas curadas de engenharia, segurança, acessibilidade e design que já vêm com o Tailor e carregam só na etapa em que fazem sentido.",
        details:
          "Reúne skills próprias do Tailor (OWASP, modelagem de dados, resiliência, testes, CLI, web moderna) e grupos versionados de Addy Osmani, Trail of Bits, Anthropic, Vercel, Emil Kowalski e Chrome — fixados em vendor.lock com custo zero de tokens quando não usados.",
      },
      {
        id: "arch-tech",
        icon: "design",
        eyebrow: "Nível 2",
        title: "Skills de tecnologia e estilo",
        body: "Orientação oficial da versão LTS/estável da sua stack, junto de formatador, analisadores sem warnings e o código exemplar do próprio projeto.",
        details:
          "Extraídas exclusivamente do mantenedor oficial ou da documentação atual — nunca da memória do modelo — auditadas por segurança e registradas em SOURCE.md. Skills abertas podem ser reutilizadas entre projetos via catálogo local com SHA-256.",
      },
      {
        id: "arch-business",
        icon: "conversation",
        eyebrow: "Nível 3",
        title: "Skills de negócio",
        body: "Glossário, regras de negócio e entidades do seu produto vivem ao lado do código para que cada mudança futura respeite o domínio.",
        details:
          "Criadas a partir da sua entrevista em .tailor/skills/business/ e mantidas atualizadas a cada comando junto de project.md (<= 16 KB), especificações de features e bridges (AGENTS.md, CLAUDE.md, Copilot).",
      },
    ],
    docs: "Ler a referência técnica sobre skills e arquitetura",
  },
  es: {
    label: "Elige el flujo de un comando",
    title: "Cómo construye Tailor contigo",
    intro:
      "Cuenta qué quieres, acuerda qué debe ocurrir y descubre cómo Tailor comprueba que funciona. Elige cualquiera de los 10 comandos de Tailor para recorrer su flujo paso a paso.",
    detailsLabel: "Detalles",
    backLabel: "Volver",
    backTitle: "Detalles técnicos",
    flows: {
      scaffold: [
        {
          icon: "conversation",
          title: "Cuenta qué quieres crear",
          body: "Explica quién va a usarlo y qué necesita hacer. Puedes decirlo con tus propias palabras.",
          details:
            "Tailor pregunta quién usará el software, qué necesita y dónde debe ejecutarse. El uso esperado ayuda a dimensionar la arquitectura sin sobredimensionarla.",
          skills: ["global"],
        },
        {
          icon: "design",
          title: "Elige por dónde empezar",
          body: "Tailor pregunta una cosa a la vez. Para un festival, puedes elegir un sitio que el público pueda abrir desde el móvil.",
          details:
            "Apruebas plataforma, tecnologías LTS/estables, dirección de marca (3 opciones ligeras antes de los SVGs finales) y entrega. Tailor propone guías oficiales para cada tecnología.",
          skills: ["global", "technology"],
        },
        {
          icon: "plan",
          title: "Revisa el plan",
          body: "Tailor explica qué va a preparar y pide que lo confirmes. Puedes compartir tu marca o un ejemplo que te guste.",
          details:
            "El nivel plan separa el arranque, las comprobaciones automáticas y la entrega en tareas verificables con dependencias explícitas, registrando decisiones en ADRs.",
          skills: ["global", "business"],
        },
        {
          icon: "build",
          title: "Obtén un proyecto que ya arranca",
          body: "Tailor prepara los archivos y explica cómo abrir el proyecto en tu ordenador.",
          details:
            "Tailor prepara la estructura ejecutable, controles de estilo, pruebas y validación automática. La publicación tiene su propio flujo y guía paso a paso.",
          skills: ["technology"],
        },
        {
          icon: "test",
          title: "Comprueba que funciona",
          body: "Tailor prueba que el proyecto arranca. Puedes pedir que te muestre cómo comprobarlo por tu cuenta.",
          details:
            "Verifica la instalación limpia con el lockfile, la compilación sin avisos y la prueba de arranque. CI ejecuta las mismas validaciones sin credenciales de despliegue.",
          skills: ["global", "technology"],
        },
        {
          icon: "output",
          title: "Pide la primera función",
          body: "El proyecto conserva tus decisiones. Después puedes pedir algo que el público ya pueda hacer, como reservar una plaza.",
          details:
            "Git registra la base según la política de ramas. La memoria compacta en .tailor/ y las skills dan contexto inmediato para la siguiente sesión.",
          skills: ["business"],
        },
      ],
      feature: [
        {
          icon: "change",
          title: "Di qué quieres añadir",
          body: "Por ejemplo, pide una lista de espera para un concierto completo. Tailor lee el proyecto y aprovecha las decisiones que ya tomaste.",
          details:
            "Tailor consulta el índice de funciones recientes, el código afectado y las reglas del proyecto. Bloquea la sesión y guarda checkpoint tras cada respuesta y tarea.",
          skills: ["global", "business"],
        },
        {
          icon: "conversation",
          title: "Decide qué debe pasar",
          body: "¿Qué ve quien se anota? ¿Quién recibe la oferta si se libera una plaza? Tailor te guía en cada decisión.",
          details:
            "La entrevista registra criterios observables Dado/Cuando/Entonces (AC-1, AC-2…) y casos límite. Apruebas el resumen antes de que el plan detalle el cambio.",
          skills: ["global", "business"],
        },
        {
          icon: "plan",
          title: "Acuerda cómo comprobarlo",
          body: "Un ejemplo: tras una cancelación, la primera persona de la lista debe recibir la oferta.",
          details:
            "El nivel plan define tareas acotadas con dependencias explícitas y criterios de aceptación, asignando modo agent, pair o human para aclarar tu participación.",
          skills: ["global", "technology"],
        },
        {
          icon: "build",
          title: "Deja que Tailor lo construya",
          body: "Tailor divide el trabajo en partes manejables y conecta la nueva función con el resto del proyecto.",
          details:
            "El nivel execute trabaja en orden de dependencias con briefings compactos (<= 4 KB) y skills del proyecto. Las herramientas compatibles corren lotes en paralelo y comprueban la integración.",
          skills: ["technology", "business"],
        },
        {
          icon: "evidence",
          title: "Comprueba qué pasó las pruebas",
          body: "Tailor prueba las reglas acordadas. Si pediste revisar las pantallas, puedes probarlas antes de guardar.",
          details:
            "Una revisión independiente en nivel plan audita el git diff real y las puertas de calidad. Cada AC-N exige prueba nominal aprobada o validación humana en ## Verification.",
          skills: ["global", "technology", "business"],
        },
        {
          icon: "history",
          title: "Continúa desde ahí",
          body: "El proyecto conserva qué cambió y cómo se verificó. En la siguiente conversación puedes retomar desde ese punto.",
          details:
            "Tras las verificaciones y aprobaciones, Tailor actualiza el registro de la función y la memoria compacta, guardando en la rama configurada o de trabajo.",
          skills: ["business"],
        },
      ],
    },
    examples: {
      scaffold: {
        title: "Cómo saber que el proyecto arranca",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Crea la base de un sitio web del festival que el público pueda abrir desde el móvil. Tú apruebas la plataforma y cómo se entregará.",
          },
          evidence: {
            label: "Evidencia",
            value:
              "Una prueba automatizada de arranque abre el sitio. La compilación también pasa tras una instalación limpia que usa las dependencias registradas.",
          },
          output: {
            label: "Salida",
            value:
              "Un proyecto que puedes probar, las mismas comprobaciones en local y en CI, y una guía para publicarlo cuando quieras.",
          },
        },
      },
      feature: {
        title: "Cómo comprobar que la lista envía una sola oferta",
        entries: {
          input: {
            label: "Entrada",
            value:
              "Acuerda que, si llega dos veces la misma cancelación, la lista debe crear una sola oferta. Ese es el criterio de aceptación AC-1.",
          },
          evidence: {
            label: "Evidencia",
            value:
              "La prueba de integración “creates one offer for a duplicate cancellation” ejecuta el escenario y pasa.",
          },
          output: {
            label: "Salida",
            value:
              "La lista de espera está lista para probar. El proyecto registra que AC-1 se cumple e indica la prueba que lo demuestra.",
          },
        },
      },
    },
    skillsTitle: "Arquitectura y skills detrás de cada paso",
    skillsIntro:
      "Tailor separa planificación de ejecución y carga solo las instrucciones adecuadas en cada etapa — manteniendo a tu IA enfocada sin saturar el contexto.",
    skills: {
      global: "Skills globales",
      technology: "Skills de tecnología y estilo",
      business: "Skills de negocio",
    },
    architecture: [
      {
        id: "arch-tiers",
        icon: "plan",
        eyebrow: "Ejecución en dos niveles",
        title: "Planifica el conjunto, ejecuta por partes",
        body: "Un modelo de planificación entiende todo el objetivo y revisa el resultado final, mientras los ejecutores entregan tareas acotadas por orden de dependencias.",
        details:
          "Los planes declaran dependencias y modos agent, pair o human. Las herramientas compatibles corren lotes independientes en paralelo con comprobaciones de integración, y un revisor de nivel plan audita el git diff real antes de guardar.",
      },
      {
        id: "arch-global",
        icon: "layers",
        eyebrow: "Nivel 1",
        title: "Skills globales",
        body: "Buenas prácticas curadas de ingeniería, seguridad, accesibilidad y diseño que vienen con Tailor y se cargan solo en el paso que las necesita.",
        details:
          "Incluye skills propias de Tailor (OWASP, modelado de datos, resiliencia, pruebas, CLI, web moderna) y colecciones fijadas de Addy Osmani, Trail of Bits, Anthropic, Vercel, Emil Kowalski y Chrome — en vendor.lock con coste cero si no se usan.",
      },
      {
        id: "arch-tech",
        icon: "design",
        eyebrow: "Nivel 2",
        title: "Skills de tecnología y estilo",
        body: "Guías oficiales de tu stack LTS/estable actual junto con formateador, analizadores sin avisos y el código ejemplar del propio proyecto.",
        details:
          "Obtenidas solo del mantenedor oficial o de documentación vigente — nunca de memoria del modelo — auditadas por seguridad y registradas en SOURCE.md. Las skills abiertas pueden reutilizarse vía catálogo local con verificación SHA-256.",
      },
      {
        id: "arch-business",
        icon: "conversation",
        eyebrow: "Nivel 3",
        title: "Skills de negocio",
        body: "El glosario, las reglas de negocio y las entidades de tu producto viven junto al código para que cada cambio futuro respete el dominio.",
        details:
          "Generadas desde tu entrevista en .tailor/skills/business/ y actualizadas por cada comando junto con project.md (<= 16 KB), especificaciones de funciones y puentes (AGENTS.md, CLAUDE.md, Copilot).",
      },
    ],
    docs: "Leer la referencia técnica sobre skills y arquitectura",
  },
};

export function getProcessContent(locale: SiteLocale): ProcessCopy {
  const base = baseProcessContent[locale];
  const extra = extraProcessWorkflows[locale];

  return {
    ...base,
    flows: { ...base.flows, ...extra.flows },
    examples: { ...base.examples, ...extra.examples },
  };
}
