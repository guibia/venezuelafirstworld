"use client"

import { useEffect, useState, useRef, useCallback, useMemo } from "react"
import { PdfViewer, type PdfViewerHandle } from "./pdf-viewer"
import { TableOfContents } from "./table-of-contents"
import { partsEn, partsEs } from "@/data/toc"
import { preambleEn, preambleEs } from "@/data/preamble"
import { useLanguage } from "@/lib/i18n"
import { getStrings } from "@/lib/strings"
import { LangPill } from "@/components/lang-pill"
import { DownloadDropdown } from "@/components/download-dropdown"
import { AskAiButton } from "@/components/ask-ai-button"
import { AskInline } from "@/components/ask-inline"

interface ActiveLocation {
  partLabel: string
  partTitle: string
  chapterNumber: number
  chapterTitle: string
}

const PDF_URL_EN = "/VenezuelaFirstWorld.pdf"
const PDF_URL_ES = "/VenezuelaFirstWorld-ES.pdf"

export function ReaderLayout() {
  const { lang } = useLanguage()
  const strings = getStrings(lang)
  const parts = lang === "es" ? partsEs : partsEn
  const preamble = lang === "es" ? preambleEs : preambleEn
  const pdfUrl = lang === "es" ? PDF_URL_ES : PDF_URL_EN

  const [headerVisible, setHeaderVisible] = useState(false)
  const [navOpen, setNavOpen] = useState(false)
  const [active, setActive] = useState<ActiveLocation | null>(null)
  const readSectionRef = useRef<HTMLDivElement>(null)
  const pdfRef = useRef<PdfViewerHandle>(null)

  // Reset active chapter when language (and therefore TOC) changes.
  useEffect(() => {
    setActive(null)
  }, [lang])

  // Build a sorted lookup: [{ page, partLabel, partTitle, chapterNumber, chapterTitle }]
  const pageIndex = useMemo(() => {
    const entries: { page: number; partLabel: string; partTitle: string; chapterNumber: number; chapterTitle: string }[] = []
    for (const part of parts) {
      for (const ch of part.chapters) {
        entries.push({
          page: ch.page,
          partLabel: part.number,
          partTitle: part.title,
          chapterNumber: ch.number,
          chapterTitle: ch.title,
        })
      }
    }
    return entries.sort((a, b) => a.page - b.page)
  }, [parts])

  const findLocationForPage = useCallback(
    (page: number): ActiveLocation | null => {
      let best: (typeof pageIndex)[number] | null = null
      for (const entry of pageIndex) {
        if (entry.page <= page) best = entry
        else break
      }
      if (!best) return null
      return {
        partLabel: best.partLabel,
        partTitle: best.partTitle,
        chapterNumber: best.chapterNumber,
        chapterTitle: best.chapterTitle,
      }
    },
    [pageIndex]
  )

  const handlePageChange = useCallback(
    (page: number) => {
      const loc = findLocationForPage(page)
      if (loc) setActive(loc)
    },
    [findLocationForPage]
  )

  useEffect(() => {
    const el = readSectionRef.current
    if (!el) return

    // Shown only once the reader has scrolled past the hero, i.e. the marker at the top of
    // the reading section is above the viewport. While it is still below (on phones the
    // hero is taller than the visible screen) the header stays out of the way.
    const update = () => setHeaderVisible(el.getBoundingClientRect().top < 0)
    update()
    window.addEventListener("scroll", update, { passive: true })
    window.addEventListener("resize", update)
    return () => {
      window.removeEventListener("scroll", update)
      window.removeEventListener("resize", update)
    }
  }, [])

  const handleChapterClick = useCallback((page: number) => {
    pdfRef.current?.goToPage(page)

    const loc = findLocationForPage(page)
    if (loc) setActive(loc)

    const pdfSection = document.getElementById("pdf-viewer")
    if (pdfSection) {
      pdfSection.scrollIntoView({ behavior: "smooth" })
    }
  }, [findLocationForPage])

  const headerTitle = active
    ? active.chapterNumber > 0
      ? `${active.chapterNumber}. ${active.chapterTitle}`
      : active.chapterTitle
    : strings.defaultHeaderTitle

  const headerSubtitle = active
    ? active.partLabel === "INTRO"
      ? strings.introduction
      : active.partLabel === "APPENDIX"
      ? `${strings.appendixPrefix} — ${active.partTitle}`
      : `${strings.partPrefix} ${active.partLabel} — ${active.partTitle}`
    : strings.defaultHeaderSubtitle

  return (
    <>
      <div ref={readSectionRef} className="h-0" />

      {/* Sticky header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-xl border-b border-gray-100 transition-all duration-300 ${
          headerVisible
            ? "translate-y-0 opacity-100"
            : "-translate-y-full opacity-0"
        }`}
      >
        <div className="max-w-5xl mx-auto px-6 py-3 flex items-center justify-between gap-3">
          <button
            onClick={() => setNavOpen(!navOpen)}
            className="min-w-0 flex-1 text-left cursor-pointer hover:opacity-80 transition-opacity"
          >
            <div className="flex items-center gap-2 max-w-full">
              <span className="text-sm font-semibold truncate">{headerTitle}</span>
              <svg
                width="14"
                height="14"
                viewBox="0 0 16 16"
                fill="none"
                className={`flex-shrink-0 transition-transform duration-200 ${navOpen ? "rotate-180" : ""}`}
              >
                <path
                  d="M4 6L8 10L12 6"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <p className="text-xs text-muted-foreground mt-0.5 truncate">
              {headerSubtitle}
            </p>
          </button>
          <div className="flex-shrink-0 flex items-center gap-2">
            {/* Phones ask from the bottom widget; their header keeps to the chapter. */}
            <AskAiButton variant="header" className="max-sm:hidden" />
            <LangPill variant="header" />
            <DownloadDropdown variant="headerIcon" />
          </div>
        </div>
      </header>

      {/* Quick nav dropdown */}
      {navOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setNavOpen(false)}>
          <div
            className="absolute top-14 left-1/2 -translate-x-1/2 w-full max-w-5xl px-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-white rounded-lg shadow-xl border border-gray-200 max-h-[70vh] overflow-y-auto p-6">
              <TableOfContents
                parts={parts}
                allExpanded
                activeChapterNumber={active?.chapterNumber ?? null}
                onChapterClick={(page) => {
                  handleChapterClick(page)
                  setNavOpen(false)
                }}
              />
            </div>
          </div>
        </div>
      )}

      {/* Invitation to ask the plan with AI, before Roberto's video and letter */}
      <AskInline />

      {/* Intro video */}
      <div className="max-w-[680px] mx-auto px-6 pt-12 pb-0">
        <div className="rounded-xl overflow-hidden shadow-lg">
          <video
            src="/intro.mp4"
            poster="/images/video-thumbnail.png"
            controls
            playsInline
            preload="metadata"
            className="w-full block"
          />
        </div>
      </div>

      {/* Preamble section */}
      <article className="max-w-[680px] mx-auto px-6 pt-12 pb-16">
        <h2 className="font-serif text-4xl md:text-5xl leading-tight mb-8">
          {preamble.title}
        </h2>

        <div className="space-y-6">
          {preamble.paragraphs.map((p, i) => (
            <p key={i} className="text-lg leading-[1.85] text-[#333]">
              {p}
            </p>
          ))}
        </div>

        {/* Author box */}
        <div className="mt-14 border-l-2 border-[#c8a74b] pl-6">
          <h3 className="text-lg font-semibold mb-1 text-[#111]">
            {preamble.author.name}
          </h3>
          <a
            href="https://x.com/RobertoSmithP"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-sm text-[#555] hover:text-[#111] transition-colors mb-4"
          >
            <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" /></svg>
            @RobertoSmithP
          </a>
          <div className="space-y-4">
            {preamble.author.bio.split("\n\n").map((p, i) => (
              <p key={i} className="text-[15px] leading-[1.8] text-[#444]">
                {p}
              </p>
            ))}
          </div>
        </div>

        {/* Table of Contents */}
        <TableOfContents parts={parts} onChapterClick={handleChapterClick} />
      </article>

      {/* Embedded PDF */}
      <div id="pdf-viewer" className="scroll-mt-14 max-w-5xl mx-auto px-2 sm:px-6 pb-32">
        <div className="flex items-center justify-center mb-4">
          <DownloadDropdown variant="cta" />
        </div>
        <div className="border border-gray-200 rounded-xl bg-gray-50 p-1 sm:p-3 md:p-4 shadow-sm overflow-hidden">
          <PdfViewer
            key={pdfUrl}
            ref={pdfRef}
            pdfUrl={pdfUrl}
            onPageChange={handlePageChange}
          />
        </div>
      </div>
    </>
  )
}
