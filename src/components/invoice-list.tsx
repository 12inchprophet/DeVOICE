"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

import { useMiniAppWallet } from "@/src/lib/miniapp";

type Invoice = {
  id: string;
  invoiceNumber: string;
  client: string;
  total: string;
  currency: string;
  status: string;
};

export function InvoiceList() {
  const { walletAddress } = useMiniAppWallet();
  const [rows, setRows] = useState<Invoice[]>([]);

  useEffect(() => {
    if (!walletAddress) return;
    void (async () => {
      const res = await fetch("/api/invoices", {
        headers: { "x-wallet-address": walletAddress },
      });
      if (!res.ok) return;
      const data = (await res.json()) as Invoice[];
      setRows(data);
    })();
  }, [walletAddress]);

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-6">
      <div className="mb-3 flex items-center justify-between">
        <h2 className="text-lg font-semibold">Invoices</h2>
        <Link className="rounded bg-slate-900 px-3 py-2 text-sm text-white" href="/invoices/new">New invoice</Link>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b">
              <th className="py-2">#</th>
              <th className="py-2">Client</th>
              <th className="py-2">Total</th>
              <th className="py-2">Status</th>
              <th className="py-2">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id} className="border-b">
                <td className="py-2">{row.invoiceNumber}</td>
                <td className="py-2">{row.client}</td>
                <td className="py-2">{Number(row.total).toFixed(2)} {row.currency}</td>
                <td className="py-2">{row.status}</td>
                <td className="py-2">
                  <div className="flex gap-3">
                    <Link href={`/invoices/${row.id}/edit`} className="text-slate-700 underline">Edit</Link>
                    <Link href={`/i/${row.id}`} className="text-slate-700 underline">Public</Link>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
