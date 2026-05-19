export type CurrencyCode = "USD" | "INR";

function safeReadStorage(keys: string[]): string | null {
  if (typeof window === "undefined") return null;
  for (const key of keys) {
    const val = window.localStorage.getItem(key);
    if (val) return val;
  }
  return null;
}

export function readCurrencyPreference(): CurrencyCode {
  const raw = safeReadStorage(["preferredCurrency", "selectedCurrency", "currency"]);
  const normalized = raw?.toUpperCase();
  if (normalized === "INR" || normalized === "₹") return "INR";
  return "USD";
}

export function readLanguagePreference(): string {
  return safeReadStorage(["preferredLanguage", "selectedLanguage", "language"]) || "English";
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function convertFromUSD(amount: number, currency: CurrencyCode): number {
  if (currency === "INR") return Math.round(amount * 83);
  return amount;
}
