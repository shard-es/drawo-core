export type FontshareFont = {
  name: string;
  slug: string;
  weights: readonly number[];
};

const FONTSHARE_FONT_ROWS = [
  ["Aktura", "aktura", [400]],
  ["Alpino", "alpino", [100, 300, 400, 500, 700, 900]],
  ["Amulya", "amulya", [300, 301, 400, 401, 500, 501, 700, 701]],
  ["Anton", "anton", [400]],
  ["Archivo", "archivo", [100, 101, 200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 900, 901, 0]],
  ["Array", "array", [400, 401, 600, 601, 700, 701]],
  ["Asap", "asap", [400, 401, 500, 501, 600, 601, 700, 701]],
  ["Author", "author", [200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701]],
  ["Azeret Mono", "azeret-mono", [100, 101, 200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 900, 901, 0]],
  ["Be Vietnam Pro", "beVietnam-pro", [100, 101, 200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 900, 901, 0]],
  ["Bebas Neue", "bebas-neue", [400]],
  ["Bespoke Sans", "bespoke-sans", [300, 301, 400, 401, 500, 501, 700, 701, 800, 801]],
  ["Bespoke Serif", "bespoke-serif", [300, 301, 400, 401, 500, 501, 700, 701, 800, 801]],
  ["Bespoke Slab", "bespoke-slab", [300, 301, 400, 401, 500, 501, 700, 701, 800, 801]],
  ["Bespoke Stencil", "bespoke-stencil", [300, 301, 400, 401, 500, 501, 700, 701, 800, 801]],
  ["Bevellier", "bevellier", [100, 101, 200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 900, 901, 0]],
  ["Bonny", "bonny", [100, 300, 400, 500, 700]],
  ["Boska", "boska", [200, 201, 300, 301, 400, 401, 500, 501, 700, 701, 900, 901]],
  ["Boxing", "boxing", [400]],
  ["Britney", "britney", [300, 400, 700, 1000]],
  ["Cabinet Grotesk", "cabinet-grotesk", [100, 200, 300, 400, 500, 700, 800, 900]],
  ["Chillax", "chillax", [200, 300, 400, 500, 600, 700]],
  ["Chubbo", "chubbo", [200, 201, 300, 301, 400, 401, 500, 501, 700, 701]],
  ["Clash Display", "clash-display", [200, 300, 400, 500, 600, 700]],
  ["Clash Grotesk", "clash-grotesk", [200, 300, 400, 500, 600, 700]],
  ["Comico", "comico", [400]],
  ["Crimson Pro", "crimson-pro", [200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 900, 901, 0]],
  ["Dancing Script", "dancing-script", [400, 700]],
  ["Epilogue", "epilogue", [100, 101, 200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 900, 901, 0]],
  ["Erode", "erode", [300, 301, 400, 401, 500, 501, 600, 601, 700, 701]],
  ["Excon", "excon", [100, 300, 400, 500, 700, 900]],
  ["Expose", "expose", [400, 500, 700, 900]],
  ["Familjen Grotesk", "familjen-grotesk", [400, 401, 500, 501, 600, 601, 700, 701]],
  ["Fira Sans", "fira-sans", [100, 101, 200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 900, 901, 0]],
  ["Gambarino", "gambarino", [400]],
  ["Gambetta", "gambetta", [300, 301, 400, 401, 500, 501, 600, 601, 700, 701]],
  ["General Sans", "general-sans", [200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701]],
  ["Hind", "hind", [300, 400, 500, 600, 700]],
  ["Hoover", "hoover", [100, 300, 400, 500, 700]],
  ["JetBrains Mono", "jet-brains-mono", [100, 101, 200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 0]],
  ["Kalam", "kalam", [300, 400, 700]],
  ["Karma", "karma", [300, 400, 500, 600, 700]],
  ["Khand", "khand", [300, 400, 500, 600, 700]],
  ["Kihim", "kihim", [400]],
  ["Kohinoor Zerone", "kohinoor-zerone", [100, 200]],
  ["Kola", "kola", [400]],
  ["Literata", "literata", [200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 900, 901, 0]],
  ["Lora", "lora", [400, 401, 500, 501, 600, 601, 700, 701]],
  ["Manrope", "manrope", [200, 300, 400, 500, 600, 700, 800]],
  ["Melodrama", "melodrama", [300, 400, 500, 600, 700]],
  ["Merriweather Sans", "merriweather-sans", [300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801]],
  ["Montserrat", "montserrat", [100, 101, 200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 900, 901, 0]],
  ["Neco", "neco", [400, 401, 500, 501, 700, 701, 900, 901]],
  ["New Title", "new-title", [200, 300, 400, 500, 700]],
  ["Nippo", "nippo", [200, 300, 400, 500, 700]],
  ["Nunito", "nunito", [200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 900, 901, 0]],
  ["Oswald", "oswald", [200, 300, 400, 500, 600, 700]],
  ["Outfit", "outfit", [100, 200, 300, 400, 500, 600, 700, 800, 900]],
  ["Pally", "pally", [400, 500, 700]],
  ["Panchang", "panchang", [200, 300, 400, 500, 600, 700, 800]],
  ["Paquito", "paquito", [400, 500, 700]],
  ["Pencerio", "pencerio", [50]],
  ["Pilcrow Rounded", "pilcrow-rounded", [400, 500, 600, 700, 900]],
  ["Plein", "plein", [300, 301, 400, 401, 500, 501, 700, 701, 900, 901]],
  ["Plus Jakarta Sans", "plus-jakarta-sans", [200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 0]],
  ["Poppins", "poppins", [100, 101, 200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 900, 901, 0]],
  ["Pramukh Rounded", "pramukh-rounded", [200, 201, 300, 301, 350, 351, 400, 401, 600, 601, 700, 701, 800, 801, 900, 901, 0]],
  ["Public Sans", "public-sans", [100, 101, 200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 900, 901, 0]],
  ["Quicksand", "quicksand", [300, 400, 500, 600, 700]],
  ["Quilon", "quilon", [400, 500, 600, 700]],
  ["Rajdhani", "rajdhani", [300, 400, 500, 600, 700]],
  ["Ranade", "ranade", [100, 101, 300, 301, 400, 401, 500, 501, 700, 701]],
  ["Recia", "recia", [300, 301, 400, 401, 500, 501, 600, 601, 700, 701]],
  ["Red Hat Display", "red-hat-display", [300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 900, 901, 0]],
  ["Rosaline", "rosaline", [400]],
  ["Roundo", "roundo", [200, 300, 400, 500, 600, 700]],
  ["Rowan", "rowan", [300, 301, 400, 401, 500, 501, 600, 601, 700, 701]],
  ["RX100", "rx-100", [400]],
  ["Satoshi", "satoshi", [300, 301, 400, 401, 500, 501, 700, 701, 900, 901]],
  ["Segment", "segment", [400]],
  ["Sentient", "sentient", [200, 201, 300, 301, 400, 401, 500, 501, 700, 701]],
  ["Sharpie", "sharpie", [300, 400, 700, 800, 900]],
  ["Sora", "sora", [100, 101, 200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 0]],
  ["Space Grotesk", "space-grotesk", [300, 400, 500, 600, 700]],
  ["Spline Sans", "spline-sans", [300, 400, 500, 600, 700]],
  ["Stardom", "stardom", [400]],
  ["Striper", "striper", [400]],
  ["Styro", "styro", [200, 300, 400, 500, 600, 700, 800, 900]],
  ["Supreme", "supreme", [100, 101, 200, 201, 300, 301, 400, 401, 500, 501, 700, 701, 800, 801, 0]],
  ["Switzer", "switzer", [100, 101, 200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 900, 901, 0]],
  ["Synonym", "synonym", [200, 300, 400, 500, 600, 700]],
  ["Tabular", "tabular", [300, 301, 400, 401, 500, 501, 600, 601, 700, 701]],
  ["Tanker", "tanker", [400]],
  ["Technor", "technor", [200, 300, 400, 500, 600, 700, 900]],
  ["Teko", "teko", [300, 400, 500, 600, 700]],
  ["Telma", "telma", [300, 400, 500, 700, 900]],
  ["Trench Slab", "trench-slab", [300, 400, 500, 600, 700]],
  ["Work Sans", "work-sans", [100, 101, 200, 201, 300, 301, 400, 401, 500, 501, 600, 601, 700, 701, 800, 801, 900, 901, 0]],
  ["Zina", "zina", [400]],
  ["Zodiak", "zodiak", [100, 101, 300, 301, 400, 401, 700, 701, 800, 801, 900, 901]],
] as const;

export const FONTSHARE_FONTS: readonly FontshareFont[] = FONTSHARE_FONT_ROWS.map(
  ([name, slug, weights]) => ({
    name,
    slug,
    weights: weights.filter((weight) => weight > 0),
  }),
);

const byName = new Map(FONTSHARE_FONTS.map((font) => [font.name, font]));

const loadedScope = new Map<string, "preview" | "full">();
const loadPromises = new Map<string, Promise<void>>();

const previewWeight = (weights: readonly number[]): number => {
  if (weights.includes(400)) return 400;
  const roman = weights.filter((weight) => weight % 2 === 0);
  return roman[0] ?? weights[0] ?? 400;
};

const stylesheetHref = (slug: string, weights: readonly number[]): string =>
  `https://api.fontshare.com/v2/css?f[]=${slug}@${weights.join(",")}&display=swap`;

const injectStylesheet = (slug: string, weights: readonly number[]): Promise<void> => {
  const key = `${slug}@${weights.join(",")}`;
  const pending = loadPromises.get(key);
  if (pending) return pending;

  const promise = new Promise<void>((resolve) => {
    if (typeof document === "undefined") {
      resolve();
      return;
    }

    const existing = document.querySelector(
      `link[data-drawo-fontshare="${key}"]`,
    );
    if (existing) {
      resolve();
      return;
    }

    const stylesheet = document.createElement("link");
    stylesheet.rel = "stylesheet";
    stylesheet.href = stylesheetHref(slug, weights);
    stylesheet.setAttribute("data-drawo-fontshare", key);
    stylesheet.addEventListener("load", () => resolve(), { once: true });
    stylesheet.addEventListener("error", () => resolve(), { once: true });
    document.head.appendChild(stylesheet);
  });

  loadPromises.set(key, promise);
  return promise;
};

export const fontsharePreviewWeight = (name: string): number => {
  const font = byName.get(name);
  return font ? previewWeight(font.weights) : 400;
};

export const isFontshareFamily = (name: string): boolean => byName.has(name);

const activateFaces = async (name: string, scope: "preview" | "full") => {
  if (typeof document === "undefined") return;
  const face = fontsharePreviewWeight(name);
  const requests = [`${face} 16px "${name}"`];
  if (scope === "full") {
    requests.push(
      `16px "${name}"`,
      `italic 16px "${name}"`,
      `700 16px "${name}"`,
    );
  }
  await Promise.all(
    requests.map((query) => document.fonts.load(query).catch(() => undefined)),
  );
};

export const ensureFontshareFamily = (
  name: string,
  scope: "preview" | "full" = "full",
): Promise<void> => {
  const font = byName.get(name);
  if (!font) return Promise.resolve();

  const current = loadedScope.get(font.slug);
  const nextScope: "preview" | "full" =
    current === "full" || scope === "full" ? "full" : "preview";
  loadedScope.set(font.slug, nextScope);

  const weights =
    nextScope === "full" ? font.weights : [previewWeight(font.weights)];

  return injectStylesheet(font.slug, weights).then(() =>
    activateFaces(font.name, nextScope),
  );
};

export const ensureSceneFontshareFonts = async (
  elements: readonly object[],
): Promise<void> => {
  const names = new Set<string>();
  for (const element of elements) {
    if (!("fontFamily" in element) || typeof element.fontFamily !== "string") {
      continue;
    }
    if (byName.has(element.fontFamily)) names.add(element.fontFamily);
  }
  await Promise.all([...names].map((name) => ensureFontshareFamily(name, "full")));
};
