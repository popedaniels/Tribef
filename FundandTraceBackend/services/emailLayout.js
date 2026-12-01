// One layout for every transactional email: logo, heading, short body, one
// button, plain footer. Table-based and inline-styled so it renders in Gmail,
// Outlook and phone mail apps; a plain-text version is generated alongside.
//
// Everything interpolated into the HTML must go through esc() (or be built
// from escaped parts): names, titles and admin messages are user-controlled.

const BRAND = "#4F5BD5";
// Served from our own site (public/images/logo.png); override with EMAIL_LOGO_URL.
const LOGO = process.env.EMAIL_LOGO_URL || `${(process.env.MAINURL || "https://fundandtrace.com").replace(/\/$/, "")}/images/logo.png`;

const esc = (s) =>
  String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

/** Escape, then keep the writer's line breaks (for admin/support messages). */
const escMultiline = (s) => esc(s).replace(/\r?\n/g, "<br />");

function money(amount, currency) {
  const cur = String(currency || "GBP").toUpperCase();
  try {
    return new Intl.NumberFormat("en-GB", { style: "currency", currency: cur }).format(Number(amount) || 0);
  } catch {
    return `${cur} ${(Number(amount) || 0).toLocaleString("en-GB")}`;
  }
}

const site = () => (process.env.MAINURL || "https://fundandtrace.com").replace(/\/$/, "");

/**
 * @param {object} o
 * @param {string} o.preheader  inbox preview line (plain text)
 * @param {string} o.heading    plain text
 * @param {string[]} o.paragraphs  HTML fragments (already escaped)
 * @param {{label: string, href: string}} [o.cta]
 * @param {{label: string, value: string}[]} [o.rows]  summary table (plain text)
 * @param {string} [o.footerNote] HTML fragment (already escaped)
 */
function renderEmail({ preheader = "", heading, paragraphs = [], cta, rows = [], footerNote = "" }) {
  const p = (html) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.55;color:#334155">${html}</p>`;
  const table = rows.length
    ? `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:4px 0 20px;border-collapse:collapse">${rows
        .map(
          (r) =>
            `<tr><td style="padding:8px 0;border-bottom:1px solid #e2e8f0;font-size:15px;color:#64748b">${esc(r.label)}</td><td align="right" style="padding:8px 0;border-bottom:1px solid #e2e8f0;font-size:15px;color:#0f172a;font-weight:600">${esc(r.value)}</td></tr>`
        )
        .join("")}</table>`
    : "";
  const button = cta
    ? `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px"><tr><td style="border-radius:8px;background:${BRAND}"><a href="${esc(cta.href)}" style="display:inline-block;padding:13px 22px;font-size:16px;font-weight:600;color:#ffffff;text-decoration:none;border-radius:8px">${esc(cta.label)}</a></td></tr></table>`
    : "";
  const address = process.env.COMPANY_ADDRESS ? `<br />${esc(process.env.COMPANY_ADDRESS)}` : "";
  const support = process.env.SUPPORT_EMAIL || "support@fundandtrace.com";

  const html = `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="light"><title>${esc(heading)}</title></head>
<body style="margin:0;padding:0;background:#f4f6fb;font-family:-apple-system,Segoe UI,Helvetica,Arial,sans-serif">
<span style="display:none!important;visibility:hidden;opacity:0;height:0;width:0;overflow:hidden">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4f6fb"><tr><td align="center" style="padding:24px 12px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">
<tr><td style="padding:0 4px 16px"><a href="${esc(site())}"><img src="${esc(LOGO)}" width="56" alt="Fund&amp;Trace" style="display:block;border:0;width:56px;height:auto"></a></td></tr>
<tr><td style="background:#ffffff;border:1px solid #e2e8f0;border-radius:12px;padding:28px 24px">
<h1 style="margin:0 0 16px;font-size:22px;line-height:1.3;color:#0f172a">${esc(heading)}</h1>
${paragraphs.map(p).join("\n")}
${table}${button}
</td></tr>
<tr><td style="padding:16px 8px;font-size:12.5px;line-height:1.6;color:#64748b;text-align:center">
${footerNote ? `${footerNote}<br />` : ""}Fund&amp;Trace: crowdfunding with escrow and published receipts. Questions? <a href="mailto:${esc(support)}" style="color:#64748b">${esc(support)}</a>${address}
</td></tr>
</table></td></tr></table></body></html>`;

  const strip = (h) =>
    String(h)
      .replace(/<br\s*\/?>/g, "\n")
      // Links keep their address in the text version: "label: https://…"
      .replace(/<a\s[^>]*href="([^"]*)"[^>]*>(.*?)<\/a>/g, (_, href, label) => `${label}: ${href}`)
      .replace(/<[^>]+>/g, "")
      .replace(/&amp;/g, "&")
      .replace(/&lt;/g, "<")
      .replace(/&gt;/g, ">")
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'");
  const text = [
    heading,
    "",
    ...paragraphs.map(strip),
    ...rows.map((r) => `${r.label}: ${r.value}`),
    cta ? `\n${cta.label}: ${cta.href}` : "",
    footerNote ? `\n${strip(footerNote)}` : "",
    `\nFund&Trace · ${support}`,
  ].join("\n");
  return { html, text };
}

module.exports = { renderEmail, esc, escMultiline, money, site };
