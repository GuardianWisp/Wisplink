import { htmlResponse } from "@/lib/web/page";
import { linksPage } from "@/lib/web/links";

export const dynamic = "force-static";

export function GET() {
  return htmlResponse(linksPage());
}
