"use client";

import { useMemo, useState } from "react";

import { useMiniAppWallet } from "@/src/lib/miniapp";

type Item = { description: string; qty: number; unitPrice: number };

type InvoiceInput = {
  invoiceNumber: string;
  client: string;
  invoiceDate: string;
  dueDate: string;
  taxPercent: number;
  currency: string;
  status: "draft" | "sent" | "paid" | "overdue";
  items: Item[];
};

export function InvoiceForm({ initial, invoiceId }: { initial?: InvoiceInput; invoiceId?: string }) {
  const { walletAddress } = useMiniAppWallet();
  const [status, setStatus] = useState("");
  const [form, setForm] = useState<InvoiceInput>(
    initial ?? {
      invoiceNumber: "",
      client: "",
      invoiceDate: new Date().toISOString().slice(0, 10),
      dueDate: new Date().toISOString().slice(0, 10),
      taxPercent: 0,
      currency: "USD",
      status: "draft",
      items: [{ description: "", qty: 1, unitPrice: 0 }],
    },
  );

  const subtotal = useMemo(() => form.items.reduce((sum, item) => sum + item.qty * item.unitPrice, 0), [form.items]);
  const total = useMemo(() => subtotal + subtotal * (form.taxPercent / 100), [subtotal, form.taxPercent]);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!walletAddress) return;

    setStatus("Saving...");

    const profileRes = await fetch("/api/profile", {
      headers: { "x-wallet-address": walletAddress },
    });

    if (!profileRes.ok) {
      setStatus("Create your profile first.");
      return;
    }

    const profile = await profileRes.json();

    const payload = {
      ...form,
      subtotal,
      total,
      businessSnapshot: {
        name: profile.name,
        logoUrl: profile.logoUrl,
        email: profile.email,
        payoutWallet: profile.payoutWallet,
      },
      items: form.items.map((item) => ({ ...item, lineTotal: item.qty * item.unitPrice })),
    };

    const url = invoiceId ? `/api/invoices/${invoiceId}` : "/api/invoices";
    const method = invoiceId ? "PUT" : "POST";

    const res = await fetch(url, {
      method,
      headers: {
        "content-type": "application/json",
        "x-wallet-address": walletAddress,
      },
      body: JSON.stringify(payload),
    });

    if (!res.ok) {
      setStatus("Save failed");
      return;
    }

    setStatus("Saved");
    if (!invoiceId) setForm({ ...form, invoiceNumber: "", client: "" });
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4 rounded-lg border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold">{invoiceId ? "Edit invoice" : "Create invoice"}</h2>
      <div className="grid gap-3 md:grid-cols-2">
        <input className="rounded border p-2" placeholder="Invoice number" value={form.invoiceNumber} onChange={(e) => setForm({ ...form, invoiceNumber: e.target.value })} />
        <input className="rounded border p-2" placeholder="Client" value={form.client} onChange={(e) => setForm({ ...form, client: e.target.value })} />
        <input className="rounded border p-2" type="date" value={form.invoiceDate} onChange={(e) => setForm({ ...form, invoiceDate: e.target.value })} />
        <input className="rounded border p-2" type="date" value={form.dueDate} onChange={(e) => setForm({ ...form, dueDate: e.target.value })} />
        <input className="rounded border p-2" type="number" step="0.01" value={form.taxPercent} onChange={(e) => setForm({ ...form, taxPercent: Number(e.target.value) })} placeholder="Tax %" />
        <select className="rounded border p-2" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as InvoiceInput["status"] })}>
          <option value="draft">Draft</option><option value="sent">Sent</option><option value="paid">Paid</option><option value="overdue">Overdue</option>
        </select>
      </div>

      <div className="space-y-3">
        <h3 className="font-medium">Line items</h3>
        {form.items.map((item, index) => (
          <div key={index} className="grid gap-2 md:grid-cols-4">
            <input className="rounded border p-2 md:col-span-2" placeholder="Description" value={item.description} onChange={(e) => {
              const items = [...form.items]; items[index].description = e.target.value; setForm({ ...form, items });
            }} />
            <input className="rounded border p-2" type="number" step="0.01" value={item.qty} onChange={(e) => {
              const items = [...form.items]; items[index].qty = Number(e.target.value); setForm({ ...form, items });
            }} />
            <input className="rounded border p-2" type="number" step="0.01" value={item.unitPrice} onChange={(e) => {
              const items = [...form.items]; items[index].unitPrice = Number(e.target.value); setForm({ ...form, items });
            }} />
          </div>
        ))}
        <button type="button" className="rounded border px-3 py-2 text-sm" onClick={() => setForm({ ...form, items: [...form.items, { description: "", qty: 1, unitPrice: 0 }] })}>Add line item</button>
      </div>

      <div className="rounded bg-slate-50 p-3 text-sm">
        <p>Subtotal: {subtotal.toFixed(2)} {form.currency}</p>
        <p>Total: {total.toFixed(2)} {form.currency}</p>
      </div>

      <button type="submit" className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white">Save invoice</button>
      <p className="text-sm text-slate-600">{status}</p>
    </form>
  );
}
