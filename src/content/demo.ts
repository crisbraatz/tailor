import type { SiteLocale } from "../lib/site";

export interface Choice {
  label: string;
  decision: string;
}

interface DemoQuestion {
  text: string;
  choices: readonly Choice[];
}

export interface DemoCopy {
  title: string;
  intro: string;
  window: string;
  transcript: string;
  send: string;
  composer: string;
  approve: string;
  restart: string;
  visitor: string;
  request: string;
  questions: readonly DemoQuestion[];
  stages: readonly { title: string; text: string }[];
  saved: string;
  output: string;
}

export const demoContent: Record<SiteLocale, DemoCopy> = {
  en: {
    title: "Watch Tailor build a feature",
    intro:
      "A bakery already takes cake orders online. Try adding pickup reminders in this simulated coding session and see how your decisions become a saved feature.",
    window: "Bakery project · Tailor session",
    transcript: "Session transcript",
    send: "Send",
    composer: "Message to Tailor",
    approve: "Approve plan",
    restart: "Restart session",
    visitor: "You",
    request: "Add pickup reminders to my bakery’s ordering app.",
    questions: [
      {
        text: "I found the pickup schedule in your app. How should customers receive their reminders?",
        choices: [
          {
            label: "Email",
            decision:
              "Reuse the order email delivery service and add a pickup reminder template.",
          },
          {
            label: "SMS",
            decision:
              "Add SMS delivery and validate the phone number before scheduling a reminder.",
          },
        ],
      },
      {
        text: "When should a reminder go out?",
        choices: [
          {
            label: "Two hours before pickup",
            decision:
              "Schedule the reminder two hours before pickup and skip it for orders placed inside that window.",
          },
          {
            label: "The day before pickup",
            decision:
              "Schedule the reminder for the day before pickup in the bakery’s time zone and skip it if the send time has passed.",
          },
        ],
      },
      {
        text: "How should customers give permission to receive these reminders?",
        choices: [
          {
            label: "Only when the customer opts in",
            decision:
              "Use an explicit reminder setting in the customer’s account and default it to off.",
          },
          {
            label: "Ask at checkout",
            decision:
              "Offer an unchecked opt-in at checkout and apply it only to that order.",
          },
        ],
      },
    ],
    stages: [
      {
        title: "Plan",
        text: "I’ll use these decisions to define the scheduling and delivery tests. Approve the plan when you’re ready.",
      },
      {
        title: "Implementation",
        text: "The worker adds reminder scheduling to confirmed orders and cancels pending reminders when an order is canceled.",
      },
      {
        title: "Review",
        text: "A reviewer checks the consent rule, selected timing, cancellation, and duplicate prevention. The example tests pass.",
      },
      {
        title: "Complete",
        text: "The feature and its decisions are saved in the example project.",
      },
    ],
    saved: "Saved project memory",
    output: "feat: add pickup reminders",
  },
  "pt-BR": {
    title: "Veja o Tailor criar uma funcionalidade",
    intro:
      "Uma confeitaria já recebe pedidos de bolos pela internet. Experimente adicionar lembretes de retirada nesta sessão simulada e veja como suas decisões viram uma funcionalidade registrada no projeto.",
    window: "Projeto da confeitaria · Sessão do Tailor",
    transcript: "Histórico da sessão",
    send: "Enviar",
    composer: "Mensagem para o Tailor",
    approve: "Aprovar plano",
    restart: "Reiniciar sessão",
    visitor: "Você",
    request:
      "Adicione lembretes de retirada ao aplicativo de pedidos da minha confeitaria.",
    questions: [
      {
        text: "Encontrei os horários de retirada no aplicativo. Como os clientes devem receber os lembretes?",
        choices: [
          {
            label: "E-mail",
            decision:
              "Reutilizar o serviço que envia os e-mails de pedidos e adicionar um modelo de lembrete.",
          },
          {
            label: "SMS",
            decision:
              "Adicionar o envio de SMS e validar o número de telefone antes de agendar o lembrete.",
          },
        ],
      },
      {
        text: "Quando devemos enviar o lembrete?",
        choices: [
          {
            label: "Duas horas antes da retirada",
            decision:
              "Agendar o lembrete para duas horas antes da retirada e pular o envio para pedidos feitos dentro desse intervalo.",
          },
          {
            label: "No dia anterior à retirada",
            decision:
              "Agendar o lembrete para o dia anterior à retirada, no fuso horário da confeitaria, e pular o envio se o horário já tiver passado.",
          },
        ],
      },
      {
        text: "Como os clientes devem autorizar o envio dos lembretes?",
        choices: [
          {
            label: "Apenas quando o cliente ativar",
            decision:
              "Incluir uma opção de lembretes na conta do cliente, desativada por padrão.",
          },
          {
            label: "Perguntar ao finalizar a compra",
            decision:
              "Oferecer uma caixa desmarcada na finalização da compra e aplicar a autorização somente àquele pedido.",
          },
        ],
      },
    ],
    stages: [
      {
        title: "Plano",
        text: "Vou usar estas decisões para definir os testes de agendamento e envio. Aprove o plano quando estiver pronto.",
      },
      {
        title: "Implementação",
        text: "O agente agenda lembretes para pedidos confirmados e cancela os lembretes pendentes quando um pedido é cancelado.",
      },
      {
        title: "Revisão",
        text: "Outro agente confere a autorização, o horário escolhido, os cancelamentos e a prevenção de envios duplicados. Os testes do exemplo passam.",
      },
      {
        title: "Conclusão",
        text: "A funcionalidade e as decisões foram salvas no projeto de exemplo.",
      },
    ],
    saved: "Memória salva no projeto",
    output: "feat: adicionar lembretes de retirada",
  },
  es: {
    title: "Mira cómo Tailor crea una funcionalidad",
    intro:
      "Una pastelería ya recibe pedidos de tartas en línea. Prueba a añadir recordatorios de recogida en esta sesión simulada y descubre cómo tus decisiones quedan guardadas en el proyecto.",
    window: "Proyecto de la pastelería · Sesión de Tailor",
    transcript: "Historial de la sesión",
    send: "Enviar",
    composer: "Mensaje para Tailor",
    approve: "Aprobar plan",
    restart: "Reiniciar sesión",
    visitor: "Tú",
    request:
      "Añade recordatorios de recogida a la aplicación de pedidos de mi pastelería.",
    questions: [
      {
        text: "Encontré los horarios de recogida en la aplicación. ¿Cómo deberían recibir los recordatorios tus clientes?",
        choices: [
          {
            label: "Correo electrónico",
            decision:
              "Reutilizar el servicio de correo de los pedidos y añadir una plantilla de recordatorio.",
          },
          {
            label: "SMS",
            decision:
              "Añadir el envío por SMS y validar el número de teléfono antes de programar el recordatorio.",
          },
        ],
      },
      {
        text: "¿Cuándo debería enviarse el recordatorio?",
        choices: [
          {
            label: "Dos horas antes de la recogida",
            decision:
              "Programar el recordatorio dos horas antes de la recogida y omitirlo si el pedido se hace dentro de ese plazo.",
          },
          {
            label: "El día antes de la recogida",
            decision:
              "Programar el recordatorio para el día anterior en la zona horaria de la pastelería y omitirlo si la hora de envío ya pasó.",
          },
        ],
      },
      {
        text: "¿Cómo deberían autorizar los clientes el envío de estos recordatorios?",
        choices: [
          {
            label: "Solo cuando el cliente los active",
            decision:
              "Incluir una opción de recordatorios en la cuenta del cliente y dejarla desactivada de forma predeterminada.",
          },
          {
            label: "Preguntar al terminar la compra",
            decision:
              "Ofrecer una casilla sin marcar al terminar la compra y aplicar el permiso solo a ese pedido.",
          },
        ],
      },
    ],
    stages: [
      {
        title: "Plan",
        text: "Usaré estas decisiones para definir las pruebas de programación y envío. Aprueba el plan cuando quieras continuar.",
      },
      {
        title: "Implementación",
        text: "El agente programa recordatorios para los pedidos confirmados y cancela los pendientes cuando se cancela un pedido.",
      },
      {
        title: "Revisión",
        text: "Otro agente comprueba el permiso, el horario elegido, las cancelaciones y la prevención de duplicados. Las pruebas del ejemplo pasan.",
      },
      {
        title: "Finalización",
        text: "La funcionalidad y sus decisiones se guardaron en el proyecto de ejemplo.",
      },
    ],
    saved: "Memoria guardada en el proyecto",
    output: "feat: añadir recordatorios de recogida",
  },
};
