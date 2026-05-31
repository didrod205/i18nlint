import pc from "picocolors";
import type { LocaleReport, Report, Severity } from "../types.js";

const MARK: Record<Severity, (s: string) => string> = {
  error: (s) => pc.red(s),
  warning: (s) => pc.yellow(s),
  info: (s) => pc.blue(s),
};
const SIGN: Record<Severity, string> = { error: "✗", warning: "⚠", info: "ℹ" };

function gradeColor(grade: string, text: string): string {
  if (grade === "A") return pc.green(text);
  if (grade === "B") return pc.cyan(text);
  if (grade === "C") return pc.yellow(text);
  return pc.red(text);
}

/** Print a report to the console. When `quiet`, info-level issues are hidden. */
export function printReport(report: Report, quiet = false): void {
  for (const l of report.locales) printLocale(l, quiet);

  const s = report.summary;
  const head = gradeColor(s.grade, `${s.score}/100 (${s.grade})`);
  console.log(
    `\n${pc.bold("Overall")}  ${head}  ` +
      `ref ${pc.cyan(report.reference)}, ${s.coverage}% avg coverage, ` +
      `${pc.red(`${s.errors} error(s)`)}, ${pc.yellow(`${s.warnings} warning(s)`)}, ${s.infos} info`,
  );
}

function printLocale(l: LocaleReport, quiet: boolean): void {
  const tag = l.isReference ? pc.dim(" (reference)") : "";
  const head = gradeColor(l.grade, `${l.score}/100 (${l.grade})`);
  console.log(
    `\n${pc.bold(l.locale)}${tag}  ${head}  ` +
      pc.dim(`${l.coverage}% coverage · ${l.translatedKeys}/${l.referenceKeys} keys · ${l.source}`),
  );

  const issues = quiet ? l.issues.filter((i) => i.severity !== "info") : l.issues;
  if (issues.length === 0) {
    console.log(`  ${pc.green("✓")} ${pc.dim("no issues")}`);
    return;
  }
  for (const i of issues) {
    console.log(`  ${MARK[i.severity](SIGN[i.severity])} ${i.message}`);
    if (i.fix) console.log(`      ${pc.dim("→")} ${pc.dim(i.fix)}`);
  }
}
