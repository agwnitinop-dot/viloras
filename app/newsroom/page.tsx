import InfoPage from "../components/InfoPage";

export default function NewsroomPage() {
  return (
    <InfoPage
      eyebrow="Company"
      title="Newsroom"
      description="Read company updates, product announcements, destination stories, and hospitality insights from Vilora's."
      sections={[
        {
          title: "Latest Updates",
          items: [
            "Vilora's expands curated luxury stays across beach, mountain, city, and countryside destinations.",
            "New host tools are focused on clearer listings, better guest communication, and smoother booking management.",
            "Guest experience improvements continue across search, reviews, booking, and support.",
          ],
        },
        {
          title: "Press Enquiries",
          body: "For media requests, interview coordination, or brand assets, contact the Vilora's communications team.",
        },
        {
          title: "Company Information",
          body: "Vilora's serves guests and hosts through a curated marketplace for luxury stays and travel experiences.",
        },
      ]}
      contactEmail="press@viloras.in"
    />
  );
}
