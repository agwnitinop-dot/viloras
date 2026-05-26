import InfoPage from "../components/InfoPage";

export default function SafetyInfoPage() {
  return (
    <InfoPage
      eyebrow="Trust"
      title="Safety"
      accent="Info"
      description="Safety is shared by Vilora's, hosts, and guests. We set expectations so every stay can be prepared, respectful, and secure."
      sections={[
        {
          title: "Guest Safety",
          items: [
            "Review listing details, amenities, house rules, and cancellation terms before booking.",
            "Keep all booking and payment activity on Vilora's for better support coverage.",
            "Report property, access, cleanliness, or safety concerns as soon as possible.",
          ],
        },
        {
          title: "Host Safety",
          items: [
            "Provide accurate access instructions and emergency contact details.",
            "Maintain smoke alarms, secure locks, safe utilities, and clear property rules.",
            "Disclose pools, stairs, balconies, security devices, and other relevant property features.",
          ],
        },
        {
          title: "Emergencies",
          body: "For immediate danger, medical emergencies, fire, or criminal activity, contact local emergency services first. Vilora's support can help after you are safe.",
        },
      ]}
    />
  );
}
