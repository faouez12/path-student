import { getEnv } from "@/server/env";

export type EmailSendResult = {
  delivered: boolean;
  mode: "resend" | "sandbox_log";
  externalId?: string;
  error?: string;
};

function escapeHtml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Renders a Skørd-styled transactional HTML email matching the platform palette
 * (#F6F2E5 Warm Bone Cream · #957D83 Dusty Mauve · #141210 Smoked Charcoal Ink).
 */
export function renderSkordEmailHtml(params: {
  eyebrow?: string;
  title: string;
  bodyText: string;
  ctaLabel?: string;
  ctaHref?: string;
}): string {
  const eyebrow = escapeHtml(params.eyebrow ?? "PathStudent · Orientation & Hiring");
  const title = escapeHtml(params.title);
  const paragraphs = params.bodyText
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map(
      (line) =>
        `<p style="margin:0 0 12px;font-size:14px;line-height:1.6;color:#141210;">${escapeHtml(line)}</p>`
    )
    .join("");

  const ctaBlock =
    params.ctaLabel && params.ctaHref
      ? `<div style="margin-top:24px;">
          <a href="${escapeHtml(params.ctaHref)}" style="display:inline-block;background-color:#141210;color:#F6F2E5;text-decoration:none;font-size:12px;font-weight:700;letter-spacing:0.1em;text-transform:uppercase;padding:14px 26px;border:1px solid #141210;">
            ${escapeHtml(params.ctaLabel)} →
          </a>
        </div>`
      : "";

  return `<!doctype html>
<html lang="en">
  <body style="margin:0;padding:0;background-color:#F6F2E5;font-family:'Outfit',Arial,Helvetica,sans-serif;color:#141210;">
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#F6F2E5;padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;border:1px solid rgba(20,18,16,0.18);background-color:#FCF9F0;">
            <!-- Top Smoked Header -->
            <tr>
              <td style="background-color:#141210;padding:18px 28px;border-bottom:1px solid rgba(246,242,229,0.12);">
                <span style="font-size:20px;font-weight:700;letter-spacing:-0.03em;color:#F6F2E5;text-transform:lowercase;">
                  path<span style="color:#957D83;">/</span>student
                </span>
              </td>
            </tr>
            <!-- Mauve Architectural Accent Band -->
            <tr>
              <td style="background-color:#957D83;padding:28px;color:#F6F2E5;">
                <p style="margin:0 0 8px;font-size:11px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:rgba(246,242,229,0.85);">
                  ${eyebrow}
                </p>
                <h1 style="margin:0;font-size:28px;font-weight:700;line-height:1.05;letter-spacing:-0.02em;text-transform:uppercase;color:#F6F2E5;">
                  ${title}
                </h1>
              </td>
            </tr>
            <!-- Main Bone Cream Content -->
            <tr>
              <td style="padding:28px;">
                ${paragraphs}
                ${ctaBlock}
              </td>
            </tr>
            <!-- Hairline Editorial Footer -->
            <tr>
              <td style="padding:18px 28px;border-top:1px solid rgba(20,18,16,0.14);background-color:#F6F2E5;">
                <p style="margin:0;font-size:11px;letter-spacing:0.06em;text-transform:uppercase;color:#5C5552;">
                  PathStudent · Tunisia & Remote · FR / AR (RTL) / EN
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`;
}

/**
 * Sends a Skørd-styled transactional email via Resend when RESEND_API_KEY is configured,
 * otherwise records a safe sandbox send in dev/test environments.
 */
export async function sendPlatformEmail(
  params: {
    to: string;
    subject: string;
    text: string;
    html?: string;
    eyebrow?: string;
    ctaLabel?: string;
    ctaHref?: string;
  },
  fetcher: typeof fetch = fetch
): Promise<EmailSendResult> {
  const env = getEnv();
  if (!env.RESEND_API_KEY) {
    return { delivered: true, mode: "sandbox_log" };
  }

  const html =
    params.html ??
    renderSkordEmailHtml({
      eyebrow: params.eyebrow,
      title: params.subject,
      bodyText: params.text,
      ctaLabel: params.ctaLabel,
      ctaHref: params.ctaHref,
    });

  try {
    const res = await fetcher("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        authorization: `Bearer ${env.RESEND_API_KEY}`,
        "content-type": "application/json",
      },
      body: JSON.stringify({
        from: env.EMAIL_FROM,
        to: [params.to],
        subject: params.subject,
        text: params.text,
        html,
      }),
    });

    if (!res.ok) {
      return {
        delivered: false,
        mode: "resend",
        error: `Resend HTTP ${res.status}`,
      };
    }

    const body = (await res.json()) as { id?: string };
    return { delivered: true, mode: "resend", externalId: body.id };
  } catch (err) {
    return {
      delivered: false,
      mode: "resend",
      error: err instanceof Error ? err.message : "Unknown email error",
    };
  }
}
