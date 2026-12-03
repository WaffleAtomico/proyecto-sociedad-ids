interface EventEmailData {
  title: string;
  content: string;
  eventStartDate?: string | Date;
  eventEndDate?: string | Date;
  location?: string | null;
  registrationUrl?: string | null;
}

function formatDate(value?: string | Date): string {
  if (!value) return "";
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime())
    ? ""
    : new Intl.DateTimeFormat("es-MX", {
        dateStyle: "long",
        timeStyle: "short",
      }).format(date);
}

export class EmailService {
  /**
   * Sends the event information through Resend when RESEND_API_KEY is set.
   * Without credentials the email is logged so development still works.
   */
  static async sendEventInfo(
    to: string,
    event: EventEmailData
  ): Promise<{ sent: boolean; reason?: string }> {
    const apiKey = process.env.RESEND_API_KEY;
    const from =
      process.env.EMAIL_FROM || "Sociedad IDS <onboarding@resend.dev>";
    const subject = `Información del evento: ${event.title}`;
    const lines = [
      event.title,
      `Inicio: ${formatDate(event.eventStartDate)}`,
      `Fin: ${formatDate(event.eventEndDate)}`,
      event.location ? `Lugar: ${event.location}` : "",
      event.registrationUrl
        ? `Inscripción / contacto: ${event.registrationUrl}`
        : "",
      "",
      event.content,
    ].filter(Boolean);
    const text = lines.join("\n");

    if (!apiKey) {
      console.info(`[email] To: ${to}\n${text}`);
      return { sent: false, reason: "not-configured" };
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ from, to, subject, text }),
    });

    if (!response.ok) {
      const detail = await response.text();
      throw new Error(`Email provider error: ${detail}`);
    }

    return { sent: true };
  }
}
