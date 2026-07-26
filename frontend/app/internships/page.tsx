"use client";

import { useEffect, useState } from "react";
import { SectionHeading } from "@/components/ui";
import { InternshipCard } from "@/components/Cards";
import { api } from "@/lib/api";
import { sampleInternships } from "@/lib/sampleData";

export default function InternshipsPage() {
  const [internships, setInternships] = useState<any[]>(sampleInternships);

  useEffect(() => {
    api.get("/internships").then((r) => r.data.internships?.length && setInternships(r.data.internships)).catch(() => {});
  }, []);

  return (
    <div className="container-iway py-16">
      <SectionHeading eyebrow="Internship Programs" title="All Internships" description="4-week project internships across AI, Web Development, Cloud Computing, and Data Science." />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {internships.map((i) => <InternshipCard key={i.id} internship={i} />)}
      </div>
    </div>
  );
}
