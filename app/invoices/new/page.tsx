import { InvoiceForm } from "@/src/components/invoice-form";
import { MiniAppGuard } from "@/src/components/miniapp-guard";

export default function NewInvoicePage() {
  return (
    <MiniAppGuard>
      <InvoiceForm />
    </MiniAppGuard>
  );
}
