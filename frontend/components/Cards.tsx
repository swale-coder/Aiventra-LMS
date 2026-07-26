import Link from "next/link";
import Image from "next/image";
import { Clock, ArrowUpRight } from "lucide-react";
import { Card, Badge } from "./ui";

export function CourseCard({ course }: { course: any }) {
  return (
    <Link href={`/courses/${course.slug}`} className="group block">
      <Card className="overflow-hidden transition-transform duration-200 group-hover:-translate-y-1">
        <div className="relative h-44 w-full overflow-hidden bg-primary-light">
          {course.thumbnail && (
            <Image src={course.thumbnail} alt={course.title} fill className="object-cover transition-transform duration-300 group-hover:scale-105" />
          )}
        </div>
        <div className="p-5">
          {course.category?.name && <Badge tone="primary">{course.category.name}</Badge>}
          <h3 className="mt-3 font-display text-lg font-semibold text-ink">{course.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-ink/60">{course.description}</p>
          {course.instructor?.name && (
            <p className="mt-3 flex items-center gap-2 text-xs font-medium text-ink/55">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-primary-light text-[10px] font-bold text-primary-dark">
                {course.instructor.name.charAt(0)}
              </span>
              {course.instructor.name}
            </p>
          )}
          <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
            <span className="flex items-center gap-1.5 text-xs font-medium text-ink/50">
              <Clock size={14} /> {course.duration}
            </span>
            <span className="flex items-center gap-1 text-sm font-bold text-primary">
              ₹{Number(course.price).toLocaleString("en-IN")}
              <ArrowUpRight size={15} className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </span>
          </div>
        </div>
      </Card>
    </Link>
  );
}

export function InternshipCard({ internship }: { internship: any }) {
  return (
    <Link href={`/internships/${internship.slug}`} className="group block">
      <Card className="overflow-hidden transition-transform duration-200 group-hover:-translate-y-1">
        <div className="relative h-40 w-full overflow-hidden bg-accent-light">
          {internship.thumbnail && (
            <Image src={internship.thumbnail} alt={internship.title} fill className="object-cover transition-transform duration-300 group-hover:scale-105" />
          )}
        </div>
        <div className="p-5">
          <Badge tone="accent">{internship.category}</Badge>
          <h3 className="mt-3 font-display text-lg font-semibold text-ink">{internship.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm text-ink/60">{internship.description}</p>
          {internship.mentor?.name && (
            <p className="mt-3 flex items-center gap-2 text-xs font-medium text-ink/55">
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-accent-light text-[10px] font-bold text-accent-dark">
                {internship.mentor.name.charAt(0)}
              </span>
              {internship.mentor.name}
            </p>
          )}
          <div className="mt-4 flex items-center justify-between border-t border-line pt-4 text-xs font-medium text-ink/50">
            <span>{internship.duration}</span>
            <span className="text-sm font-bold text-accent-dark">₹{Number(internship.price).toLocaleString("en-IN")}</span>
          </div>
        </div>
      </Card>
    </Link>
  );
}
