import { CheckCircle2, Target, Eye } from "lucide-react";
import { SectionHeading, Card } from "@/components/ui";

export default function AboutPage() {
  return (
    <div className="container-iway py-16">
      <SectionHeading eyebrow="About Us" title="Built to close the gap between learning and hiring" description="IWAY trains students and working professionals through live, mentor-led technology programs — backed by Aiventra AI's platform engineering." />

      <div className="grid gap-6 sm:grid-cols-2">
        <Card className="p-7">
          <Target className="text-primary" size={26} />
          <h3 className="mt-4 font-display text-lg font-semibold">Our Mission</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink/65">
            Give every learner direct access to working practitioners, real projects, and a credential employers actually trust.
          </p>
        </Card>
        <Card className="p-7">
          <Eye className="text-primary" size={26} />
          <h3 className="mt-4 font-display text-lg font-semibold">Our Vision</h3>
          <p className="mt-2 text-sm leading-relaxed text-ink/65">
            To become the most trusted technology training brand for students and enterprises across India.
          </p>
        </Card>
      </div>

      <div className="mt-16 grid items-center gap-12 lg:grid-cols-2">
        <div>
          <h3 className="font-display text-2xl font-semibold text-ink">Why students choose IWAY</h3>
          <ul className="mt-6 space-y-4">
            {[
              "Live classes with working industry mentors, not pre-recorded scripts",
              "Project-first curriculum mapped to real hiring requirements",
              "Verifiable certificates with QR-based authenticity checks",
              "Dedicated corporate training tracks for enterprise teams",
            ].map((f) => (
              <li key={f} className="flex items-start gap-3 text-sm text-ink/75">
                <CheckCircle2 size={18} className="mt-0.5 shrink-0 text-grow" /> {f}
              </li>
            ))}
          </ul>
        </div>
        <Card className="p-8">
          <p className="font-display text-4xl font-bold text-primary">2026</p>
          <p className="mt-1 text-sm text-ink/50">Platform built &amp; operated by Aiventra AI</p>
          <div className="mt-6 grid grid-cols-2 gap-6 border-t border-line pt-6">
            <div>
              <p className="font-display text-2xl font-bold text-ink">12,000+</p>
              <p className="text-xs text-ink/50">Students trained</p>
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-ink">120+</p>
              <p className="text-xs text-ink/50">Hiring partners</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
