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
    top_destinations: "Top Destinations", dream_destinations: "Dream destinations", await: "await", explore_all: "Explore All →",
    map_explorer: "Map Explorer", explore_stays_by: "Explore stays by", location: "location", open_full_search: "Open Full Search →",
    why_viloras: "Why Vilora's", beyond_ordinary: "Beyond ordinary", hospitality: "hospitality", for_property_owners: "For Property Owners",
    turn_property: "Turn your property into a", luxury_income_stream: "luxury income stream", learn_more: "Learn More",
  },
  Hindi: {
    discover: "खोजें", experiences: "अनुभव", destinations: "गंतव्य", map: "मानचित्र", search: "खोज",
    sign_in: "साइन इन", join_free: "मुफ़्त जुड़ें", where_to_go: "आप कहाँ जाना चाहते हैं?", featured_stays: "विशेष ठहराव",
    top_destinations: "शीर्ष गंतव्य", dream_destinations: "सपनों के गंतव्य", await: "आपका इंतज़ार", explore_all: "सभी देखें →",
    map_explorer: "मानचित्र खोज", explore_stays_by: "ठहराव खोजें", location: "स्थान", open_full_search: "पूर्ण खोज खोलें →",
    why_viloras: "क्यों विलोराज़", beyond_ordinary: "साधारण से परे", hospitality: "मेहमाननवाज़ी", for_property_owners: "संपत्ति मालिकों के लिए",
    turn_property: "अपनी संपत्ति को बनाएं", luxury_income_stream: "लक्ज़री आय का स्रोत", learn_more: "और जानें",
  },
  Spanish: {
    discover: "Descubrir", experiences: "Experiencias", destinations: "Destinos", map: "Mapa", search: "Buscar",
    sign_in: "Iniciar sesión", join_free: "Únete gratis", where_to_go: "¿A dónde quieres ir?", featured_stays: "Estancias destacadas",
    top_destinations: "Destinos principales", dream_destinations: "Destinos de ensueño", await: "te esperan", explore_all: "Explorar todo →",
    map_explorer: "Explorador de mapa", explore_stays_by: "Explora estancias por", location: "ubicación", open_full_search: "Abrir búsqueda completa →",
    why_viloras: "Por qué Vilora's", beyond_ordinary: "Más allá de lo ordinario", hospitality: "hospitalidad", for_property_owners: "Para propietarios",
    turn_property: "Convierte tu propiedad en", luxury_income_stream: "ingresos de lujo", learn_more: "Saber más",
  },
  French: {
    discover: "Découvrir", experiences: "Expériences", destinations: "Destinations", map: "Carte", search: "Rechercher",
    sign_in: "Se connecter", join_free: "Rejoindre", where_to_go: "Où voulez-vous aller ?", featured_stays: "Séjours vedettes",
    top_destinations: "Destinations phares", dream_destinations: "Destinations de rêve", await: "vous attendent", explore_all: "Explorer tout →",
    map_explorer: "Explorateur de carte", explore_stays_by: "Explorer des séjours par", location: "lieu", open_full_search: "Ouvrir la recherche complète →",
    why_viloras: "Pourquoi Vilora's", beyond_ordinary: "Au-delà de l'ordinaire", hospitality: "hospitalité", for_property_owners: "Pour les propriétaires",
    turn_property: "Transformez votre propriété en", luxury_income_stream: "revenu de luxe", learn_more: "En savoir plus",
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
