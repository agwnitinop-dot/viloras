import InfoPage from "../components/InfoPage";

export default function HelpCentrePage() {
  return (
    <InfoPage
      eyebrow="Help"
      title="Help"
      accent="Centre"
      description="Find quick guidance for using Vilora's, from searching for stays to preparing for check-in and managing hosting tasks."
      sections={[
        {
          title: "For Guests",
          items: [
            "Search by destination, dates, guests, and property style.",
            "Review house rules, cancellation terms, and total pricing before booking.",
            "Use your booking confirmation for check-in details and host communication.",
          ],
        },
        {
          title: "For Hosts",
          items: [
            "Keep listings accurate with current photos, pricing, availability, and house rules.",
            "Respond quickly to booking requests and guest questions.",
            "Maintain safety, cleanliness, and local compliance for every stay.",
          ],
        },
        {
          title: "Common Topics",
          items: [
            "Cancellations and refunds are covered in the Terms of Service.",
            "Privacy and data requests are covered in the Privacy Policy.",
            "Cookie choices are explained on the Cookie Settings page.",
          ],
        },
      ]}
    />
  );
}
