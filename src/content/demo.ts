import type { SiteLocale } from "../lib/site";

export interface Choice {
  label: string;
  decision: string;
}

interface DemoQuestion {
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
}

export interface DemoScenarioCopy {
  window: string;
  request: string;
  questions: readonly DemoQuestion[];
  preparation?: readonly DemoStage[];
  plan: DemoStage;
  stages: readonly DemoStage[];
  saved: string;
  output: string;
}

export interface DemoCopy extends DemoScenarioCopy {
  transcript: string;
  send: string;
  composer: string;
  approve: string;
  confirmation: DemoStage;
  restart: string;
  visitor: string;
}

export const demoContent: Record<SiteLocale, DemoCopy> = {
  en: {
    window: "Encore Festival · Tailor session",
    transcript: "Session transcript",
    send: "Send",
    composer: "Message to Tailor",
    approve: "Confirm decisions",
    confirmation: {
      id: "confirmation",
      title: "Interview summary",
      text: "Here is what we agreed. Confirm these decisions to start.",
    },
    restart: "Restart session",
    visitor: "You",
    request:
      "The rooftop set is sold out. Add a waitlist so canceled tickets can go to someone else.",
    questions: [
      {
        text: "How should people hear that a spot opened up? I found the service that already emails ticket confirmations.",
        choices: [
          {
            label: "Email",
            decision: "Reuse the ticket email service to send a claim link.",
          },
          {
            label: "In-app alert",
            decision:
              "Show the offer in the attendee’s account with a button to claim the spot.",
          },
        ],
      },
      {
        text: "Who gets the first offer when a spot opens up? I recommend starting with the person who’s waited longest.",
        choices: [
          {
            label: "First to join",
            decision:
              "Offer the spot to people in the order they joined the waitlist.",
          },
          {
            label: "Fans without another booking first",
            decision:
              "Prioritize people who haven’t booked another set. Within each group, start with the people who joined earliest.",
          },
        ],
      },
      {
        text: "How long should an offer hold the spot? Once the time expires, the offer goes to the next person.",
        choices: [
          {
            label: "15 minutes to claim",
            decision:
              "Hold the spot for 15 minutes, then offer it to the next eligible person.",
          },
          {
            label: "30 minutes to claim",
            decision:
              "Hold the spot for 30 minutes, then offer it to the next eligible person.",
          },
        ],
      },
    ],
    plan: {
      id: "plan",
      title: "Plan",
      text: "I saved the decisions. I’ll connect the waitlist to cancellations, implement offers that expire, and test what happens when two events arrive at once.",
    },
    stages: [
      {
        id: "skills",
        title: "Project skills",
        text: "The planner reads the festival’s capacity rules and the project’s coding conventions, then traces how cancellations release a spot.",
      },
      {
        id: "implementation",
        title: "Implementation",
        text: "The agent adds a waitlist for sold-out sets. When a ticket is canceled, the service holds the spot for the next eligible attendee and sends the offer through the chosen channel.",
      },
      {
        id: "checks",
        title: "Tests",
        text: "A concurrency test fails. When two workers handle the same cancellation, each can turn the same spot into a separate offer.",
      },
      {
        id: "recovery",
        title: "Fix and rerun",
        text: "A single database transaction makes the hold atomic. The concurrency test passes, along with tests for queue order, offer expiration, and ticket confirmation.",
      },
      {
        id: "review",
        title: "Review",
        text: "A reviewer checks the changes against the plan and the project’s code examples. Formatting, static analysis, and security checks pass.",
      },
      {
        id: "save",
        title: "Save",
        text: "Tailor records the queue and offer rules in .tailor and commits the feature on the configured branch.",
      },
    ],
    saved: "Saved project memory",
    output: "feat: add a waitlist for sold-out sets",
  },
  "pt-BR": {
    window: "Festival Encore · Sessão do Tailor",
    transcript: "Histórico da sessão",
    send: "Enviar",
    composer: "Mensagem para o Tailor",
    approve: "Confirmar decisões",
    confirmation: {
      id: "confirmation",
      title: "Resumo da entrevista",
      text: "Veja o que combinamos. Confirme estas decisões para começar.",
    },
    restart: "Reiniciar sessão",
    visitor: "Você",
    request:
      "O show no terraço esgotou. Crie uma lista de espera para repassar ingressos cancelados.",
    questions: [
      {
        text: "Como avisamos que abriu uma vaga? Encontrei o serviço que já envia as confirmações de ingresso por e-mail.",
        choices: [
          {
            label: "E-mail",
            decision:
              "Reaproveitar o serviço de e-mail dos ingressos para enviar um link de confirmação.",
          },
          {
            label: "Aviso no app",
            decision:
              "Mostrar a oferta na conta do participante com um botão para confirmar a vaga.",
          },
        ],
      },
      {
        text: "Quem recebe a primeira oferta quando abre uma vaga? Sugiro começar por quem está esperando há mais tempo.",
        choices: [
          {
            label: "Ordem de entrada",
            decision:
              "Oferecer a vaga seguindo a ordem de entrada na lista de espera.",
          },
          {
            label: "Prioridade para quem não tem reserva",
            decision:
              "Dar prioridade a quem ainda não reservou outro show. Dentro de cada grupo, chamar primeiro quem entrou antes.",
          },
        ],
      },
      {
        text: "Por quanto tempo a oferta deve segurar a vaga? Quando o prazo acaba, a oferta passa para a próxima pessoa.",
        choices: [
          {
            label: "15 minutos para confirmar",
            decision:
              "Segurar a vaga por 15 minutos e depois oferecê-la à próxima pessoa elegível.",
          },
          {
            label: "30 minutos para confirmar",
            decision:
              "Segurar a vaga por 30 minutos e depois oferecê-la à próxima pessoa elegível.",
          },
        ],
      },
    ],
    plan: {
      id: "plan",
      title: "Plano",
      text: "Registrei as decisões. Vou ligar a lista aos cancelamentos, criar ofertas com prazo e testar o que acontece quando dois eventos chegam ao mesmo tempo.",
    },
    stages: [
      {
        id: "skills",
        title: "Skills do projeto",
        text: "O agente de planejamento lê as regras de lotação do festival e as convenções de código do projeto. Depois verifica como os cancelamentos liberam vagas.",
      },
      {
        id: "implementation",
        title: "Implementação",
        text: "O agente cria a lista de espera para shows esgotados. Quando um ingresso é cancelado, o serviço segura a vaga para a próxima pessoa elegível e envia a oferta pelo canal escolhido.",
      },
      {
        id: "checks",
        title: "Testes",
        text: "Um teste de concorrência falha. Quando dois processos recebem o mesmo cancelamento, cada um pode criar uma oferta para a mesma vaga.",
      },
      {
        id: "recovery",
        title: "Correção e novos testes",
        text: "A reserva passa a ser feita em uma única transação no banco. Agora passam os testes de concorrência, ordem da fila, expiração da oferta e confirmação do ingresso.",
      },
      {
        id: "review",
        title: "Revisão",
        text: "Outro agente confere as mudanças com o plano e os exemplos de código do projeto. As verificações de formatação, análise estática e segurança passam.",
      },
      {
        id: "save",
        title: "Registro",
        text: "O Tailor registra as regras da fila e das ofertas em .tailor e salva a funcionalidade em um commit na branch configurada.",
      },
    ],
    saved: "Memória salva no projeto",
    output: "feat: criar lista de espera para shows esgotados",
  },
  es: {
    window: "Festival Encore · Sesión de Tailor",
    transcript: "Historial de la sesión",
    send: "Enviar",
    composer: "Mensaje para Tailor",
    approve: "Confirmar decisiones",
    confirmation: {
      id: "confirmation",
      title: "Resumen de la entrevista",
      text: "Revisa lo que acordamos. Confirma las decisiones para empezar.",
    },
    restart: "Reiniciar sesión",
    visitor: "Tú",
    request:
      "Se agotaron las entradas para el concierto en la azotea. Crea una lista de espera para reasignar las entradas canceladas.",
    questions: [
      {
        text: "¿Cómo avisamos de que se liberó una plaza? Encontré el servicio que ya envía la confirmación de entradas por correo.",
        choices: [
          {
            label: "Correo electrónico",
            decision:
              "Reutilizar el servicio de correo de las entradas para enviar un enlace de confirmación.",
          },
          {
            label: "Aviso en la app",
            decision:
              "Mostrar la oferta en la cuenta del asistente con un botón para confirmar la plaza.",
          },
        ],
      },
      {
        text: "¿Quién recibe la primera oferta cuando se libera una plaza? Sugiero empezar por quien más tiempo lleva esperando.",
        choices: [
          {
            label: "Orden de inscripción",
            decision:
              "Ofrecer la plaza por orden de inscripción en la lista de espera.",
          },
          {
            label: "Prioridad para quienes no tienen reserva",
            decision:
              "Dar prioridad a quienes aún no reservaron otro concierto. Dentro de cada grupo, empezar por quienes se inscribieron antes.",
          },
        ],
      },
      {
        text: "¿Cuánto tiempo debe reservarse la plaza? Cuando venza el plazo, la oferta pasa a la siguiente persona.",
        choices: [
          {
            label: "15 minutos para confirmar",
            decision:
              "Reservar la plaza durante 15 minutos y después ofrecérsela a la siguiente persona elegible.",
          },
          {
            label: "30 minutos para confirmar",
            decision:
              "Reservar la plaza durante 30 minutos y después ofrecérsela a la siguiente persona elegible.",
          },
        ],
      },
    ],
    plan: {
      id: "plan",
      title: "Plan",
      text: "Guardé las decisiones. Conectaré la lista con las cancelaciones, crearé ofertas con vencimiento y probaré qué ocurre cuando dos eventos llegan a la vez.",
    },
    stages: [
      {
        id: "skills",
        title: "Skills del proyecto",
        text: "El agente de planificación lee las reglas de aforo del festival y las convenciones de código del proyecto. Después comprueba cómo se liberan plazas al cancelar entradas.",
      },
      {
        id: "implementation",
        title: "Implementación",
        text: "El agente añade una lista de espera a los conciertos agotados. Cuando se cancela una entrada, el servicio reserva la plaza para la siguiente persona elegible y envía la oferta por el canal elegido.",
      },
      {
        id: "checks",
        title: "Pruebas",
        text: "Falla una prueba de concurrencia. Si dos procesos reciben la misma cancelación, cada uno puede crear una oferta para la misma plaza.",
      },
      {
        id: "recovery",
        title: "Corrección y nuevas pruebas",
        text: "La plaza se reserva en una única transacción en la base de datos. Pasan las pruebas de concurrencia, orden de la lista, vencimiento de ofertas y confirmación de entradas.",
      },
      {
        id: "review",
        title: "Revisión",
        text: "Otro agente comprueba los cambios con el plan y los ejemplos de código del proyecto. Pasan las comprobaciones de formato, análisis estático y seguridad.",
      },
      {
        id: "save",
        title: "Guardado",
        text: "Tailor registra las reglas de la lista y las ofertas en .tailor y guarda la función en un commit en la rama configurada.",
      },
    ],
    saved: "Memoria guardada en el proyecto",
    output: "feat: crear una lista de espera para conciertos agotados",
  },
};
