import { useEffect, useState } from "react";
import { cn } from "../../lib/cn";

const PHRASES = ["Data incoming", "Weighing the books", "Pulling the ledger"];

/** One short line while a list or dialog is waiting on data. Does not disable buttons. */
export default function LoadingLine({ className }: { className?: string }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (motion.matches) return;
    const id = window.setInterval(() => {
      setIndex((n) => (n + 1) % PHRASES.length);
    }, 1600);
    return () => window.clearInterval(id);
  }, []);

  return (
    <p role="status" aria-live="polite" className={cn("py-6 text-center text-sm text-ink-muted", className)}>
      {PHRASES[index]}…
    </p>
  );
}
