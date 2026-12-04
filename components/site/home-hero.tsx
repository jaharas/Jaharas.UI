import Image from "next/image";
import Link from "next/link";
import SplitText from "@/components/SplitText";
import FadeContent from "@/components/FadeContent";

export interface HomeHeroProps {
  /** e.g. "Collection · Winter 2026" */
  eyebrow: string;
  /** Collection name, set in Young Serif */
  title: string;
  /** One plain line with real facts (docs/lld.md A2) */
  summary: string;
  href: string;
  /** Our own photo of the collection. Until one exists, a labelled empty frame is shown. */
  image?: { src: string; alt: string };
}

/**
 * Home hero (docs/lld.md A5): one full-width collection photo, its name and
 * "See the collection". No carousel, gradient or overlay text on the photo.
 */
export function HomeHero({ eyebrow, title, summary, href, image }: HomeHeroProps) {
  return (
    <section
      aria-labelledby="home-hero-title"
      className="mx-auto grid w-full max-w-(--content-max) gap-6 px-(--gutter) pt-4 pb-12 md:pt-8 lg:grid-cols-12 lg:gap-8 lg:pb-24"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-paper-raised lg:col-span-7 lg:aspect-[5/6]">
        {image ? (
          <Image
            src={image.src}
            alt={image.alt}
            fill
            preload
            sizes="(min-width: 1200px) 700px, (min-width: 1024px) 58vw, 100vw"
            className="object-cover"
          />
        ) : (
          <div className="absolute inset-0 flex items-end border border-line p-4">
            <p className="text-[13px] leading-normal text-ink-soft">
              Collection photo: our own, on linen, 4:5, at least 2400 px wide.
            </p>
          </div>
        )}
      </div>

      <div className="flex flex-col justify-end lg:col-span-5 lg:pb-8">
        <p className="mb-4 text-[14px] font-semibold tracking-[0.02em] text-ink-soft lg:text-[15px]">
          {eyebrow}
        </p>

        <div id="home-hero-title">
          <SplitText
            tag="h1"
            text={title}
            trigger="load"
            splitType="words"
            effect="rise"
            mask
            delay={70}
            duration={0.9}
            textAlign="left"
            className="font-display text-[32px] leading-[1.1] font-normal text-ink lg:text-[52px]"
          />
        </div>

        <FadeContent trigger="mount" delay={0.35} duration={0.6} stagger={0.08}>
          <p className="mt-4 max-w-[34ch] text-[16px] leading-[1.6] text-ink lg:text-[17px]">{summary}</p>
          <span aria-hidden className="mt-6 block h-px w-12 bg-rose" />
          <Link
            href={href}
            className="mt-6 inline-flex min-h-11 items-center self-start text-[15px] font-semibold tracking-[0.02em] text-rose-ink underline decoration-rose decoration-[1.5px] underline-offset-[6px] transition-colors duration-(--dur-hover) hover:text-ink focus-visible:outline-[1.5px] focus-visible:outline-offset-4 focus-visible:outline-rose"
          >
            See the collection
          </Link>
        </FadeContent>
      </div>
    </section>
  );
}
