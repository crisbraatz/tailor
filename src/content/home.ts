import type { SiteLocale } from "../lib/site";

export type BenefitIconName =
  | "conversation"
  | "shield"
  | "history"
  | "design"
  | "change"
  | "launch"
  | "control";

interface Point {
  icon: BenefitIconName;
  title: string;
  body: string;
}

interface HomeCopy {
  title: string;
  description: string;
  headline: string;
  accent: string;
  hero: string;
  start: string;
  story: string;
  storyIntro: string;
  points: readonly Point[];
  watch: string;
  workflow: readonly string[];
  benefitTitle: string;
  benefits: readonly Point[];
  tools: { title: string; motionLabel: string };
  install: {
    title: string;
    intro: string;
    platform: string;
    detected: string;
    copy: string;
    copied: string;
    copyError: string;
    open: string;
    invoke: string;
    syntax: string;
  };
  proof: { title: string; body: string; source: string; memory: string };
}

export const homeContent = {
  en: {
    title: "Tailor | Software, made to measure",
    description:
      "Turn your idea into real software with the AI you already use. Tailor asks the right questions, builds with care, and remembers every decision.",
    headline: "Software,",
    accent: "made to measure.",
    hero: "Tell the AI you already use what you’d like to build. Tailor asks the right questions, explains the choices, and brings a team of agents together to build it with you. You can start even if you’ve never written code.",
    start: "Get started",
    story: "Good software starts with a good question.",
    storyIntro:
      "From a first idea to a project you can keep improving, Tailor gives your AI a way to work.",
    points: [
      {
        icon: "conversation",
        title: "Find the right fit.",
        body: "Tailor asks one question at a time and recommends a path in plain language. You approve the decisions that shape your project.",
      },
      {
        icon: "shield",
        title: "Build with confidence.",
        body: "Agents plan, build and check the work. Tests, security and accessibility reviews help catch problems before changes are saved.",
      },
      {
        icon: "history",
        title: "Pick up where you left off.",
        body: "Your project keeps its decisions and history alongside the code. Come back later, or continue in another supported AI tool on the same computer.",
      },
    ],
    watch: "See Tailor in action",
    workflow: ["Describe what you need", "Decide together", "Build and verify"],
    benefitTitle: "A better way to build and keep building.",
    benefits: [
      {
        icon: "design",
        title: "Design that fits your idea.",
        body: "Bring a brand or start with references. You can review the screens while there’s still time to shape them.",
      },
      {
        icon: "change",
        title: "Ready for your next change.",
        body: "Tailor uses supported technologies and consistent code so you or another developer can pick up the project later.",
      },
      {
        icon: "launch",
        title: "A clear path to launch.",
        body: "Tailor prepares a deployment workflow and shows you how to publish. You decide when it goes live.",
      },
      {
        icon: "control",
        title: "Control stays with you.",
        body: "Tailor collects no telemetry, and the decisions and code live in your repository.",
      },
    ],
    tools: {
      title: "Works with the AI tools you already use",
      motionLabel: "Logo animation",
    },
    install: {
      title: "From idea to first use.",
      intro:
        "You’ll need Git and one of the supported AI tools. Run the installer for your computer.",
      platform: "Operating system",
      detected: "Detected",
      copy: "Copy command",
      copied: "Command copied",
      copyError: "Select and copy the command manually.",
      open: "Open your AI tool in an empty project folder.",
      invoke:
        "Type the command below in the AI conversation. Tailor looks at the folder and guides you to the next step.",
      syntax:
        "Use /tailor in Claude Code, $tailor in Codex, or ask your agent to use the Tailor skill.",
    },
    proof: {
      title: "This site was made with Tailor.",
      body: "We used Tailor to plan and build this site. Tailor is free and open source. The project memory shows the decisions, skills, and design behind it.",
      source: "Explore the website source",
      memory: "Read the .tailor project memory",
    },
  },
  "pt-BR": {
    title: "Tailor | Software sob medida",
    description:
      "Transforme sua ideia em software com a IA que você já usa. O Tailor faz as perguntas certas, constrói com cuidado e guarda cada decisão.",
    headline: "Software",
    accent: "sob medida.",
    hero: "Conte à IA que você já usa o que quer criar. O Tailor faz as perguntas certas, explica as escolhas e reúne uma equipe de agentes para construir com você. Dá para começar mesmo que você nunca tenha programado.",
    start: "Começar agora",
    story: "Um bom software começa com uma boa pergunta.",
    storyIntro:
      "Da primeira ideia a um projeto que você pode continuar evoluindo, o Tailor dá um método de trabalho à sua IA.",
    points: [
      {
        icon: "conversation",
        title: "Encontre a solução certa.",
        body: "O Tailor faz uma pergunta por vez e recomenda um caminho em linguagem simples. Você aprova as decisões que dão forma ao projeto.",
      },
      {
        icon: "shield",
        title: "Construa com confiança.",
        body: "Os agentes planejam, constroem e verificam o trabalho. Testes e revisões de segurança e acessibilidade ajudam a detectar problemas antes de salvar as mudanças.",
      },
      {
        icon: "history",
        title: "Continue de onde parou.",
        body: "O projeto guarda decisões e histórico junto ao código. Volte mais tarde ou continue em outra ferramenta de IA compatível no mesmo computador.",
      },
    ],
    watch: "Veja o Tailor em ação",
    workflow: [
      "Conte o que você precisa",
      "Decida com a IA",
      "Construa e verifique",
    ],
    benefitTitle: "Feito para crescer com a sua ideia.",
    benefits: [
      {
        icon: "design",
        title: "Um design com a sua cara.",
        body: "Traga a sua marca ou comece por referências. Você pode revisar as telas enquanto ainda dá tempo de mudar os detalhes.",
      },
      {
        icon: "change",
        title: "Pronto para a próxima mudança.",
        body: "O Tailor usa tecnologias com suporte e mantém o código consistente para que você ou outra pessoa possa evoluir o projeto.",
      },
      {
        icon: "launch",
        title: "Um caminho claro para publicar.",
        body: "O Tailor prepara o fluxo de publicação e explica como usá-lo. Você escolhe quando colocar o projeto no ar.",
      },
      {
        icon: "control",
        title: "Você mantém o controle.",
        body: "O Tailor não coleta telemetria. As decisões e o código ficam no seu repositório.",
      },
    ],
    tools: {
      title: "Funciona com a IA que você já usa",
      motionLabel: "Animação dos logos",
    },
    install: {
      title: "Da ideia ao primeiro uso.",
      intro:
        "Você precisa do Git e de uma ferramenta de IA compatível. Rode o instalador do seu sistema.",
      platform: "Sistema operacional",
      detected: "Detectado",
      copy: "Copiar comando",
      copied: "Comando copiado",
      copyError: "Selecione e copie o comando manualmente.",
      open: "Abra a ferramenta de IA em uma pasta de projeto vazia.",
      invoke:
        "Digite o comando abaixo na conversa com a IA. O Tailor olha a pasta e orienta o próximo passo.",
      syntax:
        "Use /tailor no Claude Code, $tailor no Codex ou peça ao agente para usar a skill Tailor.",
    },
    proof: {
      title: "Este site foi feito com o Tailor.",
      body: "Usamos o Tailor para planejar e construir este site. O Tailor é gratuito e de código aberto. A memória do projeto mostra as decisões, as skills e o design por trás dele.",
      source: "Ver o código do site",
      memory: "Ler a memória do projeto em .tailor",
    },
  },
  es: {
    title: "Tailor | Software a medida",
    description:
      "Convierte tu idea en software con la IA que ya usas. Tailor hace las preguntas adecuadas, construye con cuidado y guarda cada decisión.",
    headline: "Software",
    accent: "a medida.",
    hero: "Cuéntale a la IA que ya usas qué quieres crear. Tailor hace las preguntas adecuadas, explica las opciones y reúne a un equipo de agentes para construirlo contigo. Puedes empezar aunque nunca hayas programado.",
    start: "Empezar",
    story: "El buen software empieza con una buena pregunta.",
    storyIntro:
      "Desde la primera idea hasta un proyecto que puedes seguir mejorando, Tailor le da un método de trabajo a tu IA.",
    points: [
      {
        icon: "conversation",
        title: "Encuentra la solución adecuada.",
        body: "Tailor hace una pregunta a la vez y recomienda un camino en un lenguaje claro. Tú apruebas las decisiones que dan forma a tu proyecto.",
      },
      {
        icon: "shield",
        title: "Construye con confianza.",
        body: "Los agentes planifican, construyen y comprueban el trabajo. Las pruebas y revisiones de seguridad y accesibilidad ayudan a detectar problemas antes de guardar los cambios.",
      },
      {
        icon: "history",
        title: "Retoma donde lo dejaste.",
        body: "Tu proyecto guarda sus decisiones y su historial junto al código. Vuelve cuando quieras o continúa en otra herramienta de IA compatible en el mismo equipo.",
      },
    ],
    watch: "Mira Tailor en acción",
    workflow: [
      "Cuenta qué necesitas",
      "Decide con la IA",
      "Construye y verifica",
    ],
    benefitTitle: "Hecho para crecer con tu idea.",
    benefits: [
      {
        icon: "design",
        title: "Un diseño a tu medida.",
        body: "Trae tu marca o parte de algunas referencias. Puedes revisar las pantallas mientras aún hay tiempo para ajustar los detalles.",
      },
      {
        icon: "change",
        title: "Listo para el siguiente cambio.",
        body: "Tailor usa tecnologías con soporte y mantiene un estilo de código coherente para que tú u otra persona pueda continuar el proyecto.",
      },
      {
        icon: "launch",
        title: "Un camino claro para publicar.",
        body: "Tailor prepara el flujo de publicación y te explica cómo usarlo. Tú decides cuándo publicarlo.",
      },
      {
        icon: "control",
        title: "Tú mantienes el control.",
        body: "Tailor no recoge telemetría. El código y las decisiones quedan en tu repositorio.",
      },
    ],
    tools: {
      title: "Funciona con la IA que ya usas",
      motionLabel: "Animación de los logos",
    },
    install: {
      title: "De la idea al primer uso.",
      intro:
        "Necesitas Git y una herramienta de IA compatible. Ejecuta el instalador para tu sistema.",
      platform: "Sistema operativo",
      detected: "Detectado",
      copy: "Copiar comando",
      copied: "Comando copiado",
      copyError: "Selecciona y copia el comando manualmente.",
      open: "Abre tu herramienta de IA en una carpeta de proyecto vacía.",
      invoke:
        "Escribe el siguiente comando en la conversación con la IA. Tailor examina la carpeta y te indica el siguiente paso.",
      syntax:
        "Usa /tailor en Claude Code, $tailor en Codex o pide a tu agente que use la skill Tailor.",
    },
    proof: {
      title: "Este sitio se hizo con Tailor.",
      body: "Usamos Tailor para planificar y construir este sitio. Tailor es gratuito y de código abierto. La memoria del proyecto muestra las decisiones, las skills y el diseño que hay detrás.",
      source: "Ver el código del sitio",
      memory: "Leer la memoria del proyecto en .tailor",
    },
  },
} satisfies Record<SiteLocale, HomeCopy>;

export type InstallCopy = HomeCopy["install"];
