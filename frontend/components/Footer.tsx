import Link from "next/link";
import { GraduationCap, Mail, Phone, MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-ink text-white/80">
      <div className="container-iway grid gap-10 py-14 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <Link href="/" className="flex items-center gap-2 font-display text-lg font-bold text-white">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary">
              <GraduationCap size={18} />
            </span>
            IWAY LMS
          </Link>
          <p className="mt-4 text-sm leading-relaxed text-white/55">Learn. Build. Innovate. Grow.</p>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-white">Platform</h4>
          <ul className="space-y-2.5 text-sm text-white/60">
            <li><Link href="/courses" className="hover:text-white">Courses</Link></li>
            <li><Link href="/internships" className="hover:text-white">Internships</Link></li>
            <li><Link href="/corporate-training" className="hover:text-white">Corporate Training</Link></li>
            <li><Link href="/gallery" className="hover:text-white">Gallery</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-white">Company</h4>
          <ul className="space-y-2.5 text-sm text-white/60">
            <li><Link href="/about" className="hover:text-white">About IWAY</Link></li>
            <li><Link href="/team" className="hover:text-white">Our Team</Link></li>
            <li><Link href="/contact" className="hover:text-white">Contact Us</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="mb-4 text-sm font-semibold uppercase tracking-wide text-white">Get in Touch</h4>
          <ul className="space-y-3 text-sm text-white/60">
            <li className="flex items-center gap-2"><Mail size={15} /> hello@iway.in</li>
            <li className="flex items-center gap-2"><Phone size={15} /> +91 98765 43210</li>
            <li className="flex items-center gap-2"><MapPin size={15} /> Ahmedabad, Gujarat, India</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10 py-6">
        <div className="container-iway flex flex-col items-center justify-between gap-3 text-xs text-white/45 sm:flex-row">
          <p>&copy; {new Date().getFullYear()} IWAY LMS. All rights reserved.</p>
          <p>Developed by <span className="font-semibold text-white/70">Aiventra AI</span></p>
        </div>
      </div>
    </footer>
  );
}
