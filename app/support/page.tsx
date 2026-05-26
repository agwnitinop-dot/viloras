import InfoPage from "../components/InfoPage";

export default function SupportPage() {
  return (
    <InfoPage
      eyebrow="Guest Care"
      title="Support"
      accent="Team"
      description="Vilora's support helps guests and hosts resolve booking questions, account issues, payment concerns, and urgent stay-related problems."
      sections={[
        {
          title: "How We Can Help",
          items: [
            "Booking changes, cancellation questions, and reservation details.",
            "Payment, receipt, refund, and payout support.",
            "Account access, profile updates, and identity verification questions.",
            "Urgent stay issues that need quick coordination with hosts.",
          ],
        },
        {
          title: "Before You Contact Us",
          body: "Have your booking reference, property name, travel dates, and account email ready. This helps our team find the right reservation faster.",
        },
        {
          title: "Urgent Stay Issues",
          body: "If there is an immediate safety risk, contact local emergency services first. Then contact Vilora's support so we can help document and coordinate the next steps.",
        },
      ]}
    />
  );
}
