import { use } from "react";
import TabsShell from "./TabsShell";

export default function TabsLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ tableId: string }>;
}) {
  const { tableId } = use(params);
  return <TabsShell tableId={tableId}>{children}</TabsShell>;
}
