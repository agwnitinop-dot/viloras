import InfoPage from "../components/InfoPage";

export default function AccessibilityPage() {
  return (
    <InfoPage
      eyebrow="Access"
      title="Accessibility"
      accent="Statement"
      description="Vilora's aims to make travel planning usable for more people and encourages hosts to describe accessibility features clearly and accurately."
      sections={[
        {
          title: "Digital Accessibility",
          items: [
            "We aim for clear labels, readable contrast, keyboard-friendly navigation, and responsive layouts.",
            "We review new product surfaces for basic accessibility expectations as part of quality checks.",
            "If you find an accessibility issue, send details including the page URL and device used.",
          ],
        },
        {
          title: "Listing Accessibility",
          body: "Hosts should accurately describe step-free access, parking, elevators, doorway widths, bathroom access, and any mobility-related limitations.",
        },
        {
          title: "Guest Requests",
          body: "Guests should confirm accessibility needs with the host before booking when a specific feature is required for the stay.",
        },
      ]}
      contactEmail="accessibility@viloras.in"
    />
  );
}
