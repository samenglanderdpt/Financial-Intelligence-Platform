export function parseMoneyToMinor(value: string): number | null {
  const normalized = value.trim().replaceAll(",", "").replace(/^\((.*)\)$/, "-$1").replace(/[$£€]/g, "");
  if (!/^-?\d+(\.\d{1,2})?$/.test(normalized)) return null;
  const negative = normalized.startsWith("-");
  const [whole, decimal = ""] = normalized.replace("-", "").split(".");
  const amount = Number(whole) * 100 + Number(decimal.padEnd(2, "0"));
  if (!Number.isSafeInteger(amount)) return null;
  return negative ? -amount : amount;
}

export function formatMinor(amount: number | null, currency = "USD") {
  if (amount === null) return "Not set";
  return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(amount / 100);
}
