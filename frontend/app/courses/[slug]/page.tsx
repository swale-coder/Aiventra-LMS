"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { Clock, User, CheckCircle2, PlayCircle, FileText, ClipboardList, HelpCircle, ChevronDown } from "lucide-react";
import { Button, Badge, Card } from "@/components/ui";
import { api, getUser } from "@/lib/api";
import { purchase } from "@/lib/payment";
import { sampleCourses } from "@/lib/sampleData";

const typeIcon: Record<string, any> = {
  VIDEO: PlayCircle,
  DOC: FileText,
  ASSIGNMENT: ClipboardList,
  QUIZ: HelpCircle,
};

export default function CourseDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [course, setCourse] = useState<any>(sampleCourses.find((c) => c.slug === slug) || sampleCourses[0]);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [openModule, setOpenModule] = useState<number | null>(0);

  useEffect(() => {
    api.get(`/courses/${slug}`).then((r) => r.data.course && setCourse(r.data.course)).catch(() => {});
  }, [slug]);

  async function handleEnroll() {
    if (!getUser()) {
      window.location.href = "/login";
      return;
    }
    setStatus("loading");
    setErrorMessage("");
    const result = await purchase({ courseId: course.id });
    if (result.outcome === "free" || result.outcome === "paid") {
      setStatus("done");
    } else if (result.outcome === "cancelled") {
      setStatus("idle"); // user closed the Razorpay modal — let them try again
    } else {
      setStatus("error");
      setErrorMessage(result.message);
    }
  }

  const modules = course.modules || [];
  const totalLessons = modules.reduce((n: number, m: any) => n + (m.items?.length || 0), 0);

  return (
    <div className="container-iway py-16">
      <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
        <div>
          {course.category?.name && <Badge tone="primary">{course.category.name}</Badge>}
          <h1 className="mt-4 font-display text-3xl font-bold text-ink sm:text-4xl">{course.title}</h1>
          <p className="mt-4 text-base leading-relaxed text-ink/65">{course.description}</p>

          <div className="mt-6 flex flex-wrap gap-6 text-sm text-ink/60">
            <span className="flex items-center gap-2"><Clock size={16} /> {course.duration}</span>
            {course.instructor?.name && <span className="flex items-center gap-2"><User size={16} /> {course.instructor.name}</span>}
          </div>

          <div className="relative mt-8 h-72 w-full overflow-hidden rounded-2xl bg-primary-light">
            {course.thumbnail && <Image src={course.thumbnail} alt={course.title} fill className="object-cover" />}
          </div>

          {(course.learningOutcomes?.length || ["Build production-ready projects", "Get mentor code reviews", "Earn a verifiable certificate"]).length > 0 && (
            <div className="mt-10">
              <h2 className="font-display text-xl font-semibold text-ink">What you'll learn</h2>
              <ul className="mt-4 grid gap-3 sm:grid-cols-2">
                {(course.learningOutcomes?.length ? course.learningOutcomes : ["Build production-ready projects", "Get mentor code reviews", "Earn a verifiable certificate"]).map((o: string) => (
                  <li key={o} className="flex items-start gap-2 text-sm text-ink/75">
                    <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-grow" /> {o}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* ---- Course Content (curriculum) ---- */}
          {modules.length > 0 && (
            <div className="mt-10">
              <div className="flex items-baseline justify-between">
                <h2 className="font-display text-xl font-semibold text-ink">Course Content</h2>
                <span className="text-xs text-ink/45">{modules.length} modules · {totalLessons} lessons</span>
              </div>
              <div className="mt-4 divide-y divide-line overflow-hidden rounded-2xl border border-line">
                {modules.map((m: any, i: number) => (
                  <div key={m.id ?? i} className="bg-white">
                    <button
                      onClick={() => setOpenModule(openModule === i ? null : i)}
                      className="flex w-full items-center justify-between px-5 py-4 text-left"
                    >
                      <span className="text-sm font-semibold text-ink">{m.title}</span>
                      <span className="flex items-center gap-2 text-xs text-ink/45">
                        {m.items?.length || 0} lessons
                        <ChevronDown size={15} className={`transition-transform ${openModule === i ? "rotate-180" : ""}`} />
                      </span>
                    </button>
                    {openModule === i && (
                      <ul className="space-y-1 px-5 pb-4">
                        {(m.items || []).map((item: any) => {
                          const Icon = typeIcon[item.type] || FileText;
                          return (
                            <li key={item.id} className="flex items-center gap-2.5 rounded-lg px-2 py-2 text-sm text-ink/65 hover:bg-paper">
                              <Icon size={15} className="shrink-0 text-primary" /> {item.title}
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ---- Instructor ---- */}
          {course.instructor?.name && (
            <div className="mt-10">
              <h2 className="font-display text-xl font-semibold text-ink">Your Instructor</h2>
              <Card className="mt-4 flex items-center gap-4 p-5">
                <span className="relative h-14 w-14 shrink-0 overflow-hidden rounded-full bg-primary-light">
                  {course.instructor.avatar && <Image src={course.instructor.avatar} alt={course.instructor.name} fill className="object-cover" />}
                </span>
                <div>
                  <p className="font-display font-semibold text-ink">{course.instructor.name}</p>
                  {course.instructor.designation && <p className="text-xs text-primary">{course.instructor.designation}</p>}
                  {course.instructor.bio && <p className="mt-1 text-sm text-ink/60">{course.instructor.bio}</p>}
                </div>
              </Card>
            </div>
          )}
        </div>

        <Card className="h-fit p-6">
          <p className="font-display text-3xl font-bold text-ink">
            {Number(course.price) > 0 ? `₹${Number(course.price).toLocaleString("en-IN")}` : "Free"}
          </p>
          <p className="text-xs text-ink/50">
            {Number(course.price) > 0 ? "One-time payment · lifetime access" : "Free · lifetime access"}
          </p>
          <Button onClick={handleEnroll} disabled={status === "loading" || status === "done"} className="mt-6 w-full">
            {status === "done"
              ? "Enrolled ✓"
              : status === "loading"
              ? Number(course.price) > 0
                ? "Opening secure checkout…"
                : "Enrolling…"
              : Number(course.price) > 0
              ? "Buy Now"
              : "Enroll Now"}
          </Button>
          {status === "error" && <p className="mt-2 text-xs text-red-500">{errorMessage || "Something went wrong — please try again."}</p>}
          {Number(course.price) > 0 && <p className="mt-2 text-[11px] text-ink/40">Secured by Razorpay · cards, UPI, netbanking &amp; wallets</p>}
          <ul className="mt-6 space-y-2.5 text-sm text-ink/65">
            <li className="flex items-center gap-2"><Clock size={14} className="text-ink/40" /> {course.duration}</li>
            {course.instructor?.name && <li className="flex items-center gap-2"><User size={14} className="text-ink/40" /> Taught by {course.instructor.name}</li>}
            <li>✓ Live classes + recordings</li>
            <li>✓ Assignments &amp; quizzes</li>
            <li>✓ Certificate on completion</li>
          </ul>
        </Card>
      </div>
    </div>
  );
}
