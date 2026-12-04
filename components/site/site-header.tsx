import Link from "next/link";
import StaggeredMenu, { type StaggeredMenuItem } from "@/components/StaggeredMenu";

// Routes from docs/lld.md A4.
const menuItems: StaggeredMenuItem[] = [
  { label: "Shop all", ariaLabel: "Shop all jewellery", link: "/shop" },
  { label: "Our story", ariaLabel: "Read our story", link: "/our-story" },
  { label: "Materials", ariaLabel: "What our pieces are made of", link: "/materials" },
  { label: "Care", ariaLabel: "How to care for bead jewellery", link: "/care" },
  { label: "Track an order", ariaLabel: "Track an order", link: "/track" },
  { label: "Account", ariaLabel: "Sign in or view your account", link: "/account" },
];

const helpItems = [
  { label: "Delivery", link: "/delivery" },
  { label: "Returns", link: "/returns" },
  { label: "Contact", link: "/contact" },
];

const actionClass =
  "inline-flex min-h-11 items-center px-2 text-[15px] font-semibold tracking-[0.02em] text-ink " +
  "underline-offset-[6px] decoration-rose decoration-[1.5px] transition-colors duration-(--dur-hover) " +
  "hover:underline focus-visible:outline-[1.5px] focus-visible:outline-offset-2 focus-visible:outline-rose";

/**
 * Shop header: wordmark, Search, Bag and the full-screen menu.
 * The bag count is a placeholder until the cart API (A7) is wired up.
 */
export function SiteHeader({ bagCount = 0 }: { bagCount?: number }) {
  return (
    <StaggeredMenu
      isFixed
      position="right"
      items={menuItems}
      socialItems={helpItems}
      socialsTitle="Help"
      displaySocials
      displayItemNumbering
      colors={["var(--line)", "var(--rose)"]}
      menuButtonColor="var(--ink)"
      openMenuButtonColor="var(--ink)"
      changeMenuColorOnOpen={false}
      accentColor="var(--rose-ink)"
      logo={
        <Link
          href="/"
          className="font-display text-[24px] leading-none text-ink focus-visible:outline-[1.5px] focus-visible:outline-offset-4 focus-visible:outline-rose"
        >
          Jaharas
        </Link>
      }
      headerActions={
        <>
          <Link href="/search" className={actionClass}>
            Search
          </Link>
          <Link
            href="/cart"
            className={actionClass}
            aria-label={`Bag, ${bagCount} ${bagCount === 1 ? "item" : "items"}`}
          >
            Bag <span className="ml-1 tabular-nums">({bagCount})</span>
          </Link>
        </>
      }
    />
  );
}
