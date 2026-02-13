import { NextRequest, NextResponse } from "next/server";
import { ensureUser, sql } from "@/src/lib/db";
import { invoiceSchema, walletHeaderSchema } from "@/src/lib/schemas";

function getWalletAddress(req: NextRequest): string | null {
  const walletAddress = req.headers.get("x-wallet-address");
  const parsed = walletHeaderSchema.safeParse({ walletAddress });
  return parsed.success ? parsed.data.walletAddress : null;
}

export async function GET(req: NextRequest) {
  const walletAddress = getWalletAddress(req);
  if (!walletAddress) return NextResponse.json({ error: "Invalid wallet header" }, { status: 401 });

  const rows = await sql<{ id: string; invoice_number: string; client: string; total: string; currency: string; status: string }>`
    SELECT i.id, i.invoice_number, i.client, i.total::text, i.currency, i.status
    FROM invoices i
    JOIN users u ON u.id = i.user_id
    WHERE u.wallet_address = ${walletAddress}
    ORDER BY i.created_at DESC;
  `;

  return NextResponse.json(rows.rows);
}

export async function POST(req: NextRequest) {
  const walletAddress = getWalletAddress(req);
  if (!walletAddress) return NextResponse.json({ error: "Invalid wallet header" }, { status: 401 });

  const parsed = invoiceSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const userId = await ensureUser(walletAddress);

  const invoiceRes = await sql<{ id: string }>`
    INSERT INTO invoices (
      user_id, invoice_number, client, invoice_date, due_date,
      tax_percent, subtotal, total, currency, status, business_snapshot
    )
    VALUES (
      ${userId}, ${parsed.data.invoiceNumber}, ${parsed.data.client}, ${parsed.data.invoiceDate}, ${parsed.data.dueDate},
      ${parsed.data.taxPercent.toFixed(2)}, ${parsed.data.subtotal.toFixed(2)}, ${parsed.data.total.toFixed(2)},
      ${parsed.data.currency}, ${parsed.data.status}, ${JSON.stringify(parsed.data.businessSnapshot)}::jsonb
    )
    RETURNING id;
  `;

  const invoiceId = invoiceRes.rows[0].id;
  for (const item of parsed.data.items) {
    await sql`
      INSERT INTO invoice_items (invoice_id, description, qty, unit_price, line_total)
      VALUES (${invoiceId}, ${item.description}, ${item.qty.toFixed(2)}, ${item.unitPrice.toFixed(2)}, ${item.lineTotal.toFixed(2)});
    `;
  }

  return NextResponse.json({ id: invoiceId }, { status: 201 });
}
