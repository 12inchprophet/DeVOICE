"use client";

import { useEffect, useState } from "react";

import { useMiniAppWallet } from "@/src/lib/miniapp";

type Profile = {
  name: string;
  logoUrl: string;
  email: string;
  payoutWallet: string;
};

const empty: Profile = { name: "", logoUrl: "", email: "", payoutWallet: "" };

export function ProfileForm() {
  const { walletAddress } = useMiniAppWallet();
  const [form, setForm] = useState<Profile>(empty);
  const [status, setStatus] = useState<string>("");

  useEffect(() => {
    if (!walletAddress) return;
    void (async () => {
      const res = await fetch("/api/profile", {
        headers: { "x-wallet-address": walletAddress },
      });
      if (!res.ok) return;
      const data = (await res.json()) as Profile;
      setForm({ ...empty, ...data, payoutWallet: data.payoutWallet || walletAddress });
    })();
  }, [walletAddress]);
  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    if (!walletAddress) return;

    setStatus("Saving...");
    const res = await fetch("/api/profile", {
      method: "PUT",
      headers: {
        "content-type": "application/json",
        "x-wallet-address": walletAddress,
      },
      body: JSON.stringify(form),
    });

    setStatus(res.ok ? "Saved" : "Failed to save");
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3 rounded-lg border border-slate-200 bg-white p-6">
      <h2 className="text-lg font-semibold">Business profile</h2>
      <input className="w-full rounded border p-2" placeholder="Business name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      <input className="w-full rounded border p-2" placeholder="Logo URL" value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} />
      <input className="w-full rounded border p-2" placeholder="Email" type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      <input className="w-full rounded border p-2" placeholder="Payout wallet" value={form.payoutWallet} onChange={(e) => setForm({ ...form, payoutWallet: e.target.value })} />
      <button className="rounded bg-slate-900 px-4 py-2 text-sm font-medium text-white" type="submit">Save profile</button>
      <p className="text-sm text-slate-600">{status}</p>
    </form>
  );
}
