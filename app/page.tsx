import { InvoiceList } from "@/src/components/invoice-list";
import { MiniAppGuard } from "@/src/components/miniapp-guard";

export default function HomePage() {
  return (
    <MiniAppGuard>
      <div className="space-y-6">
        <h1 className="text-2xl font-semibold">Dashboard</h1>
        <InvoiceList />
      </div>
    </MiniAppGuard>
  );
}
