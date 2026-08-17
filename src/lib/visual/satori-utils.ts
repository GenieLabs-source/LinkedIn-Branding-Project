import satori from "satori";
import { Resvg } from "@resvg/resvg-js";
import { readFile } from "fs/promises";
import { join } from "path";
import type { ReactNode } from "react";

let fontDataCache: ArrayBuffer | null = null;

async function getFontData(): Promise<ArrayBuffer> {
  if (fontDataCache) return fontDataCache;

  const fontPath = join(process.cwd(), "public", "fonts", "Inter-Bold.ttf");
  try {
    fontDataCache = (await readFile(fontPath)).buffer as ArrayBuffer;
  } catch {
    const response = await fetch(
      "https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuFuYMZg.ttf"
    );
    fontDataCache = await response.arrayBuffer();
  }
  return fontDataCache;
}

let fontRegularCache: ArrayBuffer | null = null;

async function getRegularFontData(): Promise<ArrayBuffer> {
  if (fontRegularCache) return fontRegularCache;

  const fontPath = join(process.cwd(), "public", "fonts", "Inter-Regular.ttf");
  try {
    fontRegularCache = (await readFile(fontPath)).buffer as ArrayBuffer;
  } catch {
    const response = await fetch(
      "https://fonts.gstatic.com/s/inter/v18/UcCO3FwrK3iLTeHuS_nVMrMxCp50SjIw2boKoduKmMEVuLWYMZg.ttf"
    );
    fontRegularCache = await response.arrayBuffer();
  }
  return fontRegularCache;
}

export async function renderToSvg(
  element: ReactNode,
  width: number,
  height: number
): Promise<string> {
  const [boldFont, regularFont] = await Promise.all([
    getFontData(),
    getRegularFontData(),
  ]);

  return satori(element as React.ReactElement, {
    width,
    height,
    fonts: [
      { name: "Inter", data: boldFont, weight: 700, style: "normal" },
      { name: "Inter", data: regularFont, weight: 400, style: "normal" },
    ],
  });
}

export async function renderToPng(
  element: ReactNode,
  width: number,
  height: number
): Promise<Buffer> {
  const svg = await renderToSvg(element, width, height);
  const resvg = new Resvg(svg, {
    fitTo: { mode: "width", value: width },
  });
  const pngData = resvg.render();
  return Buffer.from(pngData.asPng());
}
