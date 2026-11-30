import { ImageResponse } from "next/og";
import { OgCard, loadOgFonts, ogSize } from "@/lib/og";

export const alt = "Wisplink — Никита Исаев, AI-дизайнер и 3D-дженералист";
export const size = ogSize;
export const contentType = "image/png";

const eyebrow = "Портфолио";
const title = "AI-дизайнер и 3D-дженералист";
const meta = "UX/UI, 3D и AI-дизайн";

export default async function Image() {
  const fonts = await loadOgFonts(`Wisplink${eyebrow}${title}${meta}`);

  return new ImageResponse(
    <OgCard eyebrow={eyebrow} title={title} meta={meta} />,
    { ...size, fonts }
  );
}
