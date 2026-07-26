import { LayoutDashboard, BookOpen, ClipboardList, HelpCircle, CalendarCheck, Video, Award, Receipt } from "lucide-react";

export const studentNavItems = [
  { label: "Overview", href: "/dashboard/student", icon: <LayoutDashboard size={16} /> },
  { label: "Browse Courses", href: "/courses", icon: <BookOpen size={16} /> },
  { label: "Assignments", href: "/dashboard/student/assignments", icon: <ClipboardList size={16} /> },
  { label: "Quizzes", href: "/dashboard/student/quizzes", icon: <HelpCircle size={16} /> },
  { label: "Live Classes", href: "/dashboard/student/live-classes", icon: <Video size={16} /> },
  { label: "Attendance", href: "/dashboard/student/attendance", icon: <CalendarCheck size={16} /> },
  { label: "Certificates", href: "/dashboard/student/certificates", icon: <Award size={16} /> },
  { label: "Payments", href: "/dashboard/student/payments", icon: <Receipt size={16} /> },
];
