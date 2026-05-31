#!/usr/bin/env node
/** i18nlint command-line interface. */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { cac } from "cac";
import pkg from "../package.json";
import { DEFAULT_CONFIG, loadConfig } from "./config.js";
import { lint } from "./index.js";
import { loadLocales } from "./load/discover.js";
import { printReport } from "./report/console.js";
import { toJSON } from "./report/json.js";
import { toMarkdown } from "./report/markdown.js";
import type { Report } from "./types.js";

const CONFIG_FILE = "i18nlint.config.json";
const cli = cac("i18nlint");

interface ScanOptions {
  config?: string;
  reference?: string;
  json?: string;
  md?: string;
  minCoverage?: string;
  maxErrors?: string;
  quiet?: boolean;
}

cli
  .command("scan [...paths]", "Lint locale files / directories")
  .option("--config <file>", "Path to a config file")
  .option("--reference <locale>", "Reference locale code (default: auto / en)")
  .option("--json <file>", "Write a JSON report to this path")
  .option("--md <file>", "Write a Markdown report to this path")
  .option("--min-coverage <n>", "Exit non-zero if avg coverage is below this (CI gate)")
  .option("--max-errors <n>", "Exit non-zero if total errors exceed this (CI gate)")
  .option("--quiet", "Hide info-level issues in the console")
  .example("  i18nlint scan ./locales")
  .example("  i18nlint scan ./locales --reference en --min-coverage 95")
  .example("  i18nlint scan ./locales --json report.json --md report.md")
  .action((paths: string[], options: ScanOptions) => {
    if (!paths || paths.length === 0) {
      console.error("i18nlint: provide at least one path (a locale file or directory).");
      process.exit(2);
    }
    try {
      const config = loadConfig(options.config);
      if (options.reference) config.reference = options.reference;

      const locales = loadLocales(paths);
      const report = lint(locales, { config, version: pkg.version });

      printReport(report, Boolean(options.quiet));

      if (options.json) {
        writeFileSync(resolve(options.json), toJSON(report));
        console.log(`\nWrote JSON report → ${options.json}`);
      }
      if (options.md) {
        writeFileSync(resolve(options.md), toMarkdown(report));
        console.log(`Wrote Markdown report → ${options.md}`);
      }

      const minCoverage =
        options.minCoverage !== undefined ? Number(options.minCoverage) : config.minCoverage;
      const maxErrors = options.maxErrors !== undefined ? Number(options.maxErrors) : Infinity;
      let failed = false;
      if (report.summary.coverage < minCoverage) {
        console.error(
          `\ni18nlint: coverage ${report.summary.coverage}% is below the minimum ${minCoverage}%.`,
        );
        failed = true;
      }
      if (report.summary.errors > maxErrors) {
        console.error(
          `i18nlint: ${report.summary.errors} error(s) exceed the maximum ${maxErrors}.`,
        );
        failed = true;
      }
      if (failed) process.exit(1);
    } catch (e) {
      console.error(`i18nlint: ${(e as Error).message}`);
      process.exit(2);
    }
  });

cli
  .command("report <input>", "Render a saved JSON report as Markdown")
  .option("--md <file>", "Write Markdown to this path instead of stdout")
  .action((input: string, options: { md?: string }) => {
    try {
      const report = JSON.parse(readFileSync(resolve(input), "utf8")) as Report;
      const md = toMarkdown(report);
      if (options.md) {
        writeFileSync(resolve(options.md), md);
        console.log(`Wrote ${options.md}`);
      } else {
        process.stdout.write(md);
      }
    } catch (e) {
      console.error(`i18nlint: ${(e as Error).message}`);
      process.exit(2);
    }
  });

cli
  .command("init", "Create an i18nlint config file with the defaults")
  .option("--force", "Overwrite an existing config")
  .action((options: { force?: boolean }) => {
    const file = resolve(CONFIG_FILE);
    if (existsSync(file) && !options.force) {
      console.error(`i18nlint: ${CONFIG_FILE} already exists (use --force to overwrite).`);
      process.exit(1);
    }
    const seeded = { ...DEFAULT_CONFIG, reference: "en" };
    writeFileSync(file, JSON.stringify(seeded, null, 2) + "\n");
    console.log(`Created ${CONFIG_FILE}`);
  });

cli.help();
cli.version(pkg.version);
cli.parse();
