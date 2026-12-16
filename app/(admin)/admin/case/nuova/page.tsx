import { ListingForm } from "@/components/admin/ListingForm";
import { requireAdmin } from "@/lib/admin-auth";

export default async function NewHouse() {
  await requireAdmin();
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-semibold">Nuova casa</h1>
      <ListingForm l={null} />
    </div>
  );
}
