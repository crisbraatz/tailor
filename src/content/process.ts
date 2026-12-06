import type { SiteLocale } from "../lib/site";

type Skill = "global" | "technology" | "business";
interface Step {
  title: string;
  body: string;
  skills: readonly Skill[];
}
interface ProcessCopy {
  title: string;
  intro: string;
  label: string;
  feature: string;
  scaffold: string;
  skills: Record<Skill, string>;
  skillDescriptions: Record<Skill, string>;
  docs: string;
  flows: Record<"feature" | "scaffold", readonly Step[]>;
}

export const processContent = {
  en: {
    title: "Plan big. Execute small.",
    intro:
      "See what you decide, what Tailor does, and which skills guide each step.",
    label: "Workflow to explore",
    feature: "Add a feature",
    scaffold: "Start a project",
    skills: {
      global: "Global skills",
      technology: "Technology and style",
      business: "Business skills",
    },
    skillDescriptions: {
      global:
        "Shared instructions for interviewing, planning, testing, and reviewing.",
      technology:
        "Guidance for building and checking code with this project’s tools.",
      business: "The project’s own rules, language, and decisions.",
    },
    docs: "Explore the three skill levels",
    flows: {
      feature: [
        {
          title: "Read the project",
          body: "Tailor opens the project’s saved decisions and studies the code involved in your request.",
          skills: ["global", "business"],
        },
        {
          title: "Agree on the outcome",
          body: "You answer one question at a time and confirm the behavior that should pass the tests.",
          skills: ["global", "business"],
        },
        {
          title: "Plan the whole change",
          body: "The planning agent turns your approved decisions into small tasks with a check for each result.",
          skills: ["global", "technology"],
        },
        {
          title: "Build in small steps",
          body: "Implementation agents work through the plan using the project’s stack, code style and domain rules.",
          skills: ["technology", "business"],
        },
        {
          title: "Check and refine",
          body: "Tailor runs the project checks and reviews the result against the agreed behavior. A failed check sends the change back for correction.",
          skills: ["global", "technology", "business"],
        },
        {
          title: "Save what changed",
          body: "Tailor saves the change following your Git settings and updates the project memory for the next session.",
          skills: ["business"],
        },
      ],
      scaffold: [
        {
          title: "Understand the idea",
          body: "Tailor asks who will use the software, what it should solve, and where it should run.",
          skills: ["global"],
        },
        {
          title: "Choose the foundation",
          body: "You confirm the platform, stack and delivery. Tailor proposes official technology and style guidance for your approval.",
          skills: ["global", "technology"],
        },
        {
          title: "Plan the structure",
          body: "The planning agent breaks the setup into tasks. Tailor records the vocabulary and rules from the interview.",
          skills: ["global", "business"],
        },
        {
          title: "Build the foundation",
          body: "Tailor sets up the project, tests, quality checks, and build and delivery workflows for the chosen stack.",
          skills: ["technology"],
        },
        {
          title: "Verify the setup",
          body: "Tailor checks that the project builds without warnings and that its test setup works.",
          skills: ["global", "technology"],
        },
        {
          title: "Save the starting point",
          body: "Tailor saves the scaffold and its decisions. You can then ask it to add the first feature.",
          skills: ["business"],
        },
      ],
    },
  },
  "pt-BR": {
    title: "Planeje o todo. Execute em partes.",
    intro:
      "Veja o que você decide, o que o Tailor faz e quais skills orientam cada etapa.",
    label: "Fluxo de trabalho",
    feature: "Adicionar uma funcionalidade",
    scaffold: "Criar um projeto",
    skills: {
      global: "Skills globais",
      technology: "Tecnologia e estilo",
      business: "Skills de negócio",
    },
    skillDescriptions: {
      global:
        "Instruções comuns para conduzir a entrevista, planejar, testar e revisar.",
      technology:
        "Orientações para construir e verificar o código com as ferramentas do projeto.",
      business: "As regras, o vocabulário e as decisões do próprio projeto.",
    },
    docs: "Conheça os três níveis de skills",
    flows: {
      feature: [
        {
          title: "Entender o projeto",
          body: "O Tailor lê as decisões registradas e examina o código envolvido no seu pedido.",
          skills: ["global", "business"],
        },
        {
          title: "Combinar o resultado",
          body: "Você responde uma pergunta por vez e confirma o comportamento que os testes vão verificar.",
          skills: ["global", "business"],
        },
        {
          title: "Planejar a mudança toda",
          body: "O agente de planejamento transforma as decisões aprovadas em tarefas pequenas, com uma verificação para cada resultado.",
          skills: ["global", "technology"],
        },
        {
          title: "Construir em partes",
          body: "Os agentes executam as tarefas usando a tecnologia, o estilo de código e as regras de negócio do projeto.",
          skills: ["technology", "business"],
        },
        {
          title: "Verificar e ajustar",
          body: "O Tailor roda os testes e revisa o resultado com base no que foi combinado. Se uma verificação falhar, a mudança volta para correção.",
          skills: ["global", "technology", "business"],
        },
        {
          title: "Salvar o que mudou",
          body: "O Tailor salva a mudança conforme a configuração de Git e atualiza a memória do projeto para a próxima sessão.",
          skills: ["business"],
        },
      ],
      scaffold: [
        {
          title: "Entender a ideia",
          body: "O Tailor pergunta quem vai usar o software, qual problema ele resolve e onde deve rodar.",
          skills: ["global"],
        },
        {
          title: "Escolher a base",
          body: "Você confirma a plataforma, as tecnologias e a entrega. O Tailor propõe orientações oficiais de tecnologia e estilo para sua aprovação.",
          skills: ["global", "technology"],
        },
        {
          title: "Planejar a estrutura",
          body: "O agente de planejamento divide a criação em tarefas. O Tailor registra o vocabulário e as regras levantados na entrevista.",
          skills: ["global", "business"],
        },
        {
          title: "Preparar a base",
          body: "O Tailor configura o projeto, os testes, as verificações de qualidade e os fluxos de compilação e entrega.",
          skills: ["technology"],
        },
        {
          title: "Verificar a estrutura",
          body: "O Tailor confere se o projeto compila sem avisos e se a estrutura de testes funciona.",
          skills: ["global", "technology"],
        },
        {
          title: "Salvar o ponto de partida",
          body: "O Tailor salva a estrutura inicial e as decisões. A partir daí, você pode pedir a primeira funcionalidade.",
          skills: ["business"],
        },
      ],
    },
  },
  es: {
    title: "Planifica el conjunto. Ejecuta por partes.",
    intro:
      "Descubre qué decides tú, qué hace Tailor y qué skills guían cada paso.",
    label: "Flujo de trabajo",
    feature: "Añadir una función",
    scaffold: "Crear un proyecto",
    skills: {
      global: "Skills globales",
      technology: "Tecnología y estilo",
      business: "Skills de negocio",
    },
    skillDescriptions: {
      global:
        "Instrucciones comunes para entrevistar, planificar, probar y revisar.",
      technology:
        "Guías para construir y verificar el código con las herramientas del proyecto.",
      business:
        "Las reglas, el vocabulario y las decisiones del propio proyecto.",
    },
    docs: "Conoce los tres niveles de skills",
    flows: {
      feature: [
        {
          title: "Entender el proyecto",
          body: "Tailor lee las decisiones guardadas y examina el código relacionado con tu solicitud.",
          skills: ["global", "business"],
        },
        {
          title: "Acordar el resultado",
          body: "Respondes una pregunta a la vez y confirmas el comportamiento que deben verificar las pruebas.",
          skills: ["global", "business"],
        },
        {
          title: "Planificar el cambio",
          body: "El agente de planificación convierte las decisiones aprobadas en tareas pequeñas, con una comprobación para cada resultado.",
          skills: ["global", "technology"],
        },
        {
          title: "Construir por partes",
          body: "Los agentes ejecutan las tareas con las tecnologías, el estilo de código y las reglas de negocio del proyecto.",
          skills: ["technology", "business"],
        },
        {
          title: "Comprobar y ajustar",
          body: "Tailor ejecuta las pruebas y revisa el resultado según lo acordado. Si una comprobación falla, devuelve el cambio para corregirlo.",
          skills: ["global", "technology", "business"],
        },
        {
          title: "Guardar los cambios",
          body: "Tailor guarda el cambio según la configuración de Git y actualiza la memoria del proyecto para la próxima sesión.",
          skills: ["business"],
        },
      ],
      scaffold: [
        {
          title: "Entender la idea",
          body: "Tailor pregunta quién usará el software, qué problema resuelve y dónde debe ejecutarse.",
          skills: ["global"],
        },
        {
          title: "Elegir la base",
          body: "Confirmas la plataforma, las tecnologías y la entrega. Tailor propone guías oficiales de tecnología y estilo para que las apruebes.",
          skills: ["global", "technology"],
        },
        {
          title: "Planificar la estructura",
          body: "El agente de planificación divide la preparación en tareas. Tailor registra el vocabulario y las reglas de la entrevista.",
          skills: ["global", "business"],
        },
        {
          title: "Preparar la base",
          body: "Tailor configura el proyecto, las pruebas, las comprobaciones de calidad y los flujos de compilación y entrega.",
          skills: ["technology"],
        },
        {
          title: "Verificar la estructura",
          body: "Tailor comprueba que el proyecto compile sin advertencias y que funcione la configuración de pruebas.",
          skills: ["global", "technology"],
        },
        {
          title: "Guardar el punto de partida",
          body: "Tailor guarda la estructura inicial y las decisiones. Luego puedes pedirle que añada la primera función.",
          skills: ["business"],
        },
      ],
    },
  },
} satisfies Record<SiteLocale, ProcessCopy>;
