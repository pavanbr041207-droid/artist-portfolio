import type { ReactNode } from "react";

// Standard page width and side padding (clears phone notches in landscape).
export default function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`safe-x mx-auto max-w-6xl ${className}`}>{children}</div>;
}
