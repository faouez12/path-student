import { getEnv } from "@/server/env";

export type EmailSendResult = {
  delivered: boolean;
  mode: "resend" | "sandbox_log";
  externalId?: string;
  error?: string;
};

/**
 * Sends a transactional email via Resend when RESEND_API_KEY is configured,
 * otherwise records a safe sandbox send in dev/test environments.
 */
export async function sendPlatformEmail(
  params: {
    to: string;
    subject: string;
    text: string;
  },
  fetcher: typeof fetch = fetch
): Promise<EmailSendResult> {
  const env = getEnv();
  if (!env.RESEND_API_KEY) {
    return { delivered: true, mode: "sandbox_log" };
  }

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
