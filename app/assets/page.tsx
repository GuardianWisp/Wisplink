import type { Metadata } from "next";
import AssetsContent from "@/components/AssetsContent";

export const metadata: Metadata = {
  title: "Ассеты",
  description: "Будущая библиотека бесплатных 3D-ассетов Wisplink.",
};

export default function AssetsPage() {
  return <AssetsContent />;
}
