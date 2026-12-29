/** Turns the assistant's mini-markdown into plain, speakable text. */
export function speakable(md: string, max = 1200) {
  return md
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // [text](url) -> text
    .replace(/\*\*([^*]+)\*\*/g, "$1") // **bold** -> bold
    .replace(/https?:\/\/\S+/g, "") // bare URLs
    .replace(/^•\s*/gm, "") // bullets
    .replace(/[·|]/g, ",")
    .replace(/\s*\n+\s*/g, ". ")
    .replace(/([.!?:。！？：])\s*\./g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim()
    .slice(0, max);
}
