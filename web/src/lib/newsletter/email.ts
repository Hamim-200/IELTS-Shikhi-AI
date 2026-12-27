import { kindLabels, type NewsletterKind } from "@/content/newsletter";
import { plainText, toBlocks, toPieces, toSections } from "@/lib/learning/rich-text";

// Builds a newsletter email. The admin's preview in the browser uses the same code, so it looks the same as what is sent.

export type NewsletterContent = {
  kind: NewsletterKind | "welcome";
  subject: string;
  /** Simple formatting: ## heading, **bold**, *italic*, - lists. Web addresses become links. */
  body: string;
  buttonText: string;
  /** A full address, or a page of our site like /games. */
  buttonUrl: string;
};
type Links = { site: string; unsubscribe: string };

const escapeHtml = (value: string) => value.replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[char]!);
const linkStyle = "color:#3158c8;";

/** Plain text to HTML, with web addresses as links. A full stop after an address isn't part of it. */
const withLinks = (text: string) =>
  text
    .split(/(https?:\/\/[^\s<>"]*[^\s<>".,!?;:)])/)
    .map((part, i) => (i % 2 ? `<a href="${escapeHtml(part)}" style="${linkStyle}">${escapeHtml(part)}</a>` : escapeHtml(part)))
    .join("");

const inline = (source: string) =>
  toPieces(source)
    .map(({ text, bold, italic }) => {
      const html = withLinks(text);
      return bold ? `<strong>${html}</strong>` : italic ? `<em>${html}</em>` : html;
    })
    .join("");

function bodyHtml(body: string) {
  return toSections(body)
    .map(({ title, text }) => {
      const heading = title ? `<h2 style="margin:26px 0 10px;font-size:18px;line-height:1.35;">${inline(title)}</h2>` : "";
      const blocks = toBlocks(text).map(({ type, items }) =>
        type === "p"
          ? `<p style="margin:0 0 16px;">${items.map(inline).join("<br>")}</p>`
          : `<${type} style="margin:0 0 16px;padding-left:22px;">${items.map((item) => `<li style="margin:0 0 6px;">${inline(item)}</li>`).join("")}</${type}>`,
      );
      return heading + blocks.join("");
    })
    .join("");
}

export function newsletterEmail(content: NewsletterContent, { site, unsubscribe }: Links) {
  const label = content.kind === "welcome" ? "Newsletter" : kindLabels[content.kind];
  const url = content.buttonUrl.startsWith("/") ? site + content.buttonUrl : content.buttonUrl;
  const button = content.buttonText && url;
  const why = "You get this email because you subscribed on IELTS Shikhi AI.";

  const text = [
    label,
    content.subject,
    "",
    content.body.split("\n").map((line) => plainText(line.replace(/^## /, ""))).join("\n"),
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
                ${bodyHtml(content.body)}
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
