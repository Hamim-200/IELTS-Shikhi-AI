import { Fragment, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Inbox } from "lucide-react";
import { toBlocks, toPieces, toSections } from "@/lib/learning/rich-text";
import { cn } from "@/lib/utils";

// Small building blocks shared by the dashboard pages.

export const button =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-semibold text-primary-foreground outline-none transition-[filter] hover:brightness-110 focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60";
export const buttonOutline =
  "inline-flex h-10 items-center justify-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-semibold text-foreground outline-none transition-colors hover:border-primary/40 focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-60";
export const inputBox =
  "w-full rounded-xl border border-border bg-muted/40 px-3.5 py-2.5 text-sm text-foreground outline-none transition-colors placeholder:text-muted-foreground/70 hover:border-primary/30 focus:border-primary focus:bg-card focus:ring-4 focus:ring-primary/10";

export function Page({ children, narrow }: { children: ReactNode; narrow?: boolean }) {
  return <div className={cn("mx-auto space-y-6", narrow ? "max-w-3xl" : "max-w-6xl")}>{children}</div>;
}

export function Heading({ title, text, back, children }: { title: string; text?: ReactNode; back?: { href: string; label: string }; children?: ReactNode }) {
  return (
    <div>
      {back && (
        <Link href={back.href} className="mb-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary hover:underline">
          <ArrowLeft aria-hidden="true" className="size-4" />
          {back.label}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="min-w-0">
          <h1 className="font-heading text-2xl font-bold text-foreground">{title}</h1>
          {text && <div className="mt-1 max-w-2xl text-muted-foreground">{text}</div>}
        </div>
        {children && <div className="flex flex-wrap gap-2">{children}</div>}
      </div>
    </div>
  );
}

export function Card({ title, action, children, className }: { title?: ReactNode; action?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cn("rounded-2xl border border-border bg-card p-5 shadow-soft sm:p-6", className)}>
      {(title || action) && (
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          {title && <h2 className="font-heading text-lg font-bold text-foreground">{title}</h2>}
          {action}
        </div>
      )}
      {children}
    </section>
  );
}

const tones = {
  plain: "bg-muted text-muted-foreground",
  blue: "bg-secondary text-secondary-foreground",
  green: "bg-success/10 text-success",
  amber: "bg-highlight/20 text-warning dark:text-highlight",
  red: "bg-destructive/10 text-destructive",
};
export function Tag({ tone = "plain", children }: { tone?: keyof typeof tones; children: ReactNode }) {
  return <span className={cn("inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-semibold", tones[tone])}>{children}</span>;
}

export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-2xl border border-dashed border-border bg-card px-6 py-12 text-center text-muted-foreground">
      <Inbox aria-hidden="true" className="size-9 text-primary/50" />
      <div>{children}</div>
    </div>
  );
}

export function Bar({ value, label }: { value: number; label: string }) {
  return (
    <div role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100} aria-label={label} className="h-2 overflow-hidden rounded-full bg-muted">
      <div className={cn("h-full rounded-full", value >= 100 ? "bg-success" : "bg-primary")} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

export function Stats({ items }: { items: { label: string; value: ReactNode; hint?: string }[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
      {items.map((item) => (
        <li key={item.label} className="rounded-2xl border border-border bg-card p-4 shadow-soft">
          <p className="font-heading text-2xl font-extrabold tabular-nums text-foreground">{item.value}</p>
          <p className="text-sm font-medium text-foreground">{item.label}</p>
          {item.hint && <p className="text-xs text-muted-foreground">{item.hint}</p>}
        </li>
      ))}
    </ul>
  );
}

/** One line of lesson text with bold and italics. */
function Inline({ text }: { text: string }) {
  return toPieces(text).map((piece, index) => {
    if (piece.bold) return <strong key={index} className="font-semibold">{piece.text}</strong>;
    return piece.italic ? <em key={index}>{piece.text}</em> : <Fragment key={index}>{piece.text}</Fragment>;
  });
}

/** Lesson text: "## Heading" plus lists, bold and italics. */
export function Prose({ text, lang }: { text: string; lang?: string }) {
  return (
    <div lang={lang} className="space-y-5 leading-relaxed text-foreground">
      {toSections(text).map((section, index) => (
        <section key={index} className="space-y-2">
          {section.title && <h3 className="font-heading text-base font-bold">{section.title}</h3>}
          {toBlocks(section.text).map((block, b) => {
            if (block.type === "p") return <p key={b}>{block.items.map((item, i) => <Fragment key={i}>{i > 0 && <br />}<Inline text={item} /></Fragment>)}</p>;
            const List = block.type;
            return <List key={b} className={cn("space-y-1 pl-5 marker:text-primary", block.type === "ul" ? "list-disc" : "list-decimal marker:font-semibold")}>{block.items.map((item, i) => <li key={i}><Inline text={item} /></li>)}</List>;
          })}
        </section>
      ))}
    </div>
  );
}

export function DataTable({ rows }: { rows: string[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[420px] border-collapse text-left text-sm">
        <thead>
          <tr>{rows[0]?.map((cell) => <th key={cell} scope="col" className="border border-border bg-muted px-3 py-2 font-semibold">{cell}</th>)}</tr>
        </thead>
        <tbody>
          {rows.slice(1).map((row) => (
            <tr key={row[0]}>{row.map((cell, i) => <td key={i} className="border border-border px-3 py-2 tabular-nums">{cell}</td>)}</tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function LockedNotice({ what }: { what: string }) {
  return (
    <Empty>
      <p className="font-semibold text-foreground">{what} is part of a paid plan.</p>
      <p className="mt-1">Pick a plan to open it. Items marked &quot;Free&quot; are open to everyone.</p>
      <Link href="/pricing" className={cn(button, "mt-4")}>See plans</Link>
    </Empty>
  );
}

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "Asia/Dhaka" });
const dateTime = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });
const day = new Intl.DateTimeFormat("en-GB", { weekday: "long", day: "numeric", month: "long", timeZone: "Asia/Dhaka" });
const time = new Intl.DateTimeFormat("en-US", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" });
/** "Wednesday 30 December" */
export const formatDay = (value: Date) => day.format(value);
/** "8:30 PM" */
export const formatTime = (value: Date) => time.format(value);
export const formatDate = (value: Date) => date.format(value);
export const formatDateTime = (value: Date) => dateTime.format(value);
