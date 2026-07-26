"use client";

import { useEffect, useState } from "react";
import { SectionHeading } from "@/components/ui";
import { CourseCard } from "@/components/Cards";
import { api } from "@/lib/api";
import { sampleCourses } from "@/lib/sampleData";

export default function CoursesPage() {
  const [courses, setCourses] = useState<any[]>(sampleCourses);
  const [query, setQuery] = useState("");

  useEffect(() => {
    api.get("/courses").then((r) => r.data.courses?.length && setCourses(r.data.courses)).catch(() => {});
  }, []);

  const filtered = courses.filter((c) => c.title.toLowerCase().includes(query.toLowerCase()));

  return (
    <div className="container-iway py-16">
      <SectionHeading eyebrow="Courses" title="All Courses" description="Live, mentor-led programs across the most in-demand technology domains." />
      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search courses…"
        className="mb-8 w-full max-w-sm rounded-full border border-line bg-white px-5 py-2.5 text-sm outline-none focus:border-primary"
      />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {filtered.map((c) => <CourseCard key={c.id} course={c} />)}
      </div>
      {filtered.length === 0 && <p className="text-ink/50">No courses match "{query}".</p>}
    </div>
  );
}
