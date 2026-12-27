import { kindLabels, type NewsletterKind } from "@/content/newsletter";
import { asDoc, docText, type Block, type Inline, type NewsletterDoc } from "@/lib/newsletter/doc";

// Builds a newsletter email. The admin's preview in the browser uses the same code, so it looks the same as what is sent.

export type NewsletterContent = {
  kind: NewsletterKind | "welcome";
  subject: string;
  /** From the editor. A string is simple text, see fromSimpleText(). */
  body: NewsletterDoc | string;
  buttonText: string;
  /** A full address, or a page of our site like /games. */
  buttonUrl: string;
};
type Links = { site: string; unsubscribe: string };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
/** A page of our site (/games) needs the full address in an email. */
const fullUrl = (url: string, site: string) => (url.startsWith("/") ? site + url : url);
const linkStyle = "color:#3158c8;";

/** Plain text to HTML, with web addresses as links. A full stop after an address isn't part of it. */
const withLinks = (text: string) =>
  text
    .split(/(https?:\/\/[^\s<>"]*[^\s<>".,!?;:)])/)
    .map((part, i) => (i % 2 ? `<a href="${escapeHtml(part)}" style="${linkStyle}">${escapeHtml(part)}</a>` : escapeHtml(part)))
    .join("");

const inlineHtml = (content: Inline[] = [], site: string) =>
  content
    .map((part) => {
      if (part.type === "hardBreak") return "<br>";
      const marks = part.marks ?? [];
      const link = marks.find((mark) => mark.type === "link");
      const has = (type: string) => marks.some((mark) => mark.type === type);
      let html = link ? escapeHtml(part.text) : withLinks(part.text);
      if (has("bold")) html = `<strong>${html}</strong>`;
      if (has("italic")) html = `<em>${html}</em>`;
      if (has("underline")) html = `<u>${html}</u>`;
      return link ? `<a href="${escapeHtml(fullUrl(link.attrs.href, site))}" style="${linkStyle}">${html}</a>` : html;
    })
    .join("");

function blockHtml(block: Block, site: string, inList = false): string {
  if (block.type === "paragraph" || block.type === "heading") {
    const align = block.attrs?.textAlign ? `text-align:${block.attrs.textAlign};` : "";
    // An empty line keeps its height.
    const html = inlineHtml(block.content, site) || "&nbsp;";
    if (block.type === "paragraph") return `<p style="margin:0 0 ${inList ? 0 : 16}px;${align}">${html}</p>`;
    return block.attrs.level === 2
      ? `<h2 style="margin:26px 0 10px;font-size:20px;line-height:1.35;${align}">${html}</h2>`
      : `<h3 style="margin:22px 0 8px;font-size:17px;line-height:1.4;${align}">${html}</h3>`;
  }
  const tag = block.type === "bulletList" ? "ul" : "ol";
  const start = block.attrs?.start && block.attrs.start !== 1 ? ` start="${block.attrs.start}"` : "";
  const items = block.content.map(({ content: [first, ...rest] }) => {
    const align = first?.type === "paragraph" && first.attrs?.textAlign;
    const others = rest.map((child) => blockHtml(child, site, true)).join("");
    // In a centered line, the dot or number stands next to the text, not at the far left.
    if (align && align !== "left") return `<li style="margin:0 0 6px;text-align:${align};list-style-position:inside;">${inlineHtml(first.content, site)}${others}</li>`;
    return `<li style="margin:0 0 6px;">${first ? blockHtml(first, site, true) : ""}${others}</li>`;
  });
  return `<${tag}${start} style="margin:0 0 ${inList ? 0 : 16}px;padding-left:22px;">${items.join("")}</${tag}>`;
}

export function newsletterEmail(content: NewsletterContent, { site, unsubscribe }: Links) {
  const label = content.kind === "welcome" ? "Newsletter" : kindLabels[content.kind];
  const url = fullUrl(content.buttonUrl, site);
  const doc = asDoc(content.body);
  const button = content.buttonText && url;
  const why = "You get this email because you subscribed on IELTS Shikhi AI.";

  const text = [
    label,
    content.subject,
    "",
    docText(doc),
    ...(button ? ["", `${content.buttonText}: ${url}`] : []),
    "",
    "---",
    why,
    `Unsubscribe: ${unsubscribe}`,
  ].join("\n");

  const html = `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${escapeHtml(content.subject)}</title></head>
  <body style="margin:0;padding:0;background:#f5f7fc;font-family:Inter,Segoe UI,Arial,sans-serif;color:#17233d;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f5f7fc;padding:32px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #dde3f0;">
            <tr>
              <td style="background:#101c3d;padding:28px 32px;color:#ffffff;">
                <p style="margin:0;font-size:14px;color:#a9bdf3;font-weight:600;">IELTS Shikhi AI, ${label.toLowerCase()}</p>
                <h1 style="margin:10px 0 0;font-size:24px;line-height:1.3;font-weight:800;overflow-wrap:anywhere;">${escapeHtml(content.subject)}</h1>
              </td>
            </tr>
            <tr>
              <td style="padding:28px 32px;font-size:16px;line-height:1.65;overflow-wrap:anywhere;">
                ${doc.content.map((block) => blockHtml(block, site)).join("")}
                ${button ? `<p style="margin:24px 0 8px;"><a href="${escapeHtml(url)}" style="display:inline-block;background:#3158c8;color:#ffffff;text-decoration:none;font-weight:600;padding:12px 22px;border-radius:10px;">${escapeHtml(content.buttonText)}</a></p>` : ""}
              </td>
            </tr>
            <tr>
              <td style="padding:18px 32px;border-top:1px solid #dde3f0;font-size:13px;line-height:1.6;color:#56657a;">
                ${why}<br><a href="${escapeHtml(unsubscribe)}" style="color:#56657a;">Unsubscribe</a>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
  return { subject: content.subject, html, text };
}
