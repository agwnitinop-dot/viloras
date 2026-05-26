import InfoPage from "../components/InfoPage";

export default function AboutPage() {
  return (
    <InfoPage
      eyebrow="Vilora's"
      title="About"
      accent="Us"
      description="Vilora's curates distinctive luxury stays for travelers who want beautiful homes, dependable service, and memorable destinations."
      sections={[
        {
          title: "What We Do",
          body: "We connect guests with villas, retreats, penthouses, and unique stays selected for comfort, design, location, and host quality.",
        },
        {
          title: "Our Approach",
          items: [
            "Curated stays with clear property details and quality signals.",
            "Support for guests before, during, and after travel.",
            "Tools for hosts to manage listings, bookings, and guest relationships.",
          ],
        },
        {
          title: "Our Promise",
          body: "Vilora's focuses on trust, clarity, and hospitality so every trip feels considered from search to checkout.",
        },
      ]}
    />
  );
}
