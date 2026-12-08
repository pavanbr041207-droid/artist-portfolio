"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { isActive } from "@/lib/site";

type Item = { href: string; label: string };

// Menu button for small screens. Needs JavaScript only for open and close.
export default function MobileNav({
  items,
  menuLabel,
  closeLabel,
}: {
  items: Item[];
  menuLabel: string;
  closeLabel: string;
}) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="md:hidden">
      <button
        type="button"
        aria-expanded={open}
        aria-controls="mobile-menu"
        onClick={() => setOpen(!open)}
        className="inline-flex min-h-11 min-w-11 items-center justify-center rounded border border-line px-4 text-sm tracking-wide"
      >
        {open ? closeLabel : menuLabel}
      </button>
      {open ? (
        <nav id="mobile-menu" aria-label={menuLabel} className="absolute inset-x-0 top-full z-10 border-b border-line bg-surface">
          <ul className="safe-x flex flex-col py-2">
            {items.map((item) => {
              const active = isActive(pathname, item.href);
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    onClick={() => setOpen(false)}
                    className={`flex min-h-12 items-center border-b border-line text-base ${active ? "text-accent" : ""}`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      ) : null}
    </div>
  );
}
