import { notFound } from "next/navigation";

import { InvoiceForm } from "@/src/components/invoice-form";
import { sql } from "@/src/lib/db";

export default async function EditInvoicePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const invoiceRes = await sql<{
    invoice_number: string;
    client: string;
    invoice_date: string;
    due_date: string;
    tax_percent: string;
    currency: string;
    status: "draft" | "sent" | "paid" | "overdue";
  }>`
    SELECT invoice_number, client, invoice_date::text, due_date::text, tax_percent::text, currency, status
    FROM invoices
    WHERE id = ${id}
    LIMIT 1;
  `;

  if (!invoiceRes.rowCount) notFound();

  const itemsRes = await sql<{ description: string; qty: string; unit_price: string }>`
    SELECT description, qty::text, unit_price::text
    FROM invoice_items
    WHERE invoice_id = ${id}
    ORDER BY id ASC;
  `;

  const invoice = invoiceRes.rows[0];

  return (
    <InvoiceForm
      invoiceId={id}
      initial={{
        invoiceNumber: invoice.invoice_number,
        client: invoice.client,
        invoiceDate: invoice.invoice_date,
        dueDate: invoice.due_date,
        taxPercent: Number(invoice.tax_percent),
        currency: invoice.currency,
        status: invoice.status,
        items: itemsRes.rows.map((item) => ({
          description: item.description,
          qty: Number(item.qty),
          unitPrice: Number(item.unit_price),
        })),
      }}
    />
  );
}
