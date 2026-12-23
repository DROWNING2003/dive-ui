import { ArrowUpRight } from "lucide-react";
import Link from "next/link";
import { AbyssBackdrop } from "@/components/home/abyss-backdrop";
import { AbyssHero } from "@/components/home/abyss-hero";
import { BentoWall } from "@/components/home/bento-wall";
import { HeroCliPill } from "@/components/home/hero-cli-pill";
import { getMessages, normalizeLocale } from "@/lib/i18n";
import {
  Card,
  CardFrame,
  CardFrameAction,
  CardFrameDescription,
  CardFrameHeader,
  CardFrameTitle,
  CardPanel,
} from "@/registry/default/ui/card";

export default async function HomePage({
  params,
}: {
  params: Promise<{ lang: string }>;
}) {
  const { lang } = await params;
  const locale = normalizeLocale(lang);
  const msg = getMessages(locale);
  const t = msg.home;

  return (
    <div className="relative flex-1 overflow-x-clip">
      <AbyssBackdrop />

      {/* Full-bleed monochrome 35mm left-text / right-statue Hero */}
      <AbyssHero
        locale={locale}
        subtitle={t.subtitle}
        ctaPrimary={t.ctaPrimary}
        copiedLabel={msg.preview.copied}
      />

      {/* Production Component Showcase + Domain Directory */}
      <div className="relative border-t border-border/45">
        <div className="mx-auto w-full max-w-6xl px-4 pt-12 pb-16 sm:px-10 sm:pt-20 sm:pb-24">
          <div className="mb-10 flex items-end justify-between gap-4 border-b border-border/45 pb-5">
            <div>
              <p className="font-mono text-[11px] tracking-[0.22em] text-muted-foreground uppercase">
                {locale === "zh" ? "01 · 实时交互预览" : "01 · LIVE COMPONENTS"}
              </p>
              <h2 className="mt-2 text-xl font-medium tracking-tight text-foreground sm:text-2xl">
                {locale === "zh"
                  ? "真实可交互的生产级组件"
                  : "Production components, live in place"}
              </h2>
            </div>
            <Link
              href={`/${locale}/docs/components/button`}
              className="hidden items-center gap-1 font-mono text-xs text-muted-foreground transition-colors hover:text-foreground sm:inline-flex"
            >
              <span>
                {locale === "zh" ? "全部 300+ 组件" : "All 300+ components"}
              </span>
              <ArrowUpRight className="size-3.5" />
            </Link>
          </div>

          <BentoWall lang={locale} />

          {/* Category Directory Grid */}
          <div className="mt-20 border-t border-border/45 pt-14">
            <div className="mb-8 flex items-end justify-between gap-4">
              <div>
                <p className="font-mono text-[11px] tracking-[0.22em] text-muted-foreground uppercase">
                  {locale === "zh" ? "02 · 分类索引" : "02 · DIRECTORY"}
                </p>
                <h2 className="mt-2 text-xl font-medium tracking-tight text-foreground sm:text-2xl">
                  {locale === "zh" ? "按领域浏览组件库" : "Explore by domain"}
                </h2>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3 lg:gap-8">
              {t.categories.map((cat) => (
                <CardFrame
                  key={cat.title}
                  className="group w-full min-w-0 transition-colors after:pointer-events-none after:absolute after:-inset-[4px] after:-z-1 after:rounded-[calc(var(--radius-2xl)+4px)] after:border after:border-border/55"
                >
                  <CardFrameHeader>
                    <CardFrameTitle>
                      <Link
                        href={cat.href}
                        className="after:absolute after:inset-0"
                      >
                        {cat.title}
                      </Link>
                    </CardFrameTitle>
                    <CardFrameDescription className="font-mono text-xs">
                      {cat.count}
                    </CardFrameDescription>
                    <CardFrameAction>
                      <ArrowUpRight className="size-4 text-muted-foreground transition-transform duration-200 ease-[cubic-bezier(0.23,1,0.32,1)] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                    </CardFrameAction>
                  </CardFrameHeader>
                  <Card>
                    <CardPanel className="px-6 py-4 font-mono text-xs leading-relaxed text-muted-foreground">
                      {cat.items}
                    </CardPanel>
                  </Card>
                </CardFrame>
              ))}
            </div>
          </div>

          {/* Closing Monochrome Plume Plate */}
          <section className="relative mt-20 overflow-hidden rounded-2xl border border-border/60 bg-zinc-950 text-white">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0"
            >
              <img
                src="/brand/dive-plume-still.jpg"
                alt=""
                className="size-full object-cover object-[50%_26%] opacity-78 grayscale contrast-[1.08]"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/45 to-black/92" />
            </div>

            <div className="relative flex min-h-[340px] flex-col items-center justify-end px-6 pt-28 pb-12 text-center sm:min-h-[400px] sm:pb-14">
              <p className="font-mono text-xs tracking-[0.42em] text-white/65 uppercase">
                D I V E
              </p>
              <p className="mt-3 max-w-md text-pretty text-sm text-white/65">
                {locale === "zh"
                  ? "通过 @dive 命名空间或官方 MCP，一键拉取任意组件源码。"
                  : "Pull any component source via the @dive CLI registry or official MCP server."}
              </p>
              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <HeroCliPill
                  locale={locale}
                  copiedLabel={msg.preview.copied}
                  variant="hero"
                />
                <Link
                  href={`/${locale}/docs/mcp`}
                  className="inline-flex h-10 items-center gap-1.5 rounded-md border border-white/20 bg-black/45 px-4 font-mono text-xs text-white/80 backdrop-blur-md transition-colors hover:border-white/40 hover:text-white"
                >
                  <span>MCP</span>
                  <ArrowUpRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </section>

          {/* Quiet footer */}
          <footer className="mt-14 flex flex-wrap items-center justify-between gap-4 border-t border-border/45 pt-8 text-xs text-muted-foreground">
            <div className="flex items-center gap-5">
              <span className="font-medium text-foreground">
                {t.footerBrand}
              </span>
              <Link
                href={`/${locale}/docs`}
                className="transition-colors hover:text-foreground"
              >
                {msg.nav.docs}
              </Link>
              <Link
                href={`/${locale}/docs/mcp`}
                className="transition-colors hover:text-foreground"
              >
                MCP
              </Link>
              <Link
                href="/llms.txt"
                className="font-mono transition-colors hover:text-foreground"
              >
                llms.txt
              </Link>
            </div>
            <span className="font-mono">{t.footerAuthor}</span>
          </footer>
        </div>
      </div>
    </div>
  );
}
