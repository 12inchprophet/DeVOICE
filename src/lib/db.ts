import { sql } from "@vercel/postgres";

export { sql };

export async function ensureUser(walletAddress: string): Promise<number> {
  const result = await sql<{ id: number }>`
    INSERT INTO users (wallet_address)
    VALUES (${walletAddress})
    ON CONFLICT (wallet_address) DO UPDATE SET wallet_address = EXCLUDED.wallet_address
    RETURNING id;
  `;

  return result.rows[0].id;
}
