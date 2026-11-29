import { Fragment, type ReactNode } from "react";
import { formulaUnits } from "@/lib/formula";
import { translateRules } from "@/lib/ml";

/**
 * Layout primitives of /ml (SPEC round 23). Every method section is two
 * layers: an open one a shopper can read (Summary, Figure + ReadNote) and a
 * collapsed one holding the statistics (Tech).
 */

/**
 * A formula or definition, in mono on a sunken block. It wraps (at spaces,
 * "·" included) instead of scrolling, so a phone shows the whole of it.
 */
export function Formula({ children }: { children: ReactNode }) {
  return (
    <p className="tabular border-2 border-border bg-surface-muted px-3 py-2 text-sm break-words whitespace-normal">
      {/* Plain text breaks only between `formulaUnits` (each nowrap): Thai
          words never split ("ต่ำ|สุด") and short math runs stay whole;
          every character of the source is kept. */}
      {typeof children === "string"
        ? formulaUnits(children).map((unit, i) => (
            <Fragment key={i}>
              {i > 0 && " "}
              <span className="whitespace-nowrap">{unit}</span>
            </Fragment>
          ))
        : children}
    </p>
  );
}

/** A table wider than a phone: scrolls inside itself, with a visible cue below md. */
export function ScrollTable({ children }: { children: ReactNode }) {
  return (
    <div className="space-y-1">
      <div className="overflow-x-auto">{children}</div>
      <p className="text-xs text-subtle md:hidden" aria-hidden>
        เลื่อนตารางไปทางขวาได้ →
      </p>
    </div>
  );
}

/** A titled block inside the technical layer. */
export function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="space-y-2">
      <h3 className="display text-lg">{title}</h3>
      <div className="max-w-3xl space-y-2 text-sm leading-relaxed">{children}</div>
    </div>
  );
}

/**
 * One method: a shopper-language heading with the method's name as the
 * secondary line, then the summary, the figures and the technical layer.
 */
export function Method({
  id,
  index,
  title,
  method,
  summary,
  children,
}: {
  id: string;
  index: number;
  title: string;
  method: string;
  summary: ReactNode;
  children: ReactNode;
}) {
  return (
    // lg+: the header is sticky (~141 px), so anchors stop 160 px below the top.
    <section id={id} className="scroll-mt-20 space-y-6 border-t-[3px] border-border pt-8 lg:scroll-mt-40">
      <div>
        <p className="tabular text-xs text-muted">วิธีที่ {index}</p>
        <h2 className="display text-2xl sm:text-3xl">{title}</h2>
        <p className="mt-1 text-sm text-muted">วิธีที่ใช้: {method}</p>
      </div>
      {summary}
      {children}
    </section>
  );
}

/**
 * The three labelled lines that open a method. Plain Thai only: no symbol
 * or statistics term (β, R², SD, residual, centroid, ...) belongs here.
 */
export function Summary({ question, where, latest }: { question: ReactNode; where: ReactNode; latest: ReactNode }) {
  const rows: { label: string; value: ReactNode }[] = [
    { label: "ตอบคำถามอะไร", value: question },
    { label: "ใช้ตรงไหนบนเว็บ", value: where },
    { label: "ผลล่าสุด", value: latest },
  ];
  return (
    <div className="max-w-3xl border-2 border-border bg-surface-muted p-4">
      <h3 className="display text-lg">สรุปสั้น</h3>
      <dl className="mt-2 space-y-2 text-sm leading-relaxed">
        {rows.map((row) => (
          <div key={row.label} className="grid gap-x-3 sm:grid-cols-[9rem_minmax(0,1fr)]">
            <dt className="font-semibold">{row.label}</dt>
            <dd className="min-w-0">{row.value}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

/** A chart card: title, the chart, then its own reading note and worked example. */
export function Figure({ title, children }: { title: string; children: ReactNode }) {
  return (
    <div className="card min-w-0 space-y-3 p-4 sm:p-5">
      <h3 className="display text-lg">{title}</h3>
      {children}
    </div>
  );
}

/**
 * How to read the chart right above it: at most three items, one sentence
 * each. Empty items (a threshold the payload lacks) are dropped.
 */
export function ReadNote({ items }: { items: ReactNode[] }) {
  const shown = items.filter((item) => item !== null && item !== undefined && item !== false && item !== "");
  if (shown.length === 0) return null;
  return (
    <div className="max-w-3xl space-y-1 border-l-[3px] border-border pl-3 text-sm leading-relaxed">
      <p className="font-semibold">อ่านกราฟนี้อย่างไร</p>
      <ul className="list-outside list-disc space-y-1 pl-5">
        {shown.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    </div>
  );
}

/** The worked example under a chart, from the live payload. */
export function Example({ children }: { children: ReactNode }) {
  return <p className="max-w-3xl text-sm leading-relaxed">{children}</p>;
}

/**
 * The second layer of a method: formulas, symbol definitions, tables,
 * diagnostics and limits, closed by default. `contents` says what is inside.
 */
export function Tech({ contents, children }: { contents: string; children: ReactNode }) {
  return (
    <details className="group border-2 border-border">
      <summary className="flex min-h-11 items-center justify-between gap-3 px-3 py-2 text-sm font-semibold">
        <span>รายละเอียดเชิงเทคนิค: {contents}</span>
        <span aria-hidden className="disclosure" />
      </summary>
      <div className="space-y-6 border-t-2 border-border p-3 sm:p-4">{children}</div>
    </details>
  );
}

/** Shown where a chart needs data the current payload does not have yet. */
export function NotYet({ what }: { what: string }) {
  return (
    <p className="border-2 border-border bg-surface-muted p-4 text-sm text-muted">
      ยังไม่มีข้อมูล {what} ในผลการ train รอบนี้ กราฟจะขึ้นหลังระบบ train รอบถัดไป
    </p>
  );
}

/** Legacy text rules of payloads before 2026.11-v13, with Thai feature names. */
export function RulesText({ rules }: { rules: unknown }) {
  return (
    <pre className="max-h-80 overflow-auto border-2 border-border bg-surface-muted p-3 text-xs leading-relaxed text-muted">
      {typeof rules === "string" ? translateRules(rules) : "–"}
    </pre>
  );
}
