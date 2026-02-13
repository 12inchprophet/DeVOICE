import { sql } from "@vercel/postgres";

async function seed() {
  const wallet = "0x1111111111111111111111111111111111111111";

  await sql`INSERT INTO users (wallet_address) VALUES (${wallet}) ON CONFLICT (wallet_address) DO NOTHING;`;

  const user = await sql<{ id: number }>`SELECT id FROM users WHERE wallet_address = ${wallet} LIMIT 1;`;
  const userId = user.rows[0].id;

  await sql`
    INSERT INTO business_profiles (user_id, name, logo_url, email, payout_wallet)
    VALUES (${userId}, 'DeVoice Studio', 'https://placehold.co/120x120', 'billing@devoice.example', ${wallet})
    ON CONFLICT (user_id) DO NOTHING;
  `;

  const invoice = await sql<{ id: string }>`
    INSERT INTO invoices (
      user_id, invoice_number, client, invoice_date, due_date,
      tax_percent, subtotal, total, currency, status, business_snapshot
    )
    VALUES (
      ${userId}, 'INV-1001', 'Acme Client', '2026-02-01', '2026-02-15',
      '10.00', '1000.00', '1100.00', 'USD', 'sent',
      '{"name":"DeVoice Studio","logoUrl":"https://placehold.co/120x120","email":"billing@devoice.example","payoutWallet":"0x1111111111111111111111111111111111111111"}'::jsonb
    )
    RETURNING id;
  `;

  const invoiceId = invoice.rows[0].id;

  await sql`
    INSERT INTO invoice_items (invoice_id, description, qty, unit_price, line_total)
    VALUES
      (${invoiceId}, 'Voiceover session', '2.00', '300.00', '600.00'),
      (${invoiceId}, 'Editing and mastering', '4.00', '100.00', '400.00');
  `;

  console.log(`Seeded invoice ${invoiceId}`);
}

seed().catch((error) => {
  console.error(error);
  process.exit(1);
});
