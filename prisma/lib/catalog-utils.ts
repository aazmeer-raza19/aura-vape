export function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export function parsePriceNumbers(priceDisplay: string | null | undefined): number[] {
  if (!priceDisplay?.trim()) return [];
  return (priceDisplay.replace(/,/g, "").match(/\d+/g) ?? []).map(Number);
}

function roundRetailPrice(value: number): number {
  if (value <= 0) return 0;
  if (value < 1000) return Math.max(50, Math.round(value / 50) * 50);
  if (value < 10000) return Math.round(value / 100) * 100 - 1;
  return Math.round(value / 500) * 500 - 50;
}

function defaultPriceForCategory(categorySlug: string, volume?: string | null): number {
  const vol = (volume ?? "").toLowerCase();

  if (categorySlug === "e-liquid") {
    if (vol.includes("100")) return 2799;
    if (vol.includes("60")) return 2699;
    if (vol.includes("30")) return 2199;
    return 2299;
  }
  if (categorySlug === "vape-coils") return 999;
  if (categorySlug === "disposables") return 2499;
  if (categorySlug === "vape-pods") return 4999;
  if (categorySlug === "vape-mods") return 12999;
  return 1999;
}

export function resolveCatalogPrice(
  priceDisplay: string | null | undefined,
  categorySlug: string,
  volume?: string | null,
): { price: number; priceDisplay: string } {
  const numbers = parsePriceNumbers(priceDisplay);
  let price: number;

  if (numbers.length >= 2) {
    price = roundRetailPrice((numbers[0] + numbers[numbers.length - 1]) / 2);
  } else if (numbers.length === 1) {
    price = roundRetailPrice(numbers[0]);
  } else {
    price = defaultPriceForCategory(categorySlug, volume);
  }

  return {
    price,
    priceDisplay: `PKR ${price.toLocaleString("en-PK")}`,
  };
}

export function unquoteSqlValue(value: string): string | null {
  const trimmed = value.trim();
  if (trimmed === "NULL") return null;
  if (trimmed.startsWith("'") && trimmed.endsWith("'")) {
    return trimmed
      .slice(1, -1)
      .replace(/\\'/g, "'")
      .replace(/\\n/g, "\n")
      .replace(/\\r/g, "\r")
      .replace(/\\\\/g, "\\");
  }
  return trimmed;
}

export function parseSqlTuple(tuple: string): Array<string | null> {
  const inner = tuple.trim().replace(/^\(/, "").replace(/\)$/, "");
  const values: string[] = [];
  let current = "";
  let inString = false;

  for (let i = 0; i < inner.length; i += 1) {
    const ch = inner[i];

    if (ch === "'" && inner[i - 1] !== "\\") {
      inString = !inString;
      current += ch;
      continue;
    }

    if (ch === "," && !inString) {
      values.push(current.trim());
      current = "";
      continue;
    }

    current += ch;
  }

  if (current.length) values.push(current.trim());
  return values.map(unquoteSqlValue);
}

export function extractInsertTuples(sql: string, tableName: string): string[] {
  const pattern = new RegExp(
    `INSERT INTO \\\`${tableName}\\\`[\\s\\S]*?VALUES\\s*([\\s\\S]*?);`,
    "gi",
  );

  const tuples: string[] = [];

  for (const match of sql.matchAll(pattern)) {
    const valuesBlock = match[1];
    if (!valuesBlock) continue;

    let depth = 0;
    let start = -1;

    for (let i = 0; i < valuesBlock.length; i += 1) {
      const ch = valuesBlock[i];
      if (ch === "(") {
        if (depth === 0) start = i;
        depth += 1;
      } else if (ch === ")") {
        depth -= 1;
        if (depth === 0 && start >= 0) {
          tuples.push(valuesBlock.slice(start, i + 1));
          start = -1;
        }
      }
    }
  }

  return tuples;
}
