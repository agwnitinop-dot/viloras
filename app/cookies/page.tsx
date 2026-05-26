import InfoPage from "../components/InfoPage";

export default function CookieSettingsPage() {
  return (
    <InfoPage
      eyebrow="Privacy"
      title="Cookie"
      accent="Settings"
      description="Manage how Vilora's describes and uses cookies for essential platform features, analytics, personalization, and marketing."
      sections={[
        {
          title: "Essential Cookies",
          body: "Essential cookies keep the site secure, remember session state, and support account sign-in, booking, and payment flows. These cookies are required for the platform to work.",
        },
        {
          title: "Analytics Cookies",
          body: "Analytics cookies help us understand page performance, search activity, and feature usage so we can improve the guest and host experience.",
        },
        {
          title: "Marketing Cookies",
          body: "Marketing cookies may be used to measure campaigns and show more relevant travel inspiration. You can control non-essential cookies from your browser settings.",
        },
        {
          title: "Your Choices",
          items: [
            "You can block or delete cookies from your browser settings.",
            "Disabling essential cookies may prevent sign-in, booking, or payment features from working correctly.",
            "For privacy requests, contact privacy@viloras.in.",
          ],
        },
      ]}
      contactEmail="privacy@viloras.in"
    />
  );
}
