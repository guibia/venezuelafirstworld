"use client"

import { useEffect, useState, useSyncExternalStore } from "react"
import Link from "next/link"
import { ArrowLeft, ExternalLink, Sparkles } from "lucide-react"
import { useLanguage } from "@/lib/i18n"
import { getStrings } from "@/lib/strings"
import { ASK_EMBED, askUrl } from "@/lib/ask"

const noSubscribe = () => () => {}
/** The chat's address with this page's ?q= question. The query string is only known in
 *  the browser (the page is exported as static HTML): null on the server. */
function useChatTarget(): string | null {
  return useSyncExternalStore(
    noSubscribe,
    () => askUrl(new URLSearchParams(window.location.search).get("q") ?? undefined),
    () => null
  )
}

/**
 * venezuelafirstworld.com/chat/?q=…: the plan's AI chat inside this site, in an iframe.
 * Until the chat's server allows being framed (ASK_EMBED in src/lib/ask.ts), this page
 * forwards to the chat itself instead, question included, so the link always works.
 */
export function ChatEmbed() {
  const { lang } = useLanguage()
  const strings = getStrings(lang)
  const target = useChatTarget()
  const [loaded, setLoaded] = useState(false)

  useEffect(() => {
    // replace(): the back button returns to the page the reader came from.
    if (!ASK_EMBED && target) window.location.replace(target)
  }, [target])

  if (!ASK_EMBED) {
    return (
      <main className="min-h-[100dvh] grid place-items-center px-6">
        <div className="text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#1e2a3a] text-white">
            <Sparkles size={20} aria-hidden />
          </span>
          <p className="mt-5 text-sm text-gray-600" role="status">
            {strings.askRedirecting}
          </p>
          <a
            href={target ?? askUrl()}
            className="mt-3 inline-block text-sm font-medium text-[#111] underline underline-offset-4"
          >
            {strings.askRedirectLink}
          </a>
        </div>
      </main>
    )
  }

  return (
    <main className="flex h-[100dvh] flex-col bg-white">
      <header className="flex h-12 flex-shrink-0 items-center justify-between gap-3 border-b border-gray-100 px-3 sm:px-5">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-gray-600 hover:bg-gray-50 hover:text-[#111] transition-colors"
        >
          <ArrowLeft size={16} aria-hidden />
          {strings.askBack}
        </Link>
        <p className="hidden items-center gap-1.5 text-sm font-semibold sm:inline-flex">
          <Sparkles size={14} aria-hidden />
          {strings.askChatTitle}
        </p>
        <a
          href={target ?? askUrl()}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-md px-2 py-1.5 text-sm text-gray-600 hover:bg-gray-50 hover:text-[#111] transition-colors"
        >
          <span className="hidden sm:inline">{strings.askNewTab}</span>
          <ExternalLink size={16} aria-label={strings.askNewTab} />
        </a>
      </header>
      <div className="relative min-h-0 flex-1">
        {!loaded && (
          <div className="absolute inset-0 grid place-items-center" role="status">
            <p className="text-sm text-gray-500">{strings.askRedirecting}</p>
          </div>
        )}
        {target && (
          <iframe
            src={target}
            title={strings.askChatTitle}
            onLoad={() => setLoaded(true)}
            // Share (clipboard / share sheet) and "listen" (audio) work inside the frame.
            allow="clipboard-write; web-share; autoplay"
            className="absolute inset-0 h-full w-full border-0"
          />
        )}
      </div>
    </main>
  )
}
