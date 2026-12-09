#!/usr/bin/env node
/**
 * enja <command>
 *   init     scaffold a project-guardrails manifest
 *   layer    export tokens and DESIGN.md from a manifest
 *   check    audit a page against the guardrails
 *   doctor   check a project against the enja-ready contract
 *   explain  show the evidence behind a token or rule
 */
import fs from "node:fs";
import { fileURLToPath } from "node:url";
import pkg from "../package.json" with { type: "json" };
import { checkMain } from "./check.js";
import { doctorMain } from "./doctor.js";
import { explainMain } from "./explain.js";
import { initMain } from "./init.js";
import { runLayerCli } from "./layer.js";

interface Command {
  summary: string;
  run: (argv: string[]) => number | Promise<number>;
}

export const COMMANDS: Record<string, Command> = {
  init: { summary: "Scaffold a project-guardrails.yaml for this project", run: initMain },
  layer: { summary: "Export DESIGN.md and tokens from a project-guardrails.yaml", run: runLayerCli },
  check: { summary: "Audit a page against the EN/JA guardrails", run: checkMain },
  doctor: { summary: "Check a project against the enja-ready contract", run: doctorMain },
  explain: { summary: "Explain a guardrail or rule", run: explainMain },
};

export const helpText = () =>
  `Usage: enja <command> [options]

Commands:
${Object.entries(COMMANDS)
  .map(([name, c]) => `  ${name.padEnd(8)} ${c.summary}`)
  .join("\n")}

Options:
  -h, --help       Show help (also: enja <command> --help)
  -v, --version    Print the version`;

/** Dispatch argv (without node and script) and return the exit code. Unknown command: 2. */
export async function main(argv: string[]): Promise<number> {
  const [cmd, ...rest] = argv;
  if (cmd === undefined || cmd === "-h" || cmd === "--help" || cmd === "help") {
    console.log(helpText());
    return cmd === undefined ? 2 : 0;
  }
  if (cmd === "-v" || cmd === "--version") {
    console.log(pkg.version);
    return 0;
  }
  const command = Object.hasOwn(COMMANDS, cmd) ? COMMANDS[cmd] : undefined;
  if (!command) {
    console.error(`Unknown command "${cmd}".\n\n${helpText()}`);
    return 2;
  }
  try {
    return await command.run(rest);
  } catch (e) {
    console.error(e instanceof Error ? e.message : e);
    return 2;
  }
}

if (process.argv[1] && fs.realpathSync(process.argv[1]) === fs.realpathSync(fileURLToPath(import.meta.url))) {
  main(process.argv.slice(2)).then((code) => {
    process.exitCode = code;
  });
}
