import { desc, eq } from "drizzle-orm";
import { NextResponse } from "next/server";
import { z } from "zod";
import { requireRole } from "@/server/auth/guards";
import { getDb } from "@/server/db";
import { companyInvoices, companyProfiles } from "@/server/db/schema";
import { AppError, handleApiError } from "@/server/http/errors";

const patchInvoiceSchema = z.object({
  invoiceId: z.string().uuid(),
  status: z.enum(["draft", "issued", "paid", "void"]),
});

/**
 * Lists B2B company placement invoices for Admin billing management.
 */
export async function GET(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const db = getDb();

    const rows = await db
      .select({
        id: companyInvoices.id,
        companyId: companyInvoices.companyId,
        companyName: companyProfiles.companyName,
        applicationId: companyInvoices.applicationId,
        amountMillimes: companyInvoices.amountMillimes,
        currency: companyInvoices.currency,
        status: companyInvoices.status,
        issuedAt: companyInvoices.issuedAt,
        paidAt: companyInvoices.paidAt,
      })
      .from(companyInvoices)
      .innerJoin(
        companyProfiles,
        eq(companyInvoices.companyId, companyProfiles.id)
      )
      .orderBy(desc(companyInvoices.issuedAt));

    return NextResponse.json({ invoices: rows });
  } catch (error) {
    return handleApiError(error);
  }
}

/**
 * Updates a company placement invoice status (e.g. marking 'paid').
 */
export async function PATCH(request: Request) {
  try {
    await requireRole(["admin"], request.headers);
    const body = patchInvoiceSchema.parse(await request.json());
    const db = getDb();

    const [updated] = await db
      .update(companyInvoices)
      .set({
        status: body.status,
        paidAt: body.status === "paid" ? new Date() : null,
      })
      .where(eq(companyInvoices.id, body.invoiceId))
      .returning();

    if (!updated) {
      throw new AppError(404, "INVOICE_NOT_FOUND", "Invoice not found");
    }

    return NextResponse.json({ invoice: updated });
  } catch (error) {
    return handleApiError(error);
  }
}
