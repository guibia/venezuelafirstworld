import type { Metadata } from "next"
import { ChatEmbed } from "@/components/chat-embed"

export const metadata: Metadata = {
  title: "Pregúntale al Plan · Venezuela First World",
  description:
    "Pregúntale con IA al Plan de Reconstrucción Soberana: respuestas con la página exacta del documento.",
  // A doorway to the chat, not content of its own.
  robots: { index: false, follow: true },
}

export default function ChatPage() {
  return <ChatEmbed />
}
