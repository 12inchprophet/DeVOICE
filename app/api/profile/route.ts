import { NextRequest, NextResponse } from "next/server";
import { ensureUser, sql } from "@/src/lib/db";
import { profileSchema, walletHeaderSchema } from "@/src/lib/schemas";

function getWalletAddress(req: NextRequest): string | null {
  const walletAddress = req.headers.get("x-wallet-address");
  const parsed = walletHeaderSchema.safeParse({ walletAddress });
  return parsed.success ? parsed.data.walletAddress : null;
}

export async function GET(req: NextRequest) {
  const walletAddress = getWalletAddress(req);
  if (!walletAddress) return NextResponse.json({ error: "Invalid wallet header" }, { status: 401 });

  await ensureUser(walletAddress);
  const result = await sql<{ name: string; logo_url: string | null; email: string; payout_wallet: string }>`
    SELECT bp.name, bp.logo_url, bp.email, bp.payout_wallet
    FROM business_profiles bp
    JOIN users u ON u.id = bp.user_id
    WHERE u.wallet_address = ${walletAddress}
    LIMIT 1;
  `;

  if (!result.rowCount) return NextResponse.json({ error: "Profile not found" }, { status: 404 });
  const row = result.rows[0];
  return NextResponse.json({ name: row.name, logoUrl: row.logo_url ?? "", email: row.email, payoutWallet: row.payout_wallet });
}

export async function PUT(req: NextRequest) {
  const walletAddress = getWalletAddress(req);
  if (!walletAddress) return NextResponse.json({ error: "Invalid wallet header" }, { status: 401 });

  const parsed = profileSchema.safeParse(await req.json());
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const userId = await ensureUser(walletAddress);
  await sql`
    INSERT INTO business_profiles (user_id, name, logo_url, email, payout_wallet)
    VALUES (${userId}, ${parsed.data.name}, ${parsed.data.logoUrl || null}, ${parsed.data.email}, ${parsed.data.payoutWallet})
    ON CONFLICT (user_id)
    DO UPDATE SET
      name = EXCLUDED.name,
      logo_url = EXCLUDED.logo_url,
      email = EXCLUDED.email,
      payout_wallet = EXCLUDED.payout_wallet,
      updated_at = NOW();
  `;

  return NextResponse.json({ ok: true });
}
