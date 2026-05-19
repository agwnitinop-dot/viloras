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
  const normalized = raw?.toLowerCase().trim() || "";
  if (normalized.includes("inr") || normalized.includes("₹") || normalized.includes("rupee")) return "INR";
  return "USD";
}

export function readLanguagePreference(): string {
  const raw = safeReadStorage(["preferredLanguage", "selectedLanguage", "language"]) || "English";
  const normalized = raw.toLowerCase();
  if (normalized.includes("hindi") || normalized.includes("हिंदी")) return "Hindi";
  if (normalized.includes("english")) return "English";
  return raw;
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

export function subscribeToPreferenceChanges(onChange: () => void): () => void {
  if (typeof window === "undefined") return () => {};
  const handleStorage = (event: StorageEvent) => {
    if (!event.key || ["preferredCurrency", "selectedCurrency", "currency", "preferredLanguage", "selectedLanguage", "language"].includes(event.key)) {
      onChange();
    }
  };
  const handleFocus = () => onChange();

  window.addEventListener("storage", handleStorage);
  window.addEventListener("focus", handleFocus);
  return () => {
    window.removeEventListener("storage", handleStorage);
    window.removeEventListener("focus", handleFocus);
  };
}
