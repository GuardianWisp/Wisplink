import type { Metadata } from "next";
import WorksContent from "@/components/WorksContent";
import { getAllProjects } from "@/lib/projects";

export const metadata: Metadata = {
  title: "Проекты",
  description: "Кейсы Wisplink: 3D-дизайн, визуализация и моушн.",
};

export default function WorksPage() {
  return <WorksContent projects={getAllProjects()} />;
}
