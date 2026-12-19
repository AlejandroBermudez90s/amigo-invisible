import type { DeliveryMode, EmailTemplate } from "./types";

export const DEFAULT_EMAIL_TEMPLATES: Record<DeliveryMode, EmailTemplate> = {
  "secret-link": {
    subject: "🎁 {evento} — Tu sobre secreto ya está listo",
    subtitle: "Sorteo oficial · Sobre confidencial",
    greeting: "¡Hola, {nombre}!",
    intro:
      "Ya se ha realizado el sorteo del Amigo Invisible. Para mantener el misterio al 100% (y que nadie pueda verlo por accidente), el nombre de la persona que te ha tocado está guardado dentro de tu sobre secreto personal.",
    buttonText: "✨ Abrir mi sobre secreto",
    footer: "🤫 ¡Shhh! No compartas este enlace ni le cuentes a nadie quién te ha tocado.",
  },
  direct: {
    subject: "🎁 {evento} — ¡Descubre a quién te ha tocado regalar!",
    subtitle: "Resultado confidencial del sorteo",
    greeting: "¡Hola, {nombre}!",
    intro:
      "Ya se ha celebrado el sorteo del Amigo Invisible. Este año te ha tocado hacerle un regalo a:",
    buttonText: "✨ Abrir mi sobre secreto",
    footer: "🤫 ¡Shhh! No le cuentes a nadie quién te ha tocado.",
  },
};

export function resolveEmailTemplate(
  mode: DeliveryMode,
  custom?: Partial<EmailTemplate>
): EmailTemplate {
  const defaults = DEFAULT_EMAIL_TEMPLATES[mode];
  return {
    subject: custom?.subject?.trim() || defaults.subject,
    subtitle: custom?.subtitle?.trim() || defaults.subtitle,
    greeting: custom?.greeting?.trim() || defaults.greeting,
    intro: custom?.intro?.trim() || defaults.intro,
    buttonText: custom?.buttonText?.trim() || defaults.buttonText,
    footer: custom?.footer?.trim() || defaults.footer,
  };
}

export function interpolateEmailText(
  text: string,
  vars: { nombre: string; evento: string }
): string {
  return text
    .replace(/\{nombre\}/gi, vars.nombre)
    .replace(/\{evento\}/gi, vars.evento);
}
