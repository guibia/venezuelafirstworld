"use client"

import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
  type MouseEvent,
} from "react"
import { ArrowUp, Sparkles, X } from "lucide-react"
import { useLanguage } from "@/lib/i18n"
import { getStrings } from "@/lib/strings"
import { ASK_INLINE_ID, openAsk } from "@/lib/ask"
import { useRotatingIndex } from "@/lib/use-rotating-index"
import { cn } from "@/lib/utils"

const HIDDEN_KEY = "vfw.askWidget.hidden"

/** Keeps focus in the input: Safari does not focus buttons on click, so without this the
 *  input's blur would fold the panel away before the click on a suggestion lands. */
const keepFocus = (e: MouseEvent) => e.preventDefault()

const noSubscribe = () => () => {}
/** Whether the reader closed the widget earlier in this session. On the server (and while
 *  hydrating) it counts as closed, so the widget never flashes in before it is known. */
function useClosedThisSession(): boolean {
  return useSyncExternalStore(
    noSubscribe,
    () => {
      try {
        return window.sessionStorage.getItem(HIDDEN_KEY) === "1"
      } catch {
        return false
      }
    },
    () => true
  )
}

/**
 * Floating "ask the plan with AI" pill at the bottom of the page. It shows once the hero
 * has scrolled away, and steps aside over the footer and while the in-page ask card
 * (AskInline) is on screen. Collapsed it invites a question with
 * a rotating example; focused it unfolds a few suggestions. Sending opens the chat with
 * the question already asked (see src/lib/ask.ts). It can be hidden for the session.
 */
export function AskWidget() {
  const { lang } = useLanguage()
  const strings = getStrings(lang)
  const examples = strings.askExamples

  const closedEarlier = useClosedThisSession()
  const [closedNow, setClosedNow] = useState(false)
  const hidden = closedEarlier || closedNow
  const [inView, setInView] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [q, setQ] = useState("")
  // Rotate the example question while there is nothing typed.
  const idx = useRotatingIndex(examples.length, !!q)
  const rootRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Past the hero, not over the footer, and not doubling the in-page ask card.
  useEffect(() => {
    const update = () => {
      const vh = window.innerHeight
      const pastHero = window.scrollY > vh * 0.6
      const footer = document.querySelector("footer")
      const footerTop = footer?.getBoundingClientRect().top ?? Infinity
      const card = document.getElementById(ASK_INLINE_ID)?.getBoundingClientRect()
      const cardOnScreen = !!card && card.bottom > 0 && card.top < vh
      setInView(pastHero && footerTop > vh - 24 && !cardOnScreen)
    }
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  const shown = !hidden && (inView || expanded)

  const collapse = () => {
    setExpanded(false)
    inputRef.current?.blur()
  }
  const ask = (question: string) => {
    const text = question.trim()
    if (!text) return
    openAsk(text)
    setQ("")
    collapse()
  }
  const hide = () => {
    collapse()
    setClosedNow(true)
    try {
      window.sessionStorage.setItem(HIDDEN_KEY, "1")
    } catch {
      // storage may be disabled: hidden until the page reloads
    }
  }

  const example = examples[idx]

  return (
    <div
      ref={rootRef}
      inert={!shown}
      aria-hidden={!shown}
      onBlur={(e) => {
        if (!rootRef.current?.contains(e.relatedTarget as Node)) setExpanded(false)
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") collapse()
      }}
      className={cn(
        "fixed inset-x-0 bottom-4 sm:bottom-6 z-30 flex justify-center px-4 pointer-events-none transition-all duration-300 ease-out",
        shown ? "translate-y-0 opacity-100" : "translate-y-[calc(100%+2rem)] opacity-0"
      )}
    >
      <div
        className={cn(
          "pointer-events-auto w-full border border-gray-200 bg-white/90 backdrop-blur-xl backdrop-saturate-150 shadow-[0_12px_40px_-12px_rgba(0,0,0,0.3)] transition-[max-width,border-radius] duration-300 ease-out",
          expanded ? "max-w-[560px] rounded-[28px]" : "max-w-[420px] rounded-[32px]"
        )}
      >
        {expanded && (
          <div className="px-5 pt-5 animate-in fade-in slide-in-from-bottom-1 duration-200">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="font-serif text-2xl leading-tight text-[#111]">
                  {strings.askWidgetTitle}
                </p>
                <p className="mt-1 text-sm text-gray-500">{strings.askWidgetLead}</p>
              </div>
              <button
                type="button"
                onMouseDown={keepFocus}
                onClick={hide}
                aria-label={strings.askWidgetDismiss}
                title={strings.askWidgetDismiss}
                className="-mr-1 -mt-1 grid size-8 shrink-0 place-items-center rounded-full text-gray-400 hover:bg-gray-100 hover:text-gray-900 transition-colors cursor-pointer"
              >
                <X size={16} aria-hidden />
              </button>
            </div>
            <div className="mt-4 flex flex-wrap gap-2">
              {examples.slice(0, 4).map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onMouseDown={keepFocus}
                  onClick={() => ask(ex)}
                  className="rounded-full border border-gray-200 bg-white px-3.5 py-1.5 text-left text-[13px] text-gray-700 hover:border-transparent hover:bg-[#1e2a3a] hover:text-white transition-colors cursor-pointer"
                >
                  {ex}
                </button>
              ))}
            </div>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault()
            ask(q)
          }}
          className="flex items-center gap-3 p-2"
        >
          <span className="grid size-10 shrink-0 place-items-center rounded-full bg-[#1e2a3a] text-white">
            <Sparkles size={18} aria-hidden />
          </span>
          <div className="relative h-10 min-w-0 flex-1">
            <input
              ref={inputRef}
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onFocus={() => setExpanded(true)}
              maxLength={600}
              enterKeyHint="send"
              aria-label={strings.askWidgetInputLabel}
              aria-placeholder={`${strings.askWidgetTry}: “${example}”`}
              className="absolute inset-0 w-full bg-transparent text-base text-[#111] outline-none sm:text-[15px]"
            />
            {/* The placeholder: the invitation, then a rotating example question. */}
            {!q && (
              <div
                aria-hidden
                className="pointer-events-none absolute inset-0 flex flex-col justify-center overflow-hidden leading-tight"
              >
                {!expanded && (
                  <span className="truncate text-sm font-semibold text-[#111]">
                    {strings.askWidgetTitle}
                  </span>
                )}
                <span
                  key={example}
                  className="truncate text-[13px] text-gray-500 animate-in fade-in slide-in-from-bottom-1 duration-500 sm:text-sm"
                >
                  {strings.askWidgetTry}: “{example}”
                </span>
              </div>
            )}
          </div>
          <button
            type="submit"
            onMouseDown={keepFocus}
            disabled={!q.trim()}
            aria-label={strings.askWidgetSubmit}
            className="grid size-9 shrink-0 place-items-center rounded-full bg-[#1e2a3a] text-white hover:bg-[#2a3a4e] disabled:bg-gray-100 disabled:text-gray-400 transition-colors cursor-pointer disabled:cursor-default"
          >
            <ArrowUp size={18} aria-hidden />
          </button>
        </form>
      </div>
    </div>
  )
}
