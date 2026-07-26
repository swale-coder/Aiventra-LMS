"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Star, Users, BookOpen, Building2, Award, PlayCircle, CheckCircle2 } from "lucide-react";
import { LinkButton, SectionHeading, JourneyRail, Card, Badge } from "@/components/ui";
import { CourseCard, InternshipCard } from "@/components/Cards";
import { api } from "@/lib/api";
import { sampleCourses, sampleInternships, sampleTeam, sampleTestimonials, sampleGallery } from "@/lib/sampleData";

export default function HomePage() {
  const [courses, setCourses] = useState<any[]>(sampleCourses);
  const [internships, setInternships] = useState<any[]>(sampleInternships);
  const [team, setTeam] = useState<any[]>(sampleTeam);
  const [testimonials, setTestimonials] = useState<any[]>(sampleTestimonials);
  const [gallery, setGallery] = useState<any[]>(sampleGallery);

  useEffect(() => {
    api.get("/courses").then((r) => r.data.courses?.length && setCourses(r.data.courses)).catch(() => {});
    api.get("/internships").then((r) => r.data.internships?.length && setInternships(r.data.internships)).catch(() => {});
    api.get("/team").then((r) => r.data.team?.length && setTeam(r.data.team)).catch(() => {});
    api.get("/testimonials").then((r) => r.data.testimonials?.length && setTestimonials(r.data.testimonials)).catch(() => {});
    api.get("/gallery").then((r) => r.data.albums?.length && setGallery(r.data.albums)).catch(() => {});
  }, []);

  return (
    <>
      {/* ---------------- HERO ---------------- */}
      <section className="border-b border-line bg-paper">
        <div className="container-iway grid items-center gap-14 py-16 lg:grid-cols-2 lg:py-24">
          <div>
            <JourneyRail active={-1} />
            <h1 className="mt-6 font-display text-4xl font-bold leading-[1.1] text-ink sm:text-5xl lg:text-[3.4rem]">
              Train for the technology careers companies are hiring for.
            </h1>
            <p className="mt-6 max-w-lg text-lg leading-relaxed text-ink/65">
              IWAY LMS is a live-led learning platform for AI, web development, cloud, and data science — built for
              students who want to build real projects, not just watch videos.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <LinkButton href="/courses" variant="accent" className="px-7 py-3 text-base">
                Explore Courses <ArrowRight size={17} />
              </LinkButton>
              <LinkButton href="/internships" variant="outline" className="px-7 py-3 text-base">
                View Internships
              </LinkButton>
            </div>
            <div className="mt-12 grid max-w-md grid-cols-3 gap-6 border-t border-line pt-8">
              <Stat value="12,000+" label="Students trained" />
              <Stat value="40+" label="Live courses" />
              <Stat value="120+" label="Hiring partners" />
            </div>
          </div>

          {/* Signature element: live-class snapshot card */}
          <div className="relative mx-auto w-full max-w-sm">
            <Card className="p-5">
              <div className="flex items-center justify-between">
                <Badge tone="grow">Live Now</Badge>
                <span className="text-xs font-medium text-ink/40">42 students</span>
              </div>
              <div className="mt-4 flex items-center gap-3">
                <span className="relative h-11 w-11 overflow-hidden rounded-full bg-primary-light">
                  <Image src="https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=100&q=80" alt="" fill className="object-cover" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-ink">Generative AI Fundamentals</p>
                  <p className="text-xs text-ink/50">with Riya Sharma</p>
                </div>
              </div>
              <div className="relative mt-4 flex h-32 items-center justify-center rounded-xl bg-ink">
                <PlayCircle className="text-white/90" size={40} />
              </div>
              <div className="mt-5 space-y-2.5">
                {["Module 3: Prompt Engineering", "Module 4: Building with APIs"].map((m, i) => (
                  <div key={m} className="flex items-center gap-2 text-sm text-ink/70">
                    <CheckCircle2 size={16} className={i === 0 ? "text-grow" : "text-ink/25"} /> {m}
                  </div>
                ))}
              </div>
            </Card>
            <Card className="absolute -bottom-6 -left-8 hidden w-44 p-4 sm:block">
              <p className="text-xs font-medium text-ink/50">Course progress</p>
              <p className="mt-1 font-display text-2xl font-bold text-ink">68%</p>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-line">
                <div className="h-full w-[68%] rounded-full bg-grow" />
              </div>
            </Card>
          </div>
        </div>
      </section>

      {/* ---------------- ABOUT ---------------- */}
      <section className="container-iway py-20">
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div>
            <SectionHeading eyebrow="About IWAY" title="An EdTech platform built around the way the industry actually hires." />
            <p className="text-base leading-relaxed text-ink/65">
              IWAY pairs live mentor-led classes with project-based internships and assessments that map directly to
              what employers test for. Every course is run by a working practitioner, recorded for later review, and
              backed by a certificate you can verify online.
            </p>
            <ul className="mt-6 space-y-3">
              {["Mentor-led live classes, recorded for replay", "Project-based internships with daily tasks", "Verifiable certificates with QR validation"].map((f) => (
                <li key={f} className="flex items-start gap-3 text-sm text-ink/75">
                  <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-grow" /> {f}
                </li>
              ))}
            </ul>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <InfoStat icon={<Users size={20} />} value="12,000+" label="Learners" />
            <InfoStat icon={<BookOpen size={20} />} value="40+" label="Courses & internships" />
            <InfoStat icon={<Building2 size={20} />} value="120+" label="Corporate partners" />
            <InfoStat icon={<Award size={20} />} value="9,500+" label="Certificates issued" />
          </div>
        </div>
      </section>

      {/* ---------------- FEATURED COURSES ---------------- */}
      <section className="border-y border-line bg-white py-20">
        <div className="container-iway">
          <SectionHeading eyebrow="Featured Courses" title="Pick a track and start building this week" description="Hands-on, mentor-led programs in the most in-demand tech domains." />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {courses.slice(0, 4).map((c) => <CourseCard key={c.id} course={c} />)}
          </div>
          <div className="mt-10 text-center">
            <LinkButton href="/courses" variant="outline">View All Courses <ArrowRight size={16} /></LinkButton>
          </div>
        </div>
      </section>

      {/* ---------------- INTERNSHIPS ---------------- */}
      <section className="container-iway py-20">
        <SectionHeading eyebrow="Internship Programs" title="Graduate with a portfolio, not just a transcript" description="4-week project internships across AI, Web Development, Cloud, and Data Science." />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {internships.slice(0, 4).map((i) => <InternshipCard key={i.id} internship={i} />)}
        </div>
      </section>

      {/* ---------------- CORPORATE TRAINING ---------------- */}
      <section className="bg-ink py-20 text-white">
        <div className="container-iway grid items-center gap-12 lg:grid-cols-2">
          <div>
            <p className="mb-3 text-sm font-semibold uppercase tracking-widest text-accent">Corporate Training</p>
            <h2 className="font-display text-3xl font-semibold sm:text-4xl">Upskill your team with curriculum built for your stack.</h2>
            <p className="mt-5 max-w-md text-white/65">Custom cohorts, on-site or live-online, with progress reporting for your L&amp;D team.</p>
            <LinkButton href="/corporate-training" variant="accent" className="mt-8 px-7 py-3 text-base">
              Request Training <ArrowRight size={17} />
            </LinkButton>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {["Custom curriculum", "Dedicated mentors", "Progress dashboards", "Completion certificates"].map((f) => (
              <div key={f} className="rounded-xl border border-white/10 bg-white/5 p-5 text-sm font-medium">{f}</div>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- TEAM ---------------- */}
      <section className="container-iway py-20">
        <SectionHeading eyebrow="Our Mentors" title="Learn from people who build this stuff for a living" align="center" />
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {team.slice(0, 4).map((m) => (
            <div key={m.id} className="text-center">
              <span className="relative mx-auto block h-28 w-28 overflow-hidden rounded-full bg-primary-light">
                {m.avatar && <Image src={m.avatar} alt={m.name} fill className="object-cover" />}
              </span>
              <p className="mt-4 font-display text-base font-semibold text-ink">{m.name}</p>
              <p className="text-sm text-ink/55">{m.designation}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ---------------- TESTIMONIALS ---------------- */}
      <section className="border-y border-line bg-white py-20">
        <div className="container-iway">
          <SectionHeading eyebrow="Student Stories" title="What learners say after finishing a program" align="center" />
          <div className="grid gap-6 lg:grid-cols-3">
            {testimonials.slice(0, 6).map((t) => (
              <Card key={t.id} className="p-6">
                <div className="flex gap-0.5 text-accent">
                  {Array.from({ length: t.rating }).map((_, i) => <Star key={i} size={15} fill="currentColor" />)}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-ink/75">&ldquo;{t.message}&rdquo;</p>
                <p className="mt-5 text-sm font-semibold text-ink">{t.studentName}</p>
                <p className="text-xs text-ink/50">{t.courseName}</p>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* ---------------- GALLERY ---------------- */}
      <section className="container-iway py-20">
        <SectionHeading eyebrow="Gallery" title="Moments from our classrooms and campuses" />
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {gallery.slice(0, 4).map((g) => (
            <div key={g.id} className="relative h-44 overflow-hidden rounded-xl bg-primary-light">
              {g.coverImage && <Image src={g.coverImage} alt={g.title} fill className="object-cover" />}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/60 to-transparent p-3">
                <p className="text-xs font-medium text-white">{g.title}</p>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-8 text-center">
          <LinkButton href="/gallery" variant="outline">View Full Gallery <ArrowRight size={16} /></LinkButton>
        </div>
      </section>

      {/* ---------------- CONTACT CTA ---------------- */}
      <section className="bg-primary py-16 text-white">
        <div className="container-iway flex flex-col items-center justify-between gap-6 text-center lg:flex-row lg:text-left">
          <div>
            <h2 className="font-display text-2xl font-semibold sm:text-3xl">Have a question before you enroll?</h2>
            <p className="mt-2 text-white/75">Our admissions team replies within one business day.</p>
          </div>
          <LinkButton href="/contact" variant="accent" className="px-7 py-3 text-base">
            Contact Us <ArrowRight size={17} />
          </LinkButton>
        </div>
      </section>
    </>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-2xl font-bold text-ink">{value}</p>
      <p className="text-xs text-ink/50">{label}</p>
    </div>
  );
}

function InfoStat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) {
  return (
    <Card className="p-5">
      <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-light text-primary">{icon}</span>
      <p className="mt-4 font-display text-xl font-bold text-ink">{value}</p>
      <p className="text-xs text-ink/50">{label}</p>
    </Card>
  );
}
