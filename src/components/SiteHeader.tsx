import Link from "next/link";
import HeaderNav from "./HeaderNav";
import MobileNav from "./MobileNav";
import { loadContent } from "@/content/load";
import { NAV_ITEMS } from "@/lib/site";
import { tx } from "@/lib/i18n/translate";

export default function SiteHeader() {
  const { settings } = loadContent();
  const items = NAV_ITEMS.map((item) => ({ href: item.href, label: tx(item.labelKey) }));
  return (
    <header className="sticky top-0 z-20 border-b border-line bg-surface short:relative">
      <div className="safe-x mx-auto flex h-16 max-w-6xl items-center justify-between short:h-12">
        <Link href="/" className="inline-flex min-h-11 items-center font-display text-lg tracking-wide">
          {settings.siteName}
        </Link>
        <HeaderNav items={items} label={tx("nav.label")} />
        <MobileNav items={items} menuLabel={tx("nav.menu")} closeLabel={tx("nav.close")} />
      </div>
    </header>
  );
}
