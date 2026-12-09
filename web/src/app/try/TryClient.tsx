"use client";

import { useState } from "react";
import { detectTokenFormat, runPlayground } from "../../../../core/playground/index";
import { playgroundData } from "@/lib/playground-data";

/** Placeholder shell: proves `core/` runs client-side. The input panel and specimen land in P6-3 onward. */
export function TryClient() {
  const [text, setText] = useState("");
  const [out, setOut] = useState("");

  const run = () => {
    try {
      const result = runPlayground(
        { inputs: [{ text }], surface_scope: "web-app", empirical_sector: "tech", locale_mode: "bilingual-en-ja" },
        playgroundData,
      );
      setOut(`${detectTokenFormat(text)}: ${result.files.length} files`);
    } catch (e) {
      setOut(String((e as Error).message));
    }
  };

  return (
    <main className="mx-auto max-w-3xl p-6">
      <h1 className="text-2xl font-semibold">Try enja</h1>
      <textarea className="mt-4 h-40 w-full border p-2 font-mono" value={text} onChange={(e) => setText(e.target.value)} />
      <button className="mt-2 border px-3 py-1" onClick={run}>Run</button>
      <p className="mt-2" role="status">{out}</p>
    </main>
  );
}
