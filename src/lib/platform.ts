export const platforms = ["macos", "linux", "windows"] as const;
export type Platform = (typeof platforms)[number];

export const installCommands: Record<Platform, string> = {
  macos:
    "curl -fsSL https://raw.githubusercontent.com/crisbraatz/tailor/main/install.sh | sh",
  linux:
    "curl -fsSL https://raw.githubusercontent.com/crisbraatz/tailor/main/install.sh | sh",
  windows:
    "irm https://raw.githubusercontent.com/crisbraatz/tailor/main/install.ps1 | iex",
};

export function isPlatform(value: unknown): value is Platform {
  return platforms.some((platform) => platform === value);
}

export function detectPlatform(
  platform: string,
  userAgent: string,
): Platform | null {
  const browser = userAgent.toLowerCase();
  if (/android|iphone|ipad|ipod/.test(browser)) return null;

  const source = `${platform} ${browser}`.toLowerCase();
  if (/windows|win32|win64/.test(source)) return "windows";
  if (/macintosh|macintel|macos|mac os/.test(source)) return "macos";
  if (source.includes("linux")) return "linux";

  return null;
}
