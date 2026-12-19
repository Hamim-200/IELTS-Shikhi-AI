import { Fragment, type ReactNode } from "react";

// A tiny, safe formatter for the AI's replies: paragraphs, bullet and numbered
// lists, **bold**, *italic* and `code`. It builds React elements (no raw HTML),
// so nothing the AI writes can run as code on the page.

function renderInline(text: string, keyPrefix: string): ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g);
  return parts.map((part, i) => {
    const key = `${keyPrefix}-${i}`;
    if (part.startsWith("**") && part.endsWith("**") && part.length > 4) {
      return <strong key={key} className="font-semibold">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith("`") && part.endsWith("`") && part.length > 2) {
      return (
        <code key={key} className="rounded bg-black/[0.06] px-1 py-0.5 font-mono text-[0.85em]">
          {part.slice(1, -1)}
        </code>
      );
    }
    if (part.startsWith("*") && part.endsWith("*") && part.length > 2) {
      return <em key={key}>{part.slice(1, -1)}</em>;
    }
    return <Fragment key={key}>{part}</Fragment>;
  });
}

type Block =
  | { type: "p"; lines: string[] }
  | { type: "ul"; items: string[] }
  | { type: "ol"; items: string[] };

function toBlocks(source: string): Block[] {
  const blocks: Block[] = [];
  for (const raw of source.replace(/\r/g, "").split("\n")) {
    const line = raw.trim();
    const bullet = line.match(/^[-*•]\s+(.*)$/);
    const numbered = line.match(/^\d+[.)]\s+(.*)$/);
    const last = blocks.at(-1);

    if (!line) {
      blocks.push({ type: "p", lines: [] });
    } else if (bullet) {
      if (last?.type === "ul") last.items.push(bullet[1]);
      else blocks.push({ type: "ul", items: [bullet[1]] });
    } else if (numbered) {
      if (last?.type === "ol") last.items.push(numbered[1]);
      else blocks.push({ type: "ol", items: [numbered[1]] });
    } else {
      // "### Heading" becomes a bold line.
      const text = line.replace(/^#{1,6}\s+(.*)$/, "**$1**");
      if (last?.type === "p") last.lines.push(text);
      else blocks.push({ type: "p", lines: [text] });
    }
  }
  return blocks.filter((block) => block.type !== "p" || block.lines.length > 0);
}

export function ChatMarkdown({ text }: { text: string }) {
  return (
    <div className="space-y-2 break-words">
      {toBlocks(text).map((block, b) => {
        if (block.type === "ul") {
          return (
            <ul key={b} className="list-disc space-y-1 pl-5 marker:text-primary">
              {block.items.map((item, i) => <li key={i}>{renderInline(item, `${b}-${i}`)}</li>)}
            </ul>
          );
        }
        if (block.type === "ol") {
          return (
            <ol key={b} className="list-decimal space-y-1 pl-5 marker:font-semibold marker:text-primary">
              {block.items.map((item, i) => <li key={i}>{renderInline(item, `${b}-${i}`)}</li>)}
            </ol>
          );
        }
        return (
          <p key={b}>
            {block.lines.map((line, i) => (
              <Fragment key={i}>
                {i > 0 && <br />}
                {renderInline(line, `${b}-${i}`)}
              </Fragment>
            ))}
          </p>
        );
      })}
    </div>
  );
}
