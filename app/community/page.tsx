import InfoPage from "../components/InfoPage";

export default function CommunityPage() {
  return (
    <InfoPage
      eyebrow="Hosting"
      title="Community"
      accent="Standards"
      description="Vilora's is built around respectful travel, responsible hosting, and clear expectations between guests and hosts."
      sections={[
        {
          title: "Our Standards",
          items: [
            "Treat every guest, host, neighbor, and support team member with respect.",
            "Use accurate information in listings, bookings, profiles, messages, and reviews.",
            "Keep payments, booking changes, and important communication on Vilora's.",
            "Follow local laws, property rules, and safety requirements.",
          ],
        },
        {
          title: "Reviews",
          body: "Reviews should be honest, relevant, and based on real stays. They should not include threats, private information, or discriminatory content.",
        },
        {
          title: "Responsible Hosting",
          body: "Hosts are responsible for property quality, legal compliance, neighbor impact, local taxes, and clear guest communication.",
        },
      ]}
    />
  );
}
