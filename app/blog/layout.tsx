import { notFound } from "next/navigation";
import { showJournal } from "@/lib/site";

export default function BlogLayout({ children }: { children: React.ReactNode }) {
  if (!showJournal) notFound();
  return children;
}
