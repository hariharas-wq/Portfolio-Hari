"use client";

import { openChat, scrollState, scrollToId } from "@/lib/state";

/** Smooth-scrolls to a section and fires a warp burst on the way. */
export function TravelButton({ to, children }: { to: string; children: React.ReactNode }) {
  return (
    <button
      className="btn"
      data-magnetic
      onClick={() => {
        scrollState.boost = 0.8;
        scrollToId(to);
      }}
    >
      {children}
    </button>
  );
}

export default function AskButton({
  children,
  question,
  className = "btn",
}: {
  children: React.ReactNode;
  question?: string;
  className?: string;
}) {
  return (
    <button className={className} onClick={() => openChat(question)} data-magnetic>
      {children}
    </button>
  );
}
