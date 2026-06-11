"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HostReviewsRedirect() {
  const router = useRouter();

  useEffect(() => {
    // Redirect to host dashboard with reviews tab active
    router.replace("/host/dashboard");
  }, [router]);

  return (
    <div style={{ minHeight: "100vh", background: "#080808", display: "flex", alignItems: "center", justifyContent: "center" }}>
      <p style={{ color: "#c9a96e", fontFamily: "'DM Sans', sans-serif", fontSize: 14 }}>
        Redirecting to reviews…
      </p>
    </div>
  );
}
