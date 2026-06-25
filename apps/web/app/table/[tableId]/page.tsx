import { redirect } from "next/navigation";
import { use } from "react";

export default function TableRoot({ params }: { params: Promise<{ tableId: string }> }) {
  const { tableId } = use(params);
  redirect(`/table/${tableId}/home`);
}
