# DeVoice

Base mini app invoicing app built with Next.js, MiniKit, and Vercel Postgres.

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create `.env.local`:

```bash
POSTGRES_URL=postgres://...
POSTGRES_URL_NON_POOLING=postgres://...
POSTGRES_USER=...
POSTGRES_HOST=...
POSTGRES_PASSWORD=...
POSTGRES_DATABASE=...
NEXT_PUBLIC_ONCHAINKIT_API_KEY=...
NEXT_PUBLIC_DEV_WALLET_ADDRESS=0x1111111111111111111111111111111111111111
```

3. Create schema:

```bash
psql "$POSTGRES_URL" -f db/schema.sql
```

4. Seed sample data:

```bash
npm run db:seed
```

5. Start app:

```bash
npm run dev
```

## Notes

- Chain is Base mainnet (`8453`) via MiniKit provider.
- API routes currently key data by wallet address from mini app context header.
- On localhost, set `NEXT_PUBLIC_DEV_WALLET_ADDRESS` to bypass host context while developing UI.
- Public invoice page is at `/i/[invoiceId]`.
# DeVOICE
