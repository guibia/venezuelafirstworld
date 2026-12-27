import type { Lang } from "./i18n"

export interface UiStrings {
  // Hero
  heroKicker: string
  heroTitle: string
  heroLead: string
  heroReadOnline: string
  // Common buttons
  downloadPdf: string
  // Header / reader chrome
  defaultHeaderTitle: string
  defaultHeaderSubtitle: string
  introduction: string
  appendixPrefix: string
  partPrefix: string
  // Table of contents
  tocHeading: string
  tocPart: string
  tocIntro: string
  tocAppendix: string
  // Footer
  footerReadOnline: string
  footerTagline: string
  // Download dropdown
  downloadOptionEnglish: string
  downloadOptionSpanish: string
  // Language switcher (a11y)
  langSwitchLabel: string
  // Ask the plan with AI (button, bottom widget, /chat page)
  askAi: string
  askAiShort: string
  askWidgetTitle: string
  askWidgetLead: string
  askWidgetTry: string
  askWidgetInputLabel: string
  askWidgetSubmit: string
  askWidgetClose: string
  askWidgetDismiss: string
  askNewTab: string
  askChatTitle: string
  askBack: string
  askRedirecting: string
  askRedirectLink: string
  askInlineTitle: string
  askInlineLead: string
  askInlineHint: string
  askExamples: string[]
}

const en: UiStrings = {
  heroKicker: "The Sovereign Reconstruction Blueprint",
  heroTitle: "The Path to a First-World Venezuela",
  heroLead:
    "The 10-year Blueprint to Rebuild a First-Class Global Economy. The most comprehensive sovereign reconstruction undertaken in the 21st century.",
  heroReadOnline: "Read online",
  downloadPdf: "Download PDF",
  defaultHeaderTitle: "Venezuela First World",
  defaultHeaderSubtitle: "The Sovereign Reconstruction Blueprint",
  introduction: "Introduction",
  appendixPrefix: "Appendix",
  partPrefix: "Part",
  tocHeading: "Table of Contents",
  tocPart: "Part",
  tocIntro: "INTRO",
  tocAppendix: "APPENDIX",
  footerReadOnline: "Read Online",
  footerTagline: "The Sovereign Reconstruction Blueprint",
  downloadOptionEnglish: "English",
  downloadOptionSpanish: "Español",
  langSwitchLabel: "Switch language",
  askAi: "Ask AI",
  askAiShort: "AI",
  askWidgetTitle: "Ask the plan with AI",
  askWidgetLead: "Answers drawn from the plan itself, citing the exact page.",
  askWidgetTry: "Try",
  askWidgetInputLabel: "Your question about the plan",
  askWidgetSubmit: "Ask",
  askWidgetClose: "Close",
  askWidgetDismiss: "Hide",
  askNewTab: "Open in a new tab",
  askChatTitle: "Ask the Plan",
  askBack: "Back to the plan",
  askRedirecting: "Opening Ask the Plan…",
  askRedirectLink: "Continue",
  askInlineTitle: "Have a question about the plan?",
  askInlineLead:
    "Ask AI. It answers from the document itself and shows you the exact page it comes from.",
  askInlineHint: "Enter to send · Shift + Enter for a new line",
  askExamples: [
    "What happens to PDVSA and the oil industry?",
    "How is the USD 6 trillion financed?",
    "What does the plan propose for taxes?",
    "How much goes to health and education?",
    "What role does the Venezuelan diaspora play?",
    "What is the ECRR?",
  ],
}

const es: UiStrings = {
  heroKicker: "El Plan de Reconstrucción Soberana",
  heroTitle: "El camino hacia una Venezuela del primer mundo",
  heroLead:
    "El plan de 10 años para reconstruir una economía global de primera clase. La reconstrucción soberana más completa emprendida en el siglo XXI.",
  heroReadOnline: "Leer en línea",
  downloadPdf: "Descargar PDF",
  defaultHeaderTitle: "Venezuela Primer Mundo",
  defaultHeaderSubtitle: "El Plan de Reconstrucción Soberana",
  introduction: "Introducción",
  appendixPrefix: "Apéndice",
  partPrefix: "Parte",
  tocHeading: "Tabla de contenido",
  tocPart: "Parte",
  tocIntro: "INTRO",
  tocAppendix: "APÉNDICE",
  footerReadOnline: "Leer en línea",
  footerTagline: "El Plan de Reconstrucción Soberana",
  downloadOptionEnglish: "English",
  downloadOptionSpanish: "Español",
  langSwitchLabel: "Cambiar idioma",
  askAi: "Preguntarle con IA",
  askAiShort: "IA",
  askWidgetTitle: "Pregúntale al plan con IA",
  askWidgetLead: "Respuestas sacadas del propio plan, con la página exacta.",
  askWidgetTry: "Prueba",
  askWidgetInputLabel: "Tu pregunta sobre el plan",
  askWidgetSubmit: "Preguntar",
  askWidgetClose: "Cerrar",
  askWidgetDismiss: "Ocultar",
  askNewTab: "Abrir en pestaña nueva",
  askChatTitle: "Pregúntale al Plan",
  askBack: "Volver al plan",
  askRedirecting: "Abriendo Pregúntale al Plan…",
  askRedirectLink: "Continuar",
  askInlineTitle: "¿Tienes una pregunta sobre el plan?",
  askInlineLead:
    "Pregúntale a la IA. Responde con lo que dice el documento y te muestra la página exacta de donde lo saca.",
  askInlineHint: "Enter para enviar · Shift + Enter para otra línea",
  askExamples: [
    "¿Qué pasa con PDVSA y el petróleo?",
    "¿Cómo se financian los 6 billones de dólares?",
    "¿Qué propone el plan para los impuestos?",
    "¿Cuánto se invertirá en salud y educación?",
    "¿Qué papel tiene la diáspora venezolana?",
    "¿Qué es el ECRR?",
  ],
}

const dictionaries: Record<Lang, UiStrings> = { en, es }

export function getStrings(lang: Lang): UiStrings {
  return dictionaries[lang]
}
