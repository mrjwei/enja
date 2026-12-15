"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { buildLayerZip, detectTokenFormat, runPlayground, TOKEN_FORMATS, type PlaygroundInput, type PlaygroundOptions, type PlaygroundResult, type TokenFormat } from "../../../../core/playground/index";
import { OverridesTable, type OverrideLabels } from "@/components/OverridesTable";
import { Specimen } from "@/components/Specimen";
import { useLanguage } from "@/components/LanguageProvider";
import { SAMPLE_TOKENS_TEXT } from "@/lib/sample-tokens";
import { playgroundData } from "@/lib/playground-data";
import { TRY_COPY } from "@/lib/try-copy";

export interface EnumOption {
  value: string;
  en: string;
  ja: string;
}

interface Props {
  surfaces: EnumOption[];
  sectors: EnumOption[];
  labels: OverrideLabels;
}

interface Upload {
  filename: string;
  text: string;
}

const field = "mt-1 block w-full rounded-md border border-stone-300 bg-white px-3 py-2 text-sm";

export function TryClient({ surfaces, sectors, labels }: Props) {
  const { lang } = useLanguage();
  const t = TRY_COPY[lang];
  const [pasted, setPasted] = useState("");
  const [uploads, setUploads] = useState<Upload[]>([]);
  const [format, setFormat] = useState<TokenFormat | "auto">("auto");
  const [surface, setSurface] = useState("web-app");
  const [sector, setSector] = useState("tech");
  const [result, setResult] = useState<PlaygroundResult | null>(null);
  // What the shown result was generated from, so the download matches it even if the controls change later.
  const [ran, setRan] = useState<{ options: PlaygroundOptions; inputs: PlaygroundInput[] } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [downloadError, setDownloadError] = useState<string | null>(null);

  const fileInput = useRef<HTMLInputElement>(null);
  const readSeq = useRef(0);

  const reset = () => {
    setResult(null);
    setError(null);
    setDownloadError(null);
  };

  const currentInputs = useMemo<Array<{ filename?: string; text: string }>>(() => {
    const files = uploads.filter((u) => u.text.trim());
    return files.length > 0 ? files : pasted.trim() ? [{ text: pasted }] : [];
  }, [uploads, pasted]);
  const usingFiles = uploads.some((u) => u.text.trim());
  const detected = currentInputs.length > 0 ? detectTokenFormat(currentInputs[0].text, currentInputs[0].filename) : undefined;

  const onFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return; // picker cancelled: keep what is loaded
    const seq = ++readSeq.current;
    try {
      const read = await Promise.all([...files].map(async (f) => ({ filename: f.name, text: await f.text() })));
      if (seq !== readSeq.current) return; // a newer selection superseded this one
      setUploads(read);
      reset();
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const clearFiles = () => {
    readSeq.current++;
    setUploads([]);
    if (fileInput.current) fileInput.current.value = "";
    reset();
  };

  const loadSample = () => {
    clearFiles();
    setPasted(SAMPLE_TOKENS_TEXT);
    setFormat("auto");
    run([{ text: SAMPLE_TOKENS_TEXT }], "auto");
  };

  // `/try/?sample` opens with the sample already generated, so the specimen can be linked to and checked.
  useEffect(() => {
    if (new URLSearchParams(window.location.search).has("sample")) loadSample();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // The specimen reads the full CSS (project base values included); the downloaded tokens.css carries only the ja layer.
  const emittedCss = result?.previewCss ?? result?.files.find((f) => f.filename === "tokens.css")?.content;
  const tokensCss = emittedCss === undefined ? null : emittedCss + (result?.specimenCss ?? "");

  const download = () => {
    if (!result || !ran) return;
    setDownloadError(null);
    try {
      const zip = buildLayerZip(result, ran.options, ran.inputs);
      const url = URL.createObjectURL(new Blob([zip as BlobPart], { type: "application/zip" }));
      const a = document.createElement("a");
      a.href = url;
      a.download = "enja-layer.zip";
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (e) {
      setDownloadError((e as Error).message);
    }
  };

  const run = (override?: PlaygroundInput[], formatOverride?: TokenFormat | "auto") => {
    const inputs = override ?? currentInputs;
    if (inputs.length === 0) {
      setResult(null);
      setError(t.noInput);
      return;
    }
    const effectiveFormat = formatOverride ?? format;
    try {
      const options: PlaygroundOptions = {
        inputs,
        format: effectiveFormat === "auto" ? undefined : effectiveFormat,
        surface_scope: surface as PlaygroundOptions["surface_scope"],
        empirical_sector: sector as PlaygroundOptions["empirical_sector"],
        locale_mode: "bilingual-en-ja",
      };
      const out = runPlayground(options, playgroundData);
      setRan({ options, inputs });
      setResult(out);
      setError(null);
    } catch (e) {
      setResult(null);
      setError((e as Error).message);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="max-w-3xl">
      <h1 className="text-2xl font-semibold">{t.title}</h1>
      <p className="mt-2 text-stone-700">{t.intro}</p>
      <p className="mt-1 text-sm text-stone-600">{t.privacy}</p>

      <div className="mt-6 space-y-4">
        <label className="block text-sm font-medium">
          {t.pasteLabel}
          <textarea
            className={`${field} h-48 font-mono`}
            value={pasted}
            placeholder={t.pastePlaceholder}
            onChange={(e) => {
              setPasted(e.target.value);
              reset();
            }}
            spellCheck={false}
          />
        </label>

        <button type="button" onClick={loadSample} className="text-sm text-blue-700 underline">
          {t.loadSample}
        </button>

        <div>
          <label className="block text-sm font-medium">
            {t.uploadLabel}
            <input
              ref={fileInput}
              type="file"
              multiple
              accept=".json,.css,.md,.markdown,text/plain,application/json"
              className={field}
              onChange={(e) => void onFiles(e.target.files)}
            />
          </label>
          <p className="mt-1 text-xs text-stone-600">{t.uploadHint}</p>
          {usingFiles && pasted.trim() && <p className="mt-1 text-sm text-amber-900">{t.pasteIgnored}</p>}
          {uploads.length > 0 && (
            <p className="mt-1 text-sm">
              {t.filesLoaded(uploads.length)}{" "}
              <button type="button" className="text-blue-700 underline" onClick={clearFiles}>
                {t.clearFiles}
              </button>
            </p>
          )}
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <label className="block text-sm font-medium">
            {t.formatLabel}
            <select className={field} value={format} onChange={(e) => {
                setFormat(e.target.value as TokenFormat | "auto");
                reset();
              }}>
              <option value="auto">{t.formatAuto}</option>
              {TOKEN_FORMATS.map((f) => (
                <option key={f} value={f}>
                  {t.formats[f]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            {t.surfaceLabel}
            <select className={field} value={surface} onChange={(e) => {
                setSurface(e.target.value);
                reset();
              }}>
              {surfaces.map((o) => (
                <option key={o.value} value={o.value}>
                  {o[lang]}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            {t.sectorLabel}
            <select className={field} value={sector} onChange={(e) => {
                setSector(e.target.value);
                reset();
              }}>
              {sectors.map((o) => (
                <option key={o.value} value={o.value}>
                  {o[lang]}
                </option>
              ))}
            </select>
          </label>
        </div>

        {format === "auto" && detected && <p className="text-sm text-stone-600">{t.detectedAs(t.formats[detected])}</p>}

        <button type="button" onClick={() => run()} className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800">
          {t.run}
        </button>
      </div>

      <div className="mt-8" aria-live="polite">
        {error && (
          <div role="alert" className="rounded-md border border-red-300 bg-red-50 p-3 text-sm text-red-900">
            <p className="font-medium">{t.errorHeading}</p>
            <p className="mt-1" lang="en">{error}</p>
          </div>
        )}
        {result && (
          <section>
            <h2 className="text-lg font-semibold">{t.resultHeading}</h2>
            <p className="mt-1 text-sm">{t.filesEmitted(result.files.length, result.overrides.length)}</p>
            <button type="button" onClick={download} className="mt-2 rounded-md border border-blue-700 px-3 py-1.5 text-sm font-medium text-blue-700 hover:bg-blue-50">
              {t.download}
            </button>
            <p className="mt-1 text-xs text-stone-600">{t.downloadHint}</p>
            {downloadError && (
              <p role="alert" lang="en" className="mt-1 text-sm text-red-900">{downloadError}</p>
            )}
            <h3 className="mt-4 text-sm font-semibold">{t.warningsHeading}</h3>
            {result.warnings.length === 0 ? (
              <p className="mt-1 text-sm text-stone-600">{t.noWarnings}</p>
            ) : (
              <ul className="mt-1 space-y-1 text-sm">
                {result.warnings.map((w, i) => (
                  <li key={i} className="rounded border border-amber-300 bg-amber-50 px-3 py-2 text-amber-950">
                    <span className="font-medium">{t.warningCodes[w.code] ?? w.code}</span>
                    {w.path && <code className="ml-2 text-xs">{w.path}</code>}
                    <span className="block" lang="en">{w.message}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        )}
      </div>

      </div>

      {result && tokensCss && (
        <div className="mt-8">
          <Specimen tokensCss={tokensCss} />
        </div>
      )}

      {result && (
        <div className="mt-8">
          <OverridesTable overrides={result.overrides} labels={labels} />
        </div>
      )}
    </div>
  );
}
