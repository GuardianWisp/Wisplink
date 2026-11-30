import { htmlResponse, sitePage } from "@/lib/web/page";

export const dynamic = "force-static";

export function GET() {
  return htmlResponse(sitePage("/contact"));
}
