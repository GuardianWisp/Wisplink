import type { ReactElement } from "react";

export const ogSize = { width: 1200, height: 630 };

async function loadGoogleFont(weight: number, text: string) {
  const url = `https://fonts.googleapis.com/css2?family=Golos+Text:wght@${weight}&text=${encodeURIComponent(text)}`;
  const css = await (await fetch(url)).text();
  const match = css.match(/src: url\(([^)]+)\) format\('(opentype|truetype)'\)/);
  const fontUrl = match?.[1];
  if (!fontUrl) throw new Error("Failed to resolve Golos Text font asset");
  const res = await fetch(fontUrl);
  if (!res.ok) throw new Error("Failed to fetch Golos Text font asset");
  return res.arrayBuffer();
}

/** Loads only the glyphs actually used across the card, subset per request. */
export async function loadOgFonts(text: string) {
  const [regular, medium] = await Promise.all([loadGoogleFont(400, text), loadGoogleFont(500, text)]);
  return [
    { name: "Golos", data: regular, weight: 400 as const },
    { name: "Golos", data: medium, weight: 500 as const },
  ];
}

/**
 * Shared OG card layout — flat light background and big
 * type, like the site itself,
 * so shared links look like they came from the site itself.
 */
export function OgCard({
  eyebrow,
  title,
  meta,
}: {
  eyebrow: string;
  title: string;
  meta?: string;
}): ReactElement {
  return (
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        backgroundColor: "#f5f5f5",
        padding: "76px",
        fontFamily: "Golos",
      }}
    >
      <div
        style={{
          display: "flex",
          fontSize: 22,
          fontWeight: 500,
          letterSpacing: 5,
          textTransform: "uppercase",
          color: "#1c1c1c",
        }}
      >
        Nikita Isaev
      </div>
      <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
        <div
          style={{
            display: "flex",
            fontSize: 20,
            fontWeight: 500,
            letterSpacing: 4,
            textTransform: "uppercase",
            color: "#5e5e5e",
          }}
        >
          {eyebrow}
        </div>
        <div
          style={{
            display: "flex",
            fontSize: title.length > 26 ? 60 : 82,
            fontWeight: 400,
            letterSpacing: -2,
            lineHeight: 1.05,
            color: "#000000",
            maxWidth: 1000,
          }}
        >
          {title}
        </div>
        {meta && (
          <div
            style={{
              display: "flex",
              fontSize: 24,
              fontWeight: 500,
              color: "#5e5e5e",
            }}
          >
            {meta}
          </div>
        )}
      </div>
    </div>
  );
}
