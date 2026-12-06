import type { SiteLocale } from "../lib/site";
import { demoContent, type DemoCopy, type DemoScenarioCopy } from "./demo";

export type DemoScenario = "feature" | "scaffold";

export const isDemoScenario = (value: unknown): value is DemoScenario =>
  value === "feature" || value === "scaffold";

export const demoIntroduction = {
  en: {
    title: "Watch Tailor at work",
    intro:
      "Build an app for Encore, a music festival with several stages. Then see how Tailor adds a waitlist to a sold-out rooftop show.",
    label: "Demo scenario",
    feature: "Add a feature",
    scaffold: "Start a project",
  },
  "pt-BR": {
    title: "Veja o Tailor em ação",
    intro:
      "Crie o app do Encore, um festival de música com vários palcos. Depois veja como o Tailor adiciona uma lista de espera para um show esgotado no terraço.",
    label: "Cenário da demonstração",
    feature: "Adicionar uma funcionalidade",
    scaffold: "Criar um projeto",
  },
  es: {
    title: "Mira a Tailor en acción",
    intro:
      "Crea la app de Encore, un festival de música con varios escenarios. Después descubre cómo Tailor añade una lista de espera para un concierto agotado en la azotea.",
    label: "Escenario de la demostración",
    feature: "Añadir una función",
    scaffold: "Crear un proyecto",
  },
} satisfies Record<SiteLocale, Record<string, string>>;

const scaffoldContent = {
  en: {
    window: "New Encore Festival project · Tailor session",
    request:
      "Start Encore, an app for a music festival with multiple stages, a live schedule, and limited-capacity shows.",
    questions: [
      {
        text: "How should fans access Encore at the venue? I recommend a mobile site they can open from a QR code.",
        choices: [
          {
            label: "Mobile website",
            decision:
              "Prepare a responsive site that opens from a link and include mobile browser checks.",
          },
          {
            label: "Installable web app",
            decision:
              "Prepare an installable web app and include checks for an offline schedule.",
          },
        ],
      },
      {
        text: "How should fans get into limited-capacity sets? The smaller stages need their own capacity rules.",
        choices: [
          {
            label: "Festival pass and set reservations",
            decision:
              "Record that the festival pass allows entry to the venue and each limited-capacity set needs its own reservation.",
          },
          {
            label: "Individual tickets for each set",
            decision:
              "Record that each set has its own ticket and capacity limit.",
          },
        ],
      },
      {
        text: "When should the festival team try changes? I recommend a preview link so the team can test on phones before launch.",
        choices: [
          {
            label: "Preview and production",
            decision:
              "Configure separate delivery targets for preview and production.",
          },
          {
            label: "Production only",
            decision:
              "Configure a production target and use local checks before publishing.",
          },
        ],
      },
    ],
    preparation: [
      {
        id: "checkpoint",
        title: "Decisions recorded",
        text: "Tailor checkpoints the interview so another session can pick up the same decisions if work is interrupted.",
      },
      {
        id: "skills",
        title: "Skills for this project",
        text: "Global skills guide setup. Tailor proposes technology and style guidance for the chosen web stack and records the festival’s ticket and capacity rules in its business skill.",
      },
    ],
    plan: {
      id: "plan",
      title: "Plan",
      text: "I’ll set up the web app, its tests, and delivery. Features like the live schedule and ticket reservations can each have a plan once the foundation is ready.",
    },
    stages: [
      {
        id: "implementation",
        title: "Project foundation",
        text: "The implementation agent creates the project structure and configures formatting, analysis and testing for the chosen platform.",
      },
      {
        id: "delivery",
        title: "Delivery setup",
        text: "Tailor configures the build and delivery workflow for the selected environments and writes a guide for running it.",
      },
      {
        id: "checks",
        title: "Checks",
        text: "The scaffold builds without warnings. The test runner, dependency scanner and secret checks are ready for the first feature.",
      },
      {
        id: "save",
        title: "Save",
        text: "Tailor records the stack, decisions and next step in .tailor and commits the foundation on the configured branch.",
      },
    ],
    saved: "Project foundation saved",
    output: "chore: scaffold Encore Festival",
  },
  "pt-BR": {
    window: "Novo projeto do Festival Encore · Sessão do Tailor",
    request:
      "Crie o Encore, um app para um festival de música com vários palcos, programação ao vivo e shows com lotação limitada.",
    questions: [
      {
        text: "Como o público vai abrir o Encore no local? Sugiro um site para celular que abra por QR code.",
        choices: [
          {
            label: "Site para celular",
            decision:
              "Preparar um site responsivo que abra por link e incluir testes em navegadores de celular.",
          },
          {
            label: "App web instalável",
            decision:
              "Preparar um app web instalável e incluir testes para consultar a programação offline.",
          },
        ],
      },
      {
        text: "Como o público entra nos shows com lotação limitada? Os palcos menores precisam de regras próprias de capacidade.",
        choices: [
          {
            label: "Passe do festival e reservas por show",
            decision:
              "Registrar que o passe dá acesso ao festival e que cada show com lotação limitada precisa de uma reserva própria.",
          },
          {
            label: "Ingresso separado para cada show",
            decision:
              "Registrar que cada show tem seu próprio ingresso e limite de público.",
          },
        ],
      },
      {
        text: "Quando a equipe deve testar as mudanças? Sugiro um link de prévia para a equipe testar no celular antes do lançamento.",
        choices: [
          {
            label: "Prévia e produção",
            decision:
              "Configurar destinos separados de entrega para prévia e produção.",
          },
          {
            label: "Só produção",
            decision:
              "Configurar um destino de produção e fazer os testes locais antes da publicação.",
          },
        ],
      },
    ],
    preparation: [
      {
        id: "checkpoint",
        title: "Decisões registradas",
        text: "O Tailor salva um ponto de retomada da entrevista. Se houver uma interrupção, outra sessão consegue continuar com as mesmas decisões.",
      },
      {
        id: "skills",
        title: "Skills para o projeto",
        text: "As skills globais orientam a criação. O Tailor propõe skills de tecnologia e estilo para a stack web escolhida e registra as regras de ingresso e lotação na skill de negócio.",
      },
    ],
    plan: {
      id: "plan",
      title: "Plano",
      text: "Vou preparar o app web, os testes e a entrega. A programação ao vivo e a reserva de ingressos podem ter seus próprios planos quando a base estiver pronta.",
    },
    stages: [
      {
        id: "implementation",
        title: "Base do projeto",
        text: "O agente de implementação cria a estrutura e configura formatação, análise e testes para a plataforma escolhida.",
      },
      {
        id: "delivery",
        title: "Configuração da entrega",
        text: "O Tailor configura a compilação e a entrega nos ambientes escolhidos e escreve um guia para executá-las.",
      },
      {
        id: "checks",
        title: "Verificações",
        text: "A base compila sem avisos. O executor de testes e as verificações de dependências e segredos ficam prontos para a primeira funcionalidade.",
      },
      {
        id: "save",
        title: "Registro",
        text: "O Tailor registra a stack, as decisões e o próximo passo em .tailor e salva a base em um commit na branch configurada.",
      },
    ],
    saved: "Base do projeto salva",
    output: "chore: preparar a base do Festival Encore",
  },
  es: {
    window: "Nuevo proyecto del Festival Encore · Sesión de Tailor",
    request:
      "Crea Encore, una app para un festival de música con varios escenarios, programación en directo y conciertos de aforo limitado.",
    questions: [
      {
        text: "¿Cómo abrirá el público Encore en el recinto? Sugiero un sitio móvil al que se pueda acceder con un código QR.",
        choices: [
          {
            label: "Sitio web para móviles",
            decision:
              "Preparar un sitio adaptable que se abra desde un enlace e incluir pruebas en navegadores móviles.",
          },
          {
            label: "App web instalable",
            decision:
              "Preparar una app web instalable e incluir pruebas para consultar el programa sin conexión.",
          },
        ],
      },
      {
        text: "¿Cómo entrará el público a los conciertos de aforo limitado? Los escenarios pequeños necesitan sus propias reglas de capacidad.",
        choices: [
          {
            label: "Pase del festival y reservas por concierto",
            decision:
              "Registrar que el pase permite entrar al festival y que cada concierto de aforo limitado requiere su propia reserva.",
          },
          {
            label: "Entrada individual para cada concierto",
            decision:
              "Registrar que cada concierto tiene su propia entrada y límite de aforo.",
          },
        ],
      },
      {
        text: "¿Cuándo debería probar los cambios el equipo? Sugiero un enlace de vista previa para probar en móviles antes del lanzamiento.",
        choices: [
          {
            label: "Vista previa y producción",
            decision:
              "Configurar destinos separados para vista previa y producción.",
          },
          {
            label: "Solo producción",
            decision:
              "Configurar un destino de producción y ejecutar las comprobaciones en local antes de publicar.",
          },
        ],
      },
    ],
    preparation: [
      {
        id: "checkpoint",
        title: "Decisiones registradas",
        text: "Tailor guarda un punto de reanudación de la entrevista para poder continuar con las mismas decisiones tras una interrupción.",
      },
      {
        id: "skills",
        title: "Skills para el proyecto",
        text: "Las skills globales guían la preparación. Tailor propone skills de tecnología y estilo para la stack web elegida y registra las reglas de entradas y aforo en la skill de negocio.",
      },
    ],
    plan: {
      id: "plan",
      title: "Plan",
      text: "Prepararé la app web, las pruebas y la entrega. La programación en directo y las reservas podrán tener sus propios planes cuando la base esté lista.",
    },
    stages: [
      {
        id: "implementation",
        title: "Base del proyecto",
        text: "El agente crea la estructura y configura el formato, el análisis y las pruebas de la plataforma elegida.",
      },
      {
        id: "delivery",
        title: "Configuración de la entrega",
        text: "Tailor configura la compilación y la entrega para los entornos elegidos y escribe una guía para ejecutarlas.",
      },
      {
        id: "checks",
        title: "Comprobaciones",
        text: "La base compila sin advertencias. Las pruebas y las comprobaciones de dependencias y secretos quedan listas para la primera función.",
      },
      {
        id: "save",
        title: "Guardado",
        text: "Tailor registra la stack, las decisiones y el siguiente paso en .tailor y guarda la base en un commit en la rama configurada.",
      },
    ],
    saved: "Base del proyecto guardada",
    output: "chore: preparar la base del Festival Encore",
  },
} satisfies Record<SiteLocale, DemoScenarioCopy>;

export function getDemo(locale: SiteLocale, scenario: DemoScenario): DemoCopy {
  const feature = demoContent[locale];
  return scenario === "feature"
    ? feature
    : { ...feature, ...scaffoldContent[locale] };
}
