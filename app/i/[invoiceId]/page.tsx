import { notFound } from "next/navigation";

import { PayLinkPanel } from "@/src/components/pay-link-panel";
import { asMoney } from "@/src/lib/format";
import { sql } from "@/src/lib/db";

type InvoiceRow = {
  invoice_number: string;
  client: string;
  invoice_date: string;
  due_date: string;
  subtotal: string;
  total: string;
  tax_percent: string;
  currency: string;
  status: string;
  business_snapshot: { name: string; logoUrl?: string; email: string; payoutWallet: string };
};

export default async function PublicInvoicePage({ params }: { params: Promise<{ invoiceId: string }> }) {
  const { invoiceId } = await params;
  const invoiceRes = await sql<InvoiceRow>`
    SELECT invoice_number, client, invoice_date::text, due_date::text, subtotal::text, total::text,
           tax_percent::text, currency, status, business_snapshot
    FROM invoices
    WHERE id = ${invoiceId}
    LIMIT 1;
  `;

  if (!invoiceRes.rowCount) notFound();

  const invoice = invoiceRes.rows[0];
  const itemsRes = await sql<{ description: string; qty: string; unit_price: string; line_total: string }>`
    SELECT description, qty::text, unit_price::text, line_total::text
    FROM invoice_items
    WHERE invoice_id = ${invoiceId}
    ORDER BY id ASC;
  `;

  return (
    <div className="mx-auto max-w-3xl rounded-xl border border-slate-200 bg-white p-8 shadow-sm">
      <div className="mb-8 flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-semibold">Invoice {invoice.invoice_number}</h1>
          <p className="text-sm text-slate-600">Status: {invoice.status}</p>
        </div>
        <div className="text-right text-sm">
          <p className="font-semibold">{invoice.business_snapshot.name}</p>
          <p>{invoice.business_snapshot.email}</p>
        </div>
      </div>
      <div className="mb-6 grid gap-4 text-sm md:grid-cols-3">
        <div><p className="text-slate-500">Client</p><p className="font-medium">{invoice.client}</p></div>
        <div><p className="text-slate-500">Invoice date</p><p className="font-medium">{invoice.invoice_date}</p></div>
        <div><p className="text-slate-500">Due date</p><p className="font-medium">{invoice.due_date}</p></div>
      </div>
      <table className="mb-6 w-full text-left text-sm">
        <thead><tr className="border-b"><th className="py-2">Description</th><th className="py-2">Qty</th><th className="py-2">Unit</th><th className="py-2">Line total</th></tr></thead>
        <tbody>
          {itemsRes.rows.map((item, index) => (
            <tr key={index} className="border-b">
              <td className="py-2">{item.description}</td><td className="py-2">{Number(item.qty).toFixed(2)}</td>
              <td className="py-2">{asMoney(Number(item.unit_price), invoice.currency)}</td>
              <td className="py-2">{asMoney(Number(item.line_total), invoice.currency)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="mb-8 ml-auto max-w-xs space-y-1 text-sm">
        <p className="flex justify-between"><span>Subtotal</span><span>{asMoney(Number(invoice.subtotal), invoice.currency)}</span></p>
        <p className="flex justify-between"><span>Tax ({invoice.tax_percent}%)</span><span>{asMoney(Number(invoice.total) - Number(invoice.subtotal), invoice.currency)}</span></p>
        <p className="flex justify-between text-base font-semibold"><span>Total</span><span>{asMoney(Number(invoice.total), invoice.currency)}</span></p>
      </div>
      <PayLinkPanel payoutWallet={invoice.business_snapshot.payoutWallet} amount={Number(invoice.total)} currency={invoice.currency} />
    </div>
  );
}
