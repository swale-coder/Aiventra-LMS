"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { SectionHeading, Card } from "@/components/ui";
import { api } from "@/lib/api";
import { sampleTeam } from "@/lib/sampleData";

export default function TeamPage() {
  const [team, setTeam] = useState<any[]>(sampleTeam);

  useEffect(() => {
    api.get("/team").then((r) => r.data.team?.length && setTeam(r.data.team)).catch(() => {});
  }, []);

  return (
    <div className="container-iway py-16">
      <SectionHeading eyebrow="Our Team" title="Trainers & Mentors" description="Every IWAY program is led by a working practitioner, not a script reader." align="center" />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {team.map((m) => (
          <Card key={m.id} className="p-6 text-center">
            <span className="relative mx-auto block h-24 w-24 overflow-hidden rounded-full bg-primary-light">
              {m.avatar && <Image src={m.avatar} alt={m.name} fill className="object-cover" />}
            </span>
            <p className="mt-4 font-display text-base font-semibold text-ink">{m.name}</p>
            <p className="text-sm text-primary">{m.designation}</p>
            <p className="mt-3 text-sm text-ink/60">{m.bio}</p>
          </Card>
        ))}
      </div>
    </div>
  );
}
