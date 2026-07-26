import { LayoutDashboard, BookOpen, ClipboardList, Image as ImageIcon, Building2, Users, Quote, Award, Receipt } from "lucide-react";

export const adminNavItems = [
  { label: "Overview", href: "/dashboard/admin", icon: <LayoutDashboard size={16} /> },
  { label: "Courses", href: "/dashboard/admin/courses", icon: <BookOpen size={16} /> },
  { label: "Internships", href: "/dashboard/admin/internships", icon: <ClipboardList size={16} /> },
  { label: "Payments", href: "/dashboard/admin/payments", icon: <Receipt size={16} /> },
  { label: "Certificates", href: "/dashboard/admin/certificates", icon: <Award size={16} /> },
  { label: "Gallery", href: "/dashboard/admin/gallery", icon: <ImageIcon size={16} /> },
  { label: "Testimonials", href: "/dashboard/admin/testimonials", icon: <Quote size={16} /> },
  { label: "Corporate Leads", href: "/dashboard/admin/leads", icon: <Building2 size={16} /> },
  { label: "Trainers & Students", href: "/dashboard/admin/users", icon: <Users size={16} /> },
];
