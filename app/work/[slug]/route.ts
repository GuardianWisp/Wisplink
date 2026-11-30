import { getAllProjects } from "@/lib/projects";
import { htmlResponse, sitePage } from "@/lib/web/page";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return getAllProjects().map((p) => ({ slug: p.slug }));
}

export function GET(_request: Request, { params }: { params: { slug: string } }) {
  return htmlResponse(sitePage(`/work/${params.slug}`));
}
