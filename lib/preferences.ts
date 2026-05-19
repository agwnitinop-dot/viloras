export type CurrencyCode = "USD" | "INR";
export type LanguageCode = "English" | "Hindi" | "Spanish" | "French";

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

export function readLanguagePreference(): LanguageCode {
  const raw = safeReadStorage(["preferredLanguage", "selectedLanguage", "language"]) || "English";
  const normalized = raw.toLowerCase();
  if (normalized.includes("hindi") || normalized.includes("हिंदी")) return "Hindi";
  if (normalized.includes("spanish") || normalized.includes("español")) return "Spanish";
  if (normalized.includes("french") || normalized.includes("français")) return "French";
  if (normalized.includes("english")) return "English";
  return "English";
}

export function formatMoney(amount: number, currency: CurrencyCode): string {
  return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(amount);
}

const I18N: Record<LanguageCode, Record<string, string>> = {
  English: {
    discover: "Discover", experiences: "Experiences", destinations: "Destinations", map: "Map", search: "Search",
    sign_in: "Sign In", join_free: "Join Free", where_to_go: "Where do you want to go?", featured_stays: "Featured Stays",
  },
  Hindi: {
    discover: "खोजें", experiences: "अनुभव", destinations: "गंतव्य", map: "मानचित्र", search: "खोज",
    sign_in: "साइन इन", join_free: "मुफ़्त जुड़ें", where_to_go: "आप कहाँ जाना चाहते हैं?", featured_stays: "विशेष ठहराव",
  },
  Spanish: {
    discover: "Descubrir", experiences: "Experiencias", destinations: "Destinos", map: "Mapa", search: "Buscar",
    sign_in: "Iniciar sesión", join_free: "Únete gratis", where_to_go: "¿A dónde quieres ir?", featured_stays: "Estancias destacadas",
  },
  French: {
    discover: "Découvrir", experiences: "Expériences", destinations: "Destinations", map: "Carte", search: "Rechercher",
    sign_in: "Se connecter", join_free: "Rejoindre", where_to_go: "Où voulez-vous aller ?", featured_stays: "Séjours vedettes",
  },
};

export function t(language: LanguageCode, key: string): string {
  return I18N[language]?.[key] || I18N.English[key] || key;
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
