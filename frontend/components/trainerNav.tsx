import { LayoutDashboard, BookOpen, ClipboardList, HelpCircle, CalendarCheck, Video, Users } from "lucide-react";

export const trainerNavItems = [
  { label: "Overview", href: "/dashboard/trainer", icon: <LayoutDashboard size={16} /> },
  { label: "My Courses", href: "/dashboard/trainer/courses", icon: <BookOpen size={16} /> },
  { label: "Students", href: "/dashboard/trainer/students", icon: <Users size={16} /> },
  { label: "Assignments", href: "/dashboard/trainer/assignments", icon: <ClipboardList size={16} /> },
  { label: "Quizzes", href: "/dashboard/trainer/quizzes", icon: <HelpCircle size={16} /> },
  { label: "Live Classes", href: "/dashboard/trainer/live-classes", icon: <Video size={16} /> },
  { label: "Attendance", href: "/dashboard/trainer/attendance", icon: <CalendarCheck size={16} /> },
];
