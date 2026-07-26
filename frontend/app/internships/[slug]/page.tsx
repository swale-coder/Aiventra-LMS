"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import { Clock, CheckCircle2 } from "lucide-react";
import { Button, Badge, Card } from "@/components/ui";
import { api, getUser } from "@/lib/api";
import { purchase } from "@/lib/payment";
import { sampleInternships } from "@/lib/sampleData";

export default function InternshipDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const [internship, setInternship] = useState<any>(sampleInternships.find((i) => i.slug === slug) || sampleInternships[0]);
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    api.get(`/internships/${slug}`).then((r) => r.data.internship && setInternship(r.data.internship)).catch(() => {});
  }, [slug]);

  async function handleEnroll() {
    if (!getUser()) {
      window.location.href = "/login";
      return;
    }
    setStatus("loading");
    setErrorMessage("");
    const result = await purchase({ internshipId: internship.id });
    if (result.outcome === "free" || result.outcome === "paid") {
      setStatus("done");
    } else if (result.outcome === "cancelled") {
      setStatus("idle");
    } else {
      setStatus("error");
      setErrorMessage(result.message);
    }
  }

  return (
    <div className="container-iway py-16">
      <div className="grid gap-12 lg:grid-cols-[1.6fr_1fr]">
        <div>
          <Badge tone="accent">{internship.category}</Badge>
          <h1 className="mt-4 font-display text-3xl font-bold text-ink sm:text-4xl">{internship.title}</h1>
          <p className="mt-4 text-base leading-relaxed text-ink/65">{internship.description}</p>
          <span className="mt-6 flex items-center gap-2 text-sm text-ink/60"><Clock size={16} /> {internship.duration}</span>

          <div className="relative mt-8 h-72 w-full overflow-hidden rounded-2xl bg-accent-light">
            {internship.thumbnail && <Image src={internship.thumbnail} alt={internship.title} fill className="object-cover" />}
          </div>

          <div className="mt-10">
            <h2 className="font-display text-xl font-semibold text-ink">What's included</h2>
            <ul className="mt-4 grid gap-3 sm:grid-cols-2">
              {["Daily structured tasks", "Real project submission", "Attendance & progress tracking", "Completion certificate"].map((o) => (
                <li key={o} className="flex items-start gap-2 text-sm text-ink/75">
                  <CheckCircle2 size={17} className="mt-0.5 shrink-0 text-grow" /> {o}
                </li>
              ))}
            </ul>
          </div>
        </div>

        <Card className="h-fit p-6">
          <p className="font-display text-3xl font-bold text-ink">
            {Number(internship.price) > 0 ? `₹${Number(internship.price).toLocaleString("en-IN")}` : "Free"}
          </p>
          <p className="text-xs text-ink/50">{Number(internship.price) > 0 ? "One-time payment" : "No cost to apply"}</p>
          <Button onClick={handleEnroll} disabled={status === "loading" || status === "done"} className="mt-6 w-full">
            {status === "done"
              ? "Enrolled ✓"
              : status === "loading"
              ? Number(internship.price) > 0
                ? "Opening secure checkout…"
                : "Enrolling…"
              : Number(internship.price) > 0
              ? "Pay & Enroll"
              : "Apply Now"}
          </Button>
          {status === "error" && <p className="mt-2 text-xs text-red-500">{errorMessage || "Something went wrong — please try again."}</p>}
          {Number(internship.price) > 0 && <p className="mt-2 text-[11px] text-ink/40">Secured by Razorpay · cards, UPI, netbanking &amp; wallets</p>}
        </Card>
      </div>
    </div>
  );
}
