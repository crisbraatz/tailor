import type { SiteLocale } from "../lib/site";

export type DemoScenario =
  | "scaffold"
  | "feature"
  | "change"
  | "remove"
  | "adopt"
  | "resume"
  | "update-stack"
  | "update-skills"
  | "preferences"
  | "status";

export type DemoGroup = "lifecycle" | "features" | "maintenance";

export interface Choice {
  label: string;
  decision: string;
  result: { stage: DemoStage["id"]; text: string };
}

export interface DemoQuestion {
  text: string;
  choices: readonly Choice[];
}

export interface DemoStage {
  id:
    | "confirmation"
    | "plan"
    | "checkpoint"
    | "skills"
    | "implementation"
    | "delivery"
    | "checks"
    | "recovery"
    | "review"
    | "save";
  title: string;
  text: string;
  details?: readonly string[];
}

export interface DemoEvidence {
  title: string;
  expectation: string;
  criterion: string;
  method: string;
  proof: string;
  verdict: string;
  result: string;
}

export function stageDetails(stage: DemoStage, choices: readonly Choice[]) {
  return [
    ...(stage.details ?? []),
    ...choices
      .filter(({ result }) => result.stage === stage.id)
      .map(({ result }) => result.text),
  ];
}

export interface DemoScenarioCopy {
  command: string;
  group: DemoGroup;
  menuLabel: string;
  summary: string;
  window: string;
  request: string;
  questions: readonly DemoQuestion[];
  confirmation: DemoStage;
  preparation?: readonly DemoStage[];
  plan: DemoStage;
  stages: readonly DemoStage[];
  saved: string;
  output: string;
  evidence: DemoEvidence;
}

export interface DemoShellCopy {
  transcript: string;
  send: string;
  composer: string;
  approve: string;
  restart: string;
  visitor: string;
  artifacts: string;
  selectorLabel: string;
  groups: Record<DemoGroup, string>;
}

export interface DemoCopy extends DemoScenarioCopy, DemoShellCopy {}

export const demoShellCopy: Record<SiteLocale, DemoShellCopy> = {
  en: {
    transcript: "Session transcript",
    send: "Send",
    composer: "Message to Tailor",
    approve: "Confirm decisions",
    restart: "Restart session",
    visitor: "You",
    artifacts: "Inspect the example records",
    selectorLabel: "Choose a Tailor command",
    groups: {
      lifecycle: "Start or adopt a project",
      features: "Build and evolve features",
      maintenance: "Resume, update, and inspect",
    },
  },
  "pt-BR": {
    transcript: "Histórico da sessão",
    send: "Enviar",
    composer: "Mensagem para o Tailor",
    approve: "Confirmar decisões",
    restart: "Reiniciar sessão",
    visitor: "Você",
    artifacts: "Ver os registros do exemplo",
    selectorLabel: "Escolha um comando do Tailor",
    groups: {
      lifecycle: "Começar ou adotar um projeto",
      features: "Criar e evoluir funcionalidades",
      maintenance: "Retomar, atualizar e diagnosticar",
    },
  },
  es: {
    transcript: "Historial de la sesión",
    send: "Enviar",
    composer: "Mensaje para Tailor",
    approve: "Confirmar decisiones",
    restart: "Reiniciar sesión",
    visitor: "Tú",
    artifacts: "Ver los registros del ejemplo",
    selectorLabel: "Elige un comando de Tailor",
    groups: {
      lifecycle: "Empezar o adoptar un proyecto",
      features: "Crear y evolucionar funciones",
      maintenance: "Retomar, actualizar e inspeccionar",
    },
  },
};

export const featureScenario: Record<SiteLocale, DemoScenarioCopy> = {
  en: {
    command: "tailor-add-feature",
    group: "features",
    menuLabel: "Add a feature — waitlist for sold-out shows",
    summary:
      "Interviews for rules and edge cases, executes UI and queue handler in parallel, verifies AC-1..AC-4, and records proof.",
    window: "Encore Festival · tailor-add-feature",
    request:
      "/tailor-add-feature The rooftop set is sold out. Add a waitlist so canceled tickets go to the next eligible fan.",
    confirmation: {
      id: "confirmation",
      title: "Interview summary",
      text: "Here is what we agreed for the waitlist. Every choice becomes an observable criterion (AC-1..AC-4) checked before saving. Confirm to start planning.",
    },
    questions: [
      {
        text: "How should fans hear that a spot opened? I found Encore’s existing ticket mailer service — reusing it keeps delivery consistent. What do you prefer?",
        choices: [
          {
            label: "Ticket email (Recommended)",
            result: {
              stage: "implementation",
              text: "Offer channel · Send a signed claim link via the existing ticket email service.",
            },
            decision:
              "Reuse the ticket email service to send a signed claim link with zero new infrastructure.",
          },
          {
            label: "In-app alert only",
            result: {
              stage: "implementation",
              text: "Offer channel · Surface a claim banner inside the fan’s Encore account without extra emails.",
            },
            decision:
              "Show an in-app claim banner inside the attendee’s account with no external email.",
          },
        ],
      },
      {
        text: "Who should receive the first offer when a cancellation arrives? I recommend first-in-line unless you want to spread spots across fans without bookings.",
        choices: [
          {
            label: "First to join (Recommended)",
            result: {
              stage: "plan",
              text: "AC-2 · Offer the freed spot to the eligible fan who joined earliest.",
            },
            decision:
              "Offer freed spots strictly in FIFO order based on waitlist join timestamp.",
          },
          {
            label: "Fans without bookings first",
            result: {
              stage: "plan",
              text: "AC-2 · Prioritize fans without another confirmed set, breaking ties by join time.",
            },
            decision:
              "Prioritize attendees without another confirmed set, breaking ties by join order.",
          },
        ],
      },
      {
        text: "How long should an offer hold the spot before passing to the next person? Short windows keep seats filled during the festival.",
        choices: [
          {
            label: "15 minutes (Recommended)",
            result: {
              stage: "plan",
              text: "AC-3 · After 15 minutes unclaimed, expire the offer and notify the next eligible fan.",
            },
            decision:
              "Hold each offer for 15 minutes, then automatically reassign it to the next eligible fan.",
          },
          {
            label: "30 minutes",
            result: {
              stage: "plan",
              text: "AC-3 · After 30 minutes unclaimed, expire the offer and notify the next eligible fan.",
            },
            decision:
              "Hold each offer for 30 minutes, then automatically reassign it to the next eligible fan.",
          },
        ],
      },
      {
        text: "How should we guard against duplicate joins — and do you want to approve the waitlist screen before Tailor commits?",
        choices: [
          {
            label: "One per fan + preview screens",
            decision:
              "Enforce one active entry per account per set and pause for screen approval before committing.",
            result: {
              stage: "plan",
              text: "AC-4 · Submitting twice with the same account leaves one active entry; screen approval required before Save.",
            },
          },
          {
            label: "One per ticket + auto-save",
            decision:
              "Allow one entry per eligible ticket ID and save automatically once all quality gates pass.",
            result: {
              stage: "plan",
              text: "AC-4 · Each eligible ticket ID can join once; reusing the same ticket creates no duplicate entry.",
            },
          },
        ],
      },
    ],
    plan: {
      id: "plan",
      details: [
        "T1 (plan → execute) · Queue schema, idempotency key, and offer contract.",
        "T2 + T3 (parallel batch) · Waitlist UI states and cancellation offer worker, followed by an integration checkpoint.",
        "AC-1 · Given a freed spot, when the same cancellation arrives twice, then exactly one offer is created.",
      ],
      title: "Plan",
      text: "The planning tier defines the queue contract and idempotency rule first (T1), then schedules the waitlist screen (T2) and offer worker (T3) in parallel with an integration checkpoint.",
    },
    stages: [
      {
        id: "skills",
        details: [
          "Level 3 business skill · Capacity belongs to each set, never the venue; reuse Encore reservation vocabulary.",
          "Level 2 tech & style skill · PostgreSQL transaction guidelines, strict TypeScript exemplar, zero-warning linters.",
          "Level 1 global skills · data-modeling-and-migrations, resilience-and-integrations, accessibility.",
        ],
        title: "Skills loaded on demand",
        text: "Workers receive only the relevant skills, Encore’s domain rules, and focused task briefings (<= 4 KB) with exact files and acceptance criteria.",
      },
      {
        id: "implementation",
        title: "Parallel implementation",
        text: "Two execute-tier workers build the waitlist button, empty/full states, and the cancellation offer handler in parallel from the shared T1 contract.",
      },
      {
        id: "checks",
        details: [
          "waitlist.integration.test.ts · creates one offer for a duplicate cancellation → FAILED (Expected: 1, Actual: 2).",
        ],
        title: "Tests catch a race condition",
        text: "The AC-1 integration test fires two identical cancellation events concurrently and fails because two offers were created for a single seat.",
      },
      {
        id: "recovery",
        details: [
          "Attempt 1/2 · Added unique cancellation_event_id lock inside the database transaction.",
          "waitlist.integration.test.ts · creates one offer for a duplicate cancellation → PASSED.",
          "Integration checkpoint · UI states, expiry timer, and API payloads verified together.",
        ],
        title: "Fix and rerun (attempt 1 of 2)",
        text: "The worker fixes the duplicate hold with an atomic transaction and idempotency key. All tests, formatter, zero-warning build, axe accessibility, OSV-Scanner, and Gitleaks now pass.",
      },
      {
        id: "review",
        details: [
          "Independent plan-tier review · Inspected real git diff and readability against .tailor/exemplar.md.",
          "AC-1 · creates one offer for a duplicate cancellation → passed.",
          "AC-2 · applies the selected waitlist priority → passed.",
          "AC-3 · reoffers an expired spot on the agreed timer → passed.",
          "AC-4 · enforces the selected entry rule → passed.",
        ],
        title: "Independent review & verification ledger",
        text: "The planning tier independently audits the real git diff and confirms every criterion AC-1..AC-4 has concrete passing evidence in ## Verification.",
      },
      {
        id: "save",
        details: [
          ".tailor/features/waitlist.md · Rules, flow, and verified AC-1..AC-4 ledger saved.",
          ".tailor/project.md · Recent-first feature index and rolling History updated; .tailor/session/ deleted.",
        ],
        title: "Save",
        text: "Tailor updates project memory, commits the feature on the configured branch, and clears the temporary session lock.",
      },
    ],
    saved: "Feature verified and saved",
    output: "feat: add a waitlist for sold-out sets",
    evidence: {
      title: "How Tailor proves the waitlist works",
      expectation: "Expected behavior",
      criterion: "A duplicate cancellation creates only one offer (AC-1).",
      method: "Automated integration test",
      proof: "creates one offer for a duplicate cancellation",
      verdict: "Verification ledger",
      result: "Passed · AC-1..AC-4 recorded with evidence",
    },
  },
  "pt-BR": {
    command: "tailor-add-feature",
    group: "features",
    menuLabel: "Adicionar funcionalidade — lista de espera",
    summary:
      "Entrevista regras e casos de borda, executa tela e fila em paralelo, prova AC-1..AC-4 e revisa o git diff.",
    window: "Festival Encore · tailor-add-feature",
    request:
      "/tailor-add-feature O show no terraço esgotou. Crie uma lista de espera para repassar ingressos cancelados ao próximo fã elegível.",
    confirmation: {
      id: "confirmation",
      title: "Resumo da entrevista",
      text: "Veja o que combinamos para a lista de espera. Cada decisão vira um critério observável (AC-1..AC-4) verificado antes de salvar. Confirme para iniciar o plano.",
    },
    questions: [
      {
        text: "Como avisamos que abriu uma vaga? Encontrei o serviço de e-mail que o Encore já usa para ingressos — reaproveitá-lo evita nova infraestrutura. Como prefere?",
        choices: [
          {
            label: "E-mail dos ingressos (Recomendado)",
            result: {
              stage: "implementation",
              text: "Canal de oferta · Enviar link assinado de confirmação pelo serviço de e-mail já existente.",
            },
            decision:
              "Reaproveitar o serviço de e-mail dos ingressos para enviar link assinado sem nova infraestrutura.",
          },
          {
            label: "Só aviso dentro do app",
            result: {
              stage: "implementation",
              text: "Canal de oferta · Exibir banner de confirmação na conta do participante sem enviar novos e-mails.",
            },
            decision:
              "Mostrar um aviso na conta do participante com botão para confirmar, sem disparar e-mails.",
          },
        ],
      },
      {
        text: "Quem recebe a primeira oferta quando chega um cancelamento? Recomendo ordem de entrada, salvo se você quiser priorizar quem ainda não tem reserva.",
        choices: [
          {
            label: "Ordem de entrada (Recomendado)",
            result: {
              stage: "plan",
              text: "AC-2 · Oferecer a vaga liberada à pessoa elegível que entrou primeiro na fila.",
            },
            decision:
              "Oferecer vagas estritamente na ordem cronológica de entrada na lista de espera.",
          },
          {
            label: "Priorizar quem não tem reserva",
            result: {
              stage: "plan",
              text: "AC-2 · Priorizar quem ainda não tem outro show confirmado, desempatando por ordem de entrada.",
            },
            decision:
              "Dar prioridade a quem não tem outro show reservado, desempatando por ordem de entrada.",
          },
        ],
      },
      {
        text: "Por quanto tempo a oferta segura a vaga antes de passar para o próximo da fila? Janelas curtas evitam lugares vazios durante o festival.",
        choices: [
          {
            label: "15 minutos (Recomendado)",
            result: {
              stage: "plan",
              text: "AC-3 · Após 15 minutos sem confirmação, expirar a oferta e chamar a próxima pessoa elegível.",
            },
            decision:
              "Segurar cada oferta por 15 minutos e repassar automaticamente ao próximo elegível se vencer.",
          },
          {
            label: "30 minutos",
            result: {
              stage: "plan",
              text: "AC-3 · Após 30 minutos sem confirmação, expirar a oferta e chamar a próxima pessoa elegível.",
            },
            decision:
              "Segurar cada oferta por 30 minutos e repassar automaticamente ao próximo elegível se vencer.",
          },
        ],
      },
      {
        text: "Como evitamos inscrições duplicadas — e você quer aprovar a tela da lista de espera antes do commit?",
        choices: [
          {
            label: "1 por pessoa + aprovar telas",
            decision:
              "Permitir uma inscrição ativa por conta/show e pausar para sua aprovação visual antes de salvar.",
            result: {
              stage: "plan",
              text: "AC-4 · Dois envios da mesma conta mantêm uma inscrição ativa; aprovação visual obrigatória antes de salvar.",
            },
          },
          {
            label: "1 por ingresso + salvar direto",
            decision:
              "Permitir uma inscrição por ingresso elegível e salvar automaticamente após todos os portões passarem.",
            result: {
              stage: "plan",
              text: "AC-4 · Cada ingresso elegível pode entrar uma vez; repetir o mesmo ingresso não duplica a entrada.",
            },
          },
        ],
      },
    ],
    plan: {
      id: "plan",
      details: [
        "T1 (plan → execute) · Schema da fila, chave de idempotência e contrato de ofertas.",
        "T2 + T3 (lote paralelo) · Tela da fila e worker de ofertas rodam juntos, com checagem de integração ao final.",
        "AC-1 · Dada uma vaga liberada, quando o mesmo cancelamento chega duas vezes, então apenas uma oferta é criada.",
      ],
      title: "Plano",
      text: "A camada de planejamento define o contrato e a idempotência primeiro (T1), depois agenda a tela da fila (T2) e o processamento de ofertas (T3) em paralelo com checagem de integração.",
    },
    stages: [
      {
        id: "skills",
        details: [
          "Skill Nível 3 (negócio) · Lotação pertence ao show, não ao espaço; reaproveitar vocabulário de reservas do Encore.",
          "Skill Nível 2 (tech e estilo) · Transações PostgreSQL, exemplar TypeScript estrito e analisadores sem warnings.",
          "Skills Nível 1 (globais) · data-modeling-and-migrations, resilience-and-integrations, accessibility.",
        ],
        title: "Skills carregadas sob demanda",
        text: "Cada executor recebe apenas as skills necessárias, as regras de domínio do Encore e um briefing enxuto (<= 4 KB) com arquivos e critérios da sua tarefa.",
      },
      {
        id: "implementation",
        title: "Implementação em paralelo",
        text: "Dois agentes da camada execute constroem a interface da fila e o serviço de ofertas simultaneamente sobre o contrato de T1.",
      },
      {
        id: "checks",
        details: [
          "waitlist.integration.test.ts · cria uma única oferta para um cancelamento duplicado → FALHOU (Esperado: 1, Obtido: 2).",
        ],
        title: "Testes flagram condição de corrida",
        text: "O teste de integração do AC-1 dispara dois eventos idênticos de cancelamento ao mesmo tempo e falha porque o código gerou duas ofertas para uma só vaga.",
      },
      {
        id: "recovery",
        details: [
          "Tentativa 1/2 · Adicionada trava única cancellation_event_id dentro da transação do banco.",
          "waitlist.integration.test.ts · cria uma única oferta para um cancelamento duplicado → PASSOU.",
          "Checagem de integração · Estados da tela, expiração e contrato da API conferidos em conjunto.",
        ],
        title: "Correção e reteste (tentativa 1 de 2)",
        text: "O executor corrige a duplicidade com transação atômica e chave de idempotência. Passam todos os testes, formatador, build sem warnings, acessibilidade axe, OSV-Scanner e Gitleaks.",
      },
      {
        id: "review",
        details: [
          "Revisão independente (plan) · Auditou o git diff real e a legibilidade contra .tailor/exemplar.md.",
          "AC-1 · cria uma única oferta para um cancelamento duplicado → aprovado.",
          "AC-2 · aplica a prioridade escolhida para a fila → aprovado.",
          "AC-3 · repassa a vaga após o prazo combinado → aprovado.",
          "AC-4 · aplica a regra de inscrição definida → aprovado.",
        ],
        title: "Revisão independente e registro de provas",
        text: "A camada de planejamento revisa o git diff real de forma independente e confirma que todos os critérios AC-1..AC-4 possuem prova concreta em ## Verification.",
      },
      {
        id: "save",
        details: [
          ".tailor/features/waitlist.md · Regras, fluxo e tabela de evidências AC-1..AC-4 salvos.",
          ".tailor/project.md · Índice recente-primeiro e histórico atualizados; .tailor/session/ removida.",
        ],
        title: "Salvamento",
        text: "O Tailor atualiza a memória do projeto, faz o commit na branch configurada e remove a pasta temporária da sessão.",
      },
    ],
    saved: "Funcionalidade verificada e salva",
    output: "feat: add a waitlist for sold-out sets",
    evidence: {
      title: "Como o Tailor comprova que a fila funciona",
      expectation: "Regra combinada",
      criterion: "Um cancelamento duplicado gera uma única oferta (AC-1).",
      method: "Teste automatizado de integração",
      proof: "creates one offer for a duplicate cancellation",
      verdict: "Registro de verificação",
      result: "Aprovado · AC-1..AC-4 gravados com evidência",
    },
  },
  es: {
    command: "tailor-add-feature",
    group: "features",
    menuLabel: "Añadir función — lista de espera",
    summary:
      "Entrevista reglas y casos límite, ejecuta interfaz y cola en paralelo, prueba AC-1..AC-4 y revisa el git diff.",
    window: "Festival Encore · tailor-add-feature",
    request:
      "/tailor-add-feature Se agotaron las entradas del concierto en la azotea. Añade una lista de espera para reasignar cancelaciones.",
    confirmation: {
      id: "confirmation",
      title: "Resumen de la entrevista",
      text: "Esto es lo que acordamos para la lista de espera. Cada decisión queda como criterio verificable (AC-1..AC-4) antes de guardar. Confirma para planificar.",
    },
    questions: [
      {
        text: "¿Cómo avisamos de que se liberó una plaza? Encontré el servicio de correo de entradas de Encore — reutilizarlo evita nueva infraestructura.",
        choices: [
          {
            label: "Correo de entradas (Recomendado)",
            result: {
              stage: "implementation",
              text: "Canal de oferta · Enviar enlace firmado mediante el servicio de correo ya existente.",
            },
            decision:
              "Reutilizar el servicio de correo de entradas para enviar un enlace firmado sin infraestructura nueva.",
          },
          {
            label: "Solo aviso en la app",
            result: {
              stage: "implementation",
              text: "Canal de oferta · Mostrar aviso de confirmación dentro de la cuenta sin enviar correos extra.",
            },
            decision:
              "Mostrar la oferta dentro de la cuenta del asistente con botón para confirmar, sin enviar correos.",
          },
        ],
      },
      {
        text: "¿Quién recibe la primera oferta al producirse una cancelación? Recomiendo orden de llegada salvo que prefieras priorizar a quienes no tienen otra reserva.",
        choices: [
          {
            label: "Orden de llegada (Recomendado)",
            result: {
              stage: "plan",
              text: "AC-2 · Ofrecer la plaza liberada a la persona elegible que se anotó primero.",
            },
            decision:
              "Ofrecer las plazas estrictamente en orden de inscripción en la lista de espera.",
          },
          {
            label: "Priorizar sin otra reserva",
            result: {
              stage: "plan",
              text: "AC-2 · Priorizar a quienes no tienen otro concierto reservado, desempatando por orden de llegada.",
            },
            decision:
              "Priorizar a asistentes sin otro concierto confirmado, desempatando por orden de inscripción.",
          },
        ],
      },
      {
        text: "¿Cuánto tiempo reserva la oferta una plaza antes de pasar a la siguiente persona? Plazos breves evitan asientos vacíos.",
        choices: [
          {
            label: "15 minutos (Recomendado)",
            result: {
              stage: "plan",
              text: "AC-3 · Tras 15 minutos sin confirmar, caducar la oferta y avisar a la siguiente persona elegible.",
            },
            decision:
              "Mantener cada oferta 15 minutos y reasignarla automáticamente si caduca.",
          },
          {
            label: "30 minutos",
            result: {
              stage: "plan",
              text: "AC-3 · Tras 30 minutos sin confirmar, caducar la oferta y avisar a la siguiente persona elegible.",
            },
            decision:
              "Mantener cada oferta 30 minutos y reasignarla automáticamente si caduca.",
          },
        ],
      },
      {
        text: "¿Cómo evitamos inscripciones duplicadas — y quieres aprobar la pantalla antes del commit?",
        choices: [
          {
            label: "1 por persona + aprobar pantallas",
            decision:
              "Permitir una inscripción activa por cuenta y pausar para tu aprobación visual antes de guardar.",
            result: {
              stage: "plan",
              text: "AC-4 · Dos envíos de la misma cuenta dejan una sola inscripción activa; aprobación visual antes de guardar.",
            },
          },
          {
            label: "1 por entrada + guardar directo",
            decision:
              "Permitir una inscripción por entrada válida y guardar automáticamente al pasar todos los controles.",
            result: {
              stage: "plan",
              text: "AC-4 · Cada entrada válida puede anotarse una vez; reutilizar la misma entrada no duplica el registro.",
            },
          },
        ],
      },
    ],
    plan: {
      id: "plan",
      details: [
        "T1 (plan → execute) · Esquema de cola, clave de idempotencia y contrato de ofertas.",
        "T2 + T3 (lote paralelo) · Interfaz de lista y worker de ofertas corren a la vez, con comprobación de integración.",
        "AC-1 · Dada una plaza liberada, cuando llega dos veces la misma cancelación, solo se crea una oferta.",
      ],
      title: "Plan",
      text: "El nivel de planificación define primero el contrato y la idempotencia (T1) y luego programa la pantalla (T2) y el worker (T3) en paralelo con punto de integración.",
    },
    stages: [
      {
        id: "skills",
        details: [
          "Skill Nivel 3 (negocio) · El aforo pertenece a cada concierto, no al recinto; reutilizar el glosario de Encore.",
          "Skill Nivel 2 (tech y estilo) · Transacciones PostgreSQL, ejemplar TypeScript estricto y analizadores sin avisos.",
          "Skills Nivel 1 (globales) · data-modeling-and-migrations, resilience-and-integrations, accessibility.",
        ],
        title: "Skills cargadas bajo demanda",
        text: "Cada ejecutor recibe solo las skills pertinentes, las reglas de negocio de Encore y un briefing compacto (<= 4 KB) con sus archivos y criterios.",
      },
      {
        id: "implementation",
        title: "Implementación en paralelo",
        text: "Dos agentes de nivel execute construyen la interfaz de la lista y el servicio de ofertas a la vez sobre el contrato de T1.",
      },
      {
        id: "checks",
        details: [
          "waitlist.integration.test.ts · crea una sola oferta para una cancelación duplicada → FALLÓ (Esperado: 1, Obtenido: 2).",
        ],
        title: "Las pruebas detectan una condición de carrera",
        text: "La prueba de integración de AC-1 envía dos eventos idénticos a la vez y falla al crearse dos ofertas para una sola plaza.",
      },
      {
        id: "recovery",
        details: [
          "Intento 1/2 · Añadido bloqueo único cancellation_event_id dentro de la transacción.",
          "waitlist.integration.test.ts · crea una sola oferta para una cancelación duplicada → PASÓ.",
          "Control de integración · Estados de pantalla, expiración y contrato de API validados juntos.",
        ],
        title: "Corrección y nueva ejecución (intento 1 de 2)",
        text: "El ejecutor corrige el duplicado con una transacción atómica e idempotencia. Pasan pruebas, formateador, compilación sin avisos, axe, OSV-Scanner y Gitleaks.",
      },
      {
        id: "review",
        details: [
          "Revisión independiente (plan) · Auditó el git diff real y la legibilidad contra .tailor/exemplar.md.",
          "AC-1 · crea una sola oferta para una cancelación duplicada → aprobado.",
          "AC-2 · aplica la prioridad elegida → aprobado.",
          "AC-3 · reasigna la plaza tras el plazo acordado → aprobado.",
          "AC-4 · aplica la regla de inscripción definida → aprobado.",
        ],
        title: "Revisión independiente y registro de pruebas",
        text: "El nivel plan audita el git diff real de forma independiente y confirma que cada criterio AC-1..AC-4 tiene evidencia concreta en ## Verification.",
      },
      {
        id: "save",
        details: [
          ".tailor/features/waitlist.md · Reglas, flujo y tabla de evidencias AC-1..AC-4 guardados.",
          ".tailor/project.md · Índice reciente-primero e historial actualizados; .tailor/session/ eliminada.",
        ],
        title: "Guardado",
        text: "Tailor actualiza la memoria del proyecto, guarda el commit en la rama configurada y limpia el bloqueo temporal de sesión.",
      },
    ],
    saved: "Función verificada y guardada",
    output: "feat: add a waitlist for sold-out sets",
    evidence: {
      title: "Cómo comprueba Tailor que la lista funciona",
      expectation: "Regla acordada",
      criterion: "Una cancelación duplicada genera una sola oferta (AC-1).",
      method: "Prueba automatizada de integración",
      proof: "creates one offer for a duplicate cancellation",
      verdict: "Registro de verificación",
      result: "Aprobado · AC-1..AC-4 guardados con evidencia",
    },
  },
};
