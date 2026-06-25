import { use } from "react";
import CameraUI from "./CameraUI";

export default function CameraPage({ params }: { params: Promise<{ tableId: string }> }) {
  const { tableId } = use(params);
  return <CameraUI tableId={tableId} />;
}
