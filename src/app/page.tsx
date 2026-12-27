import { Hero } from "@/components/hero"
import { ReaderLayout } from "@/components/reader/reader-layout"
import { Footer } from "@/components/footer"
import { AskWidget } from "@/components/ask-widget"

export default function Home() {
  return (
    <main>
      <Hero />
      <div id="read">
        <ReaderLayout />
      </div>
      <Footer />
      <AskWidget />
    </main>
  )
}
