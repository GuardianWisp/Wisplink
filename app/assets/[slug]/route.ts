import { assetItems } from "@/lib/web/copy";
import { htmlResponse, sitePage } from "@/lib/web/page";

export const dynamic = "force-static";
export const dynamicParams = false;

export function generateStaticParams() {
  return assetItems.map((a) => ({ slug: a.slug }));
}

export function GET(_request: Request, { params }: { params: { slug: string } }) {
  return htmlResponse(sitePage(`/assets/${params.slug}`));
}
