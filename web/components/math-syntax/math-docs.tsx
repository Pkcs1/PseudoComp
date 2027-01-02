"use client";

import Link from "next/link";
import { ArrowRight, ExternalLink } from "lucide-react";
import { CopyButton } from "@/components/docs/copy-button";
import { MathFormula } from "@/components/math-syntax/math-formula";
import { useLocale, useT } from "@/lib/locale";
import { MATH_DOC_SECTIONS } from "@/lib/math-syntax/docs-content";

const STACK_GUIDE_URL = "https://docs.stack-assessment.org/en/Students/Answer_input/";

/** The Math Syntax mode of the docs page. */
export function MathDocs() {
  const locale = useLocale();
  const t = useT();
  const text = t.mathSyntax.docs;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="max-w-3xl">
          <h1 className="text-2xl font-bold tracking-tight text-[var(--nc-fg)] sm:text-[26px]">
            {text.title}
          </h1>
          <p className="mt-1 text-sm text-[var(--nc-fg-muted)]">{text.subtitle}</p>
        </div>
        <Link
          href="/practice?track=math"
          className="nc-press inline-flex items-center gap-1.5 rounded-lg border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-3.5 py-2 text-xs font-semibold text-[var(--nc-fg)] hover:border-[var(--nc-brand)]"
        >
          <span>{text.practiceCta}</span>
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      <nav aria-label={text.contents} className="flex flex-wrap gap-1.5">
        {MATH_DOC_SECTIONS.map((section) => (
          <a
            key={section.id}
            href={`#math-${section.id}`}
            className="rounded-full border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-2.5 py-1 text-[11px] font-semibold text-[var(--nc-fg-muted)] transition-colors hover:text-[var(--nc-fg)]"
          >
            {section.title[locale]}
          </a>
        ))}
      </nav>

      {MATH_DOC_SECTIONS.map((section) => (
        <section
          key={section.id}
          id={`math-${section.id}`}
          className="scroll-mt-20 rounded-2xl border border-[var(--nc-border-subtle)] bg-[var(--nc-bg-card)] p-4 shadow-xs sm:p-5"
        >
          <h2 className="text-lg font-bold tracking-tight text-[var(--nc-fg)]">
            {section.title[locale]}
          </h2>
          <p className="mt-1 text-sm leading-6 text-[var(--nc-fg-secondary)]">
            {section.intro[locale]}
          </p>

          <ul className="mt-3 divide-y divide-[var(--nc-border-subtle)] border-t border-[var(--nc-border-subtle)]">
            {section.rows.map((row) => (
              <li
                key={row.write}
                className="grid gap-x-6 gap-y-2 py-3 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]"
              >
                <div className="min-w-0 space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <code className="break-all rounded border border-[var(--nc-border)] bg-[var(--nc-bg-interactive)] px-1.5 py-0.5 font-mono text-[13px] font-semibold text-[var(--nc-fg)]">
                      {row.write}
                    </code>
                    <CopyButton text={row.write} ariaLabel={`${t.common.copy} ${row.write}`} />
                  </div>
                  {row.avoid ? (
                    <p className="text-xs text-[var(--nc-fg-muted)]">
                      {text.avoid}{" "}
                      <code className="break-all font-mono text-[12px] text-[var(--nc-hard)]">
                        {row.avoid}
                      </code>
                    </p>
                  ) : null}
                </div>
                <div className="min-w-0 space-y-1.5">
                  <div className="overflow-x-auto overflow-y-hidden py-1.5 text-lg text-[var(--nc-fg)]">
                    <MathFormula source={row.write} locale={locale} />
                  </div>
                  <p className="text-[13px] leading-5 text-[var(--nc-fg-secondary)]">
                    {row.note[locale]}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </section>
      ))}

      <p className="text-sm text-[var(--nc-fg-muted)]">
        {text.officialIntro}{" "}
        <a
          href={STACK_GUIDE_URL}
          target="_blank"
          rel="noopener"
          className="inline-flex items-center gap-1 font-semibold text-[var(--nc-brand)] hover:underline dark:text-[#5eead4]"
        >
          {text.officialLink}
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          <span className="sr-only">({text.newTab})</span>
        </a>
      </p>
    </div>
  );
}
