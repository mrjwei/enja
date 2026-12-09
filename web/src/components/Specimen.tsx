"use client";

import { useId, useMemo, useState } from "react";
import { useLanguage } from "./LanguageProvider";
import { scopeTokensCss } from "@/lib/scope-css";
import { SPECIMEN, SPECIMEN_UI, type SpecimenContent } from "@/lib/specimen-copy";

const SCOPE = ".enja-specimen";

// Layout only; every colour, size and font comes from the emitted tokens. All selectors are scoped.
const LAYOUT_CSS = `
${SCOPE} { display: grid; gap: 24px; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); }
${SCOPE} .col { background: var(--color-semantic-surface-canvas, #fff); color: var(--color-semantic-text-primary, #111);
  border: 1px solid var(--color-semantic-border-subtle, #ccc); border-radius: var(--radius-card, 8px); padding: var(--space-6, 24px);
  font-family: var(--font-family-sans, sans-serif); font-size: var(--font-size-body, 16px); line-height: var(--font-line-height-body, 1.5);
  font-weight: var(--font-weight-regular, 400); letter-spacing: var(--font-letter-spacing-body, 0); }
${SCOPE} h3 { margin: 0 0 var(--space-2, 8px); font-size: var(--font-size-heading, 28px); line-height: var(--font-line-height-heading, 1.3);
  font-weight: var(--font-weight-heading, 600); letter-spacing: var(--font-letter-spacing-heading, 0); }
${SCOPE} h4 { margin: var(--space-6, 24px) 0 var(--space-2, 8px); font-size: var(--font-size-body, 16px); font-weight: var(--font-weight-heading, 600); }
${SCOPE} p { margin: 0 0 var(--space-3, 12px); }
${SCOPE} .lead { color: var(--color-semantic-text-secondary, #555); }
${SCOPE} label { display: block; margin-top: var(--space-3, 12px); font-size: var(--font-size-caption, 14px); font-weight: var(--font-weight-heading, 600); }
${SCOPE} input { display: block; width: 100%; box-sizing: border-box; min-height: var(--size-target-aa-minimum, 24px); margin-top: var(--space-1, 4px);
  padding: var(--space-2, 8px) var(--space-3, 12px); font: inherit; color: inherit; background: var(--color-semantic-surface-canvas, #fff);
  border: 1px solid var(--color-semantic-border-control, #666); border-radius: var(--radius-control, 8px); }
${SCOPE} table { width: 100%; border-collapse: collapse; font-size: var(--font-size-caption, 14px); }
${SCOPE} th, ${SCOPE} td { padding: var(--space-2, 8px); border-bottom: 1px solid var(--color-semantic-border-subtle, #ccc); text-align: left; }
${SCOPE} th.num, ${SCOPE} td.num { text-align: right; font-variant-numeric: tabular-nums; }
${SCOPE} .actions { display: flex; flex-wrap: wrap; gap: var(--space-3, 12px); margin-top: var(--space-6, 24px); }
${SCOPE} button { min-height: var(--size-target-touch-recommended, 44px); padding: 0 var(--space-4, 16px); font: inherit; font-weight: var(--font-weight-heading, 600);
  border-radius: var(--radius-control, 8px); border: 1px solid var(--color-semantic-accent-primary, #2b5fd9); cursor: pointer; }
${SCOPE} button.primary { background: var(--color-semantic-accent-primary, #2b5fd9); color: var(--color-semantic-text-inverse, #fff); }
${SCOPE} button.secondary { background: transparent; color: var(--color-semantic-accent-primary, #2b5fd9); }
`;

function Column({ lang, content }: { lang: "en" | "ja"; content: SpecimenContent }) {
  const id = useId();
  const f = content.fields;
  return (
    <div className="col" lang={lang}>
      <h3>{content.heading}</h3>
      <p className="lead">{content.lead}</p>
      <p>{content.body}</p>

      <h4>{content.formTitle}</h4>
      <form onSubmit={(e) => e.preventDefault()}>
        <label htmlFor={`${id}-name`}>{f.name}</label>
        <input id={`${id}-name`} autoComplete="off" />
        {f.furigana && (
          <>
            <label htmlFor={`${id}-kana`}>{f.furigana}</label>
            <input id={`${id}-kana`} lang="ja" autoComplete="off" />
          </>
        )}
        <label htmlFor={`${id}-postal`}>{f.postal}</label>
        <input id={`${id}-postal`} inputMode="numeric" autoComplete="off" />
        <label htmlFor={`${id}-phone`}>{f.phone}</label>
        <input id={`${id}-phone`} type="tel" autoComplete="off" />
        <div className="actions">
          <button type="submit" className="primary">{content.primary}</button>
          <button type="button" className="secondary">{content.secondary}</button>
        </div>
      </form>

      <h4>{content.tableTitle}</h4>
      <table>
        <thead>
          <tr>
            <th scope="col">{content.tableHead[0]}</th>
            <th scope="col" className="num">{content.tableHead[1]}</th>
            <th scope="col" className="num">{content.tableHead[2]}</th>
          </tr>
        </thead>
        <tbody>
          {content.tableRows.map((row) => (
            <tr key={row[0]}>
              <th scope="row">{row[0]}</th>
              <td className="num">{row[1]}</td>
              <td className="num">{row[2]}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Live EN and JA columns styled by the emitted tokens.css, scoped to this component. */
export function Specimen({ tokensCss }: { tokensCss: string }) {
  const { lang } = useLanguage();
  const t = SPECIMEN_UI[lang];
  const [after, setAfter] = useState(true);
  const css = useMemo(() => scopeTokensCss(tokensCss, SCOPE, after), [tokensCss, after]);

  return (
    <section aria-labelledby="specimen-heading">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 id="specimen-heading" className="text-lg font-semibold">{t.heading}</h2>
        <div role="group" aria-label={t.toggleLabel} className="inline-flex rounded-md border border-stone-300 bg-stone-50 p-0.5 text-sm">
          {([false, true] as const).map((isAfter) => (
            <button
              key={String(isAfter)}
              type="button"
              aria-pressed={after === isAfter}
              onClick={() => setAfter(isAfter)}
              className={`rounded px-3 py-1 ${after === isAfter ? "bg-blue-700 text-white" : "text-stone-700 hover:bg-stone-200/70"}`}
            >
              {isAfter ? t.after : t.before}
            </button>
          ))}
        </div>
      </div>
      <p className="mt-1 text-sm text-stone-600">{after ? t.afterNote : t.beforeNote}</p>
      <style>{`${LAYOUT_CSS}\n${css}`}</style>
      <div className="enja-specimen mt-4">
        <Column lang="en" content={SPECIMEN.en} />
        <Column lang="ja" content={SPECIMEN.ja} />
      </div>
    </section>
  );
}
