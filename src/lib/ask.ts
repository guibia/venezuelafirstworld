/**
 * "Pregúntale al Plan": the AI chat about the plan, built by Luis Castillo
 * (github.com/CastilloLuis/venezuela-first-world). It runs on its own server, so this
 * static site only links to it. A link with `?q=` opens the chat and asks that
 * question right away.
 */
export const ASK_ORIGIN = "https://preguntale-al-plan.vercel.app"

/**
 * When true, the chat opens inside this site at /chat/ (an iframe) instead of in a new
 * tab. Turn it on only once ASK_ORIGIN lets this site frame it: today it answers every
 * page with `X-Frame-Options: DENY`, and the iframe would stay blank.
 */
export const ASK_EMBED: boolean = false

/** id of the in-page ask card; the floating widget steps aside while it is on screen. */
export const ASK_INLINE_ID = "ask-inline"

/** Address of the chat itself, with the question to ask on arrival. */
export function askUrl(question?: string): string {
  const q = question?.trim()
  return q ? `${ASK_ORIGIN}/?q=${encodeURIComponent(q)}` : `${ASK_ORIGIN}/`
}

/** This site's own /chat/ page (embeds the chat, or forwards to it). */
export function chatPath(question?: string): string {
  const q = question?.trim()
  return q ? `/chat/?q=${encodeURIComponent(q)}` : "/chat/"
}

/** Where a button that opens the chat points to, and whether it opens a new tab. */
export function askLink(question?: string): { href: string; newTab: boolean } {
  return ASK_EMBED
    ? { href: chatPath(question), newTab: false }
    : { href: askUrl(question), newTab: true }
}

/** Opens the chat with a question from a form (the submit is the user gesture). */
export function openAsk(question?: string): void {
  const { href, newTab } = askLink(question)
  if (newTab) {
    // Not the "noopener" feature: with it window.open always returns null, and a
    // blocked pop-up could not be told apart. Cut the link to this page by hand.
    const win = window.open(href, "_blank")
    if (win) win.opener = null
    // Pop-up blocked: go there in this tab instead.
    else window.location.assign(href)
  } else {
    window.location.assign(href)
  }
}
