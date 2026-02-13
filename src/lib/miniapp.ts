"use client";

import { useEffect, useMemo } from "react";
import { useMiniKit } from "@coinbase/onchainkit/minikit";

type MiniKitUser = {
  custodyAddress?: string;
  verifications?: string[];
  verified_addresses?: {
    eth_addresses?: string[];
  };
};

function isWallet(value: string | undefined | null): value is string {
  return Boolean(value && /^0x[a-fA-F0-9]{40}$/.test(value));
}

function getWalletAddress(user?: MiniKitUser): string | null {
  const candidates = [
    user?.custodyAddress,
    user?.verified_addresses?.eth_addresses?.[0],
    user?.verifications?.[0],
  ];

  for (const candidate of candidates) {
    if (isWallet(candidate)) return candidate;
  }

  return null;
}

export function useMiniAppWallet() {
  const { context, setFrameReady, isFrameReady } = useMiniKit();

  useEffect(() => {
    if (!isFrameReady) setFrameReady();
  }, [isFrameReady, setFrameReady]);

  const contextWallet = useMemo(
    () => getWalletAddress(context?.user as MiniKitUser | undefined),
    [context?.user],
  );

  const devWallet = process.env.NEXT_PUBLIC_DEV_WALLET_ADDRESS;
  const isDevFallback = process.env.NODE_ENV === "development" && isWallet(devWallet);

  return {
    walletAddress: contextWallet ?? (isDevFallback ? devWallet : null),
    hasMiniAppUser: Boolean(context?.user),
    isDevFallback,
  };
}
