import { readFileSync } from "node:fs";
import path from "node:path";

import { describe, expect, it } from "vitest";

import { brandAssets } from "@/lib/brand-assets";

function pngHeader(file: string) {
  const buf = readFileSync(path.join(process.cwd(), file));
  expect(buf.subarray(0, 8).toString("hex")).toBe("89504e470d0a1a0a");
  return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20), colorType: buf[25] };
}

const RGBA = 6;

describe("brand assets", () => {
  const cases: [string, number, number, number][] = [
    ...Object.values(brandAssets).map(
      (a) => [`public${a.path}`, a.width, a.height, RGBA] as [string, number, number, number],
    ),
    ["src/app/icon.png", 512, 512, RGBA],
    ["src/app/apple-icon.png", 180, 180, RGBA],
  ];

  it.each(cases)("%s is %ix%i", (file, width, height, colorType) => {
    expect(pngHeader(file)).toEqual({ width, height, colorType });
  });

  it("serves a web manifest whose icons exist", async () => {
    const { default: manifest } = await import("@/app/manifest");
    const m = manifest();
    expect(m.name).toBe("Chore Quest");
    for (const icon of m.icons ?? []) {
      expect(() => readFileSync(path.join(process.cwd(), "public", icon.src))).not.toThrow();
    }
  });
});
