import { NextRequest, NextResponse } from "next/server";
import { ensureUser, sql } from "@/src/lib/db";
import { invoiceSchema, walletHeaderSchema } from "@/src/lib/schemas";

function getWalletAddress(req: NextRequest): string | null {
  const walletAddress = req.headers.get("x-wallet-address");
  const parsed = walletHeaderSchema.safeParse({ walletAddress });
  return parsed.success ? parsed.data.walletAddress : null;
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const walletAddress = getWalletAddress(req);
  if (!walletAddress) return NextResponse.json({ error: "Invalid wallet header" }, { status: 401 });
  const { id } = await params;

  const result = await sql`
    SELECT i.*
    FROM invoices i
    JOIN users u ON u.id = i.user_id
    WHERE i.id = ${id} AND u.wallet_address = ${walletAddress}
    LIMIT 1;
  `;

  if (!result.rowCount) return NextResponse.json({ error: "Not found" }, { status: 404 });
  return NextResponse.json(result.rows[0]);
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const walletAddress = getWalletAddress(req);
  if (!walletAddress) return NextResponse.json({ error: "Invalid wallet header" }, { status: 401 });

  const parsed = invoiceSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  await ensureUser(walletAddress);
  const { id } = await params;

  await sql`
    UPDATE invoices i
    SET
      invoice_number = ${parsed.data.invoiceNumber}, client = ${parsed.data.client},
      invoice_date = ${parsed.data.invoiceDate}, due_date = ${parsed.data.dueDate},
      tax_percent = ${parsed.data.taxPercent.toFixed(2)}, subtotal = ${parsed.data.subtotal.toFixed(2)},
      total = ${parsed.data.total.toFixed(2)}, currency = ${parsed.data.currency}, status = ${parsed.data.status},
      business_snapshot = ${JSON.stringify(parsed.data.businessSnapshot)}::jsonb, updated_at = NOW()
    FROM users u
    WHERE i.id = ${id} AND i.user_id = u.id AND u.wallet_address = ${walletAddress};
  `;

  await sql`DELETE FROM invoice_items WHERE invoice_id = ${id};`;
  for (const item of parsed.data.items) {
    await sql`
      INSERT INTO invoice_items (invoice_id, description, qty, unit_price, line_total)
      VALUES (${id}, ${item.description}, ${item.qty.toFixed(2)}, ${item.unitPrice.toFixed(2)}, ${item.lineTotal.toFixed(2)});
    `;
  }

  return NextResponse.json({ ok: true });
}
