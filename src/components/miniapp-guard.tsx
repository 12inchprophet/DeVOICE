"use client";

import { useMiniAppWallet } from "@/src/lib/miniapp";

export function MiniAppGuard({ children }: { children: React.ReactNode }) {
  const { walletAddress, hasMiniAppUser, isDevFallback } = useMiniAppWallet();

  if (!hasMiniAppUser && !isDevFallback) {
    return (
      <div className="rounded-lg border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
        Open this inside the Base mini app host to load your account context. For localhost dev,
        set NEXT_PUBLIC_DEV_WALLET_ADDRESS in .env.local.
      </div>
    );
  }

  if (!walletAddress) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-sm text-red-800">
        Wallet address not available from Mini App context.
      </div>
    );
  }

  return <>{children}</>;
}
