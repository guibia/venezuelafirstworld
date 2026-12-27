"use client"

import { Sparkles } from "lucide-react"
import { useLanguage } from "@/lib/i18n"
import { getStrings } from "@/lib/strings"
import { askLink } from "@/lib/ask"
import { cn } from "@/lib/utils"

type Variant = "hero" | "header"

/** "Preguntarle con IA": opens the plan's AI chat (see src/lib/ask.ts). */
export function AskAiButton({
  variant = "header",
  className,
}: {
  variant?: Variant
  className?: string
}) {
  const { lang } = useLanguage()
  const strings = getStrings(lang)
  const { href, newTab } = askLink()

  const variantClass =
    variant === "hero"
      ? "h-7 px-3 rounded-full bg-white text-black hover:bg-white/90 shadow-sm"
      : "h-8 px-3 rounded-md bg-[#1e2a3a] text-white hover:bg-[#2a3a4e]"

  return (
    <a
      href={href}
      {...(newTab ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      aria-label={strings.askAi}
      className={cn(
        "flex-shrink-0 inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap transition-colors",
        variantClass,
        className
      )}
    >
      <Sparkles size={14} aria-hidden />
      {/* Phones get the short label; the header there also carries the chapter title. */}
      <span className="sm:hidden">{strings.askAiShort}</span>
      <span className="hidden sm:inline">{strings.askAi}</span>
    </a>
  )
}
