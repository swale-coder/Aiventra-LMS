"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { SectionHeading } from "@/components/ui";
import { api } from "@/lib/api";
import { sampleGallery } from "@/lib/sampleData";

export default function GalleryPage() {
  const [albums, setAlbums] = useState<any[]>(sampleGallery);

  useEffect(() => {
    api.get("/gallery").then((r) => r.data.albums?.length && setAlbums(r.data.albums)).catch(() => {});
  }, []);

  return (
    <div className="container-iway py-16">
      <SectionHeading eyebrow="Gallery" title="Seminars, Workshops & Corporate Programs" description="A look inside IWAY classrooms, internship demo days, and corporate training sessions." />
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {albums.map((a) => (
          <div key={a.id} className="group relative h-48 overflow-hidden rounded-xl bg-primary-light">
            {(a.coverImage || a.items?.[0]?.url) && (
              <Image src={a.coverImage || a.items[0].url} alt={a.title} fill className="object-cover transition-transform duration-300 group-hover:scale-105" />
            )}
            <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/65 to-transparent p-3">
              <p className="text-sm font-medium text-white">{a.title}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
