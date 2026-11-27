import type { Metadata } from "next";
import AssetVault from "@/components/AssetVault";

export const metadata: Metadata = {
  title: "Ассеты",
  description: "Будущая библиотека бесплатных 3D-ассетов Wisplink.",
};

export default function AssetsPage() {
  return <AssetVault as="h1" />;
}
