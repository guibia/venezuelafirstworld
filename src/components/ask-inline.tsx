"use client"

import { useRef, useState } from "react"
import { ArrowUp, Sparkles } from "lucide-react"
import { useLanguage } from "@/lib/i18n"
import { getStrings } from "@/lib/strings"
import { ASK_INLINE_ID, openAsk } from "@/lib/ask"
import { useRotatingIndex } from "@/lib/use-rotating-index"

/**
 * In-page card that invites the reader to ask the plan with AI, at the top of the reading
 * section. Same chat as the header button and the floating widget (src/lib/ask.ts); the
 * floating widget steps aside while this card is on screen.
 */
export function AskInline() {
  const { lang } = useLanguage()
  const strings = getStrings(lang)
  const examples = strings.askExamples
  const [q, setQ] = useState("")
  const idx = useRotatingIndex(examples.length, !!q)
  const boxRef = useRef<HTMLTextAreaElement>(null)

  /** The box grows with the question, up to a few lines, then scrolls. */
  const fit = () => {
    const el = boxRef.current
    if (!el) return
    el.style.height = "auto"
    el.style.height = `${Math.min(el.scrollHeight, 168)}px`
  }

  const ask = (question: string) => {
    const text = question.trim()
    if (!text) return
    openAsk(text)
    setQ("")
    if (boxRef.current) boxRef.current.style.height = ""
  }

  return (
    <section id={ASK_INLINE_ID} className="max-w-[680px] mx-auto px-6 pt-24">
      <div className="rounded-2xl border border-gray-200 bg-gray-50 p-6 sm:p-8">
        <p className="inline-flex items-center gap-1.5 text-[11px] font-medium uppercase tracking-[0.2em] text-gray-500">
          <Sparkles size={12} aria-hidden />
          {strings.askChatTitle}
        </p>
        <h2 className="mt-3 font-serif text-3xl sm:text-4xl leading-tight text-[#111]">
          {strings.askInlineTitle}
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-[#555]">{strings.askInlineLead}</p>

        {/* A small composer: the example wraps instead of being cut, the box grows as
            the reader writes. Enter sends, Shift+Enter starts a new line. */}
        <form
          onSubmit={(e) => {
            e.preventDefault()
            ask(q)
          }}
          onClick={() => boxRef.current?.focus()}
          className="mt-5 cursor-text rounded-xl border border-gray-200 bg-white shadow-sm transition-colors focus-within:border-gray-400"
        >
          <textarea
            ref={boxRef}
            rows={2}
            value={q}
            onChange={(e) => {
              setQ(e.target.value)
              fit()
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
                e.preventDefault()
                ask(q)
              }
            }}
            maxLength={600}
            enterKeyHint="send"
            aria-label={strings.askWidgetInputLabel}
            placeholder={`${strings.askWidgetTry}: “${examples[idx]}”`}
            // 16px on phones: below that, iOS zooms the page when the box is focused.
            className="block w-full resize-none bg-transparent px-4 pt-3 text-base leading-relaxed text-[#111] placeholder:text-gray-400 outline-none sm:text-[15px]"
          />
          <div className="flex items-center justify-between gap-3 pb-2 pl-4 pr-2">
            <span className="text-[11px] text-gray-400 max-sm:hidden">
              {strings.askInlineHint}
            </span>
            <button
              type="submit"
              disabled={!q.trim()}
              aria-label={strings.askWidgetSubmit}
              className="ml-auto grid size-8 shrink-0 place-items-center rounded-full bg-[#1e2a3a] text-white hover:bg-[#2a3a4e] disabled:bg-gray-100 disabled:text-gray-400 transition-colors cursor-pointer disabled:cursor-default"
            >
              <ArrowUp size={16} aria-hidden />
            </button>
          </div>
        </form>

        <div className="mt-3 flex flex-wrap gap-1.5">
          {examples.slice(0, 4).map((ex) => (
            <button
              key={ex}
              type="button"
              onClick={() => ask(ex)}
              className="rounded-full border border-gray-200 bg-white px-3 py-1 text-left text-[12.5px] text-gray-700 hover:border-transparent hover:bg-[#1e2a3a] hover:text-white transition-colors cursor-pointer"
            >
              {ex}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
