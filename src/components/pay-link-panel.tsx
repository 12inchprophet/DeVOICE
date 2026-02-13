"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import QRCode from "qrcode";

import { BASE_CHAIN_ID } from "@/src/lib/constants";
import { buildEthPayLink, buildUsdcPayLink } from "@/src/lib/format";

export function PayLinkPanel({
  payoutWallet,
  amount,
  currency,
}: {
  payoutWallet: string;
  amount: number;
  currency: string;
}) {
  const [kind, setKind] = useState<"ETH" | "USDC">("USDC");
  const [qrUrl, setQrUrl] = useState<string>("");

  const link = useMemo(
    () => (kind === "ETH" ? buildEthPayLink(payoutWallet, amount) : buildUsdcPayLink(payoutWallet, amount)),
    [kind, payoutWallet, amount],
  );

  useEffect(() => {
    void QRCode.toDataURL(link).then(setQrUrl);
  }, [link]);

  return (
    <div className="rounded-lg border border-slate-200 p-4">
      <div className="mb-3 flex gap-2">
        <button className={`rounded px-3 py-2 text-sm ${kind === "USDC" ? "bg-slate-900 text-white" : "bg-slate-100"}`} onClick={() => setKind("USDC")}>Pay with USDC</button>
        <button className={`rounded px-3 py-2 text-sm ${kind === "ETH" ? "bg-slate-900 text-white" : "bg-slate-100"}`} onClick={() => setKind("ETH")}>Pay with ETH</button>
      </div>
      {qrUrl ? <Image src={qrUrl} alt="Payment QR" className="mb-3 h-44 w-44" width={176} height={176} unoptimized /> : null}
      <button
        onClick={() => navigator.clipboard.writeText(link)}
        className="mb-2 rounded border px-3 py-2 text-sm"
      >
        Copy pay link
      </button>
      <p className="mb-1 break-all text-xs text-slate-600">{link}</p>
      <p className="text-xs text-slate-600">Fallback: {payoutWallet} | {amount.toFixed(2)} {kind} | chain {BASE_CHAIN_ID}</p>
      <p className="text-xs text-slate-600">Invoice currency: {currency}</p>
    </div>
  );
}
