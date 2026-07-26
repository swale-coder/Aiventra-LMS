import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  const password = await bcrypt.hash("Password@123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@iway.in" },
    update: {},
    create: { name: "IWAY Super Admin", email: "admin@iway.in", password, role: "SUPER_ADMIN" },
  });

  const trainerAI = await prisma.user.upsert({
    where: { email: "trainer@iway.in" },
    update: {},
    create: {
      name: "Riya Sharma",
      email: "trainer@iway.in",
      password,
      role: "TRAINER",
      designation: "Senior AI & Data Science Trainer",
      bio: "8+ years training engineers in AI, ML and cloud-native systems.",
    },
  });

  const trainerWeb = await prisma.user.upsert({
    where: { email: "karan.mehta@iway.in" },
    update: {},
    create: {
      name: "Karan Mehta",
      email: "karan.mehta@iway.in",
      password,
      role: "TRAINER",
      designation: "Lead Web Development Trainer",
      bio: "Full-stack engineer turned educator, ex-product engineering lead.",
    },
  });

  const trainerCloud = await prisma.user.upsert({
    where: { email: "priya.nair@iway.in" },
    update: {},
    create: {
      name: "Priya Nair",
      email: "priya.nair@iway.in",
      password,
      role: "TRAINER",
      designation: "Cloud & DevOps Trainer",
      bio: "AWS-certified architect with a passion for teaching infrastructure.",
    },
  });

  await prisma.user.upsert({
    where: { email: "student@iway.in" },
    update: {},
    create: { name: "Demo Student", email: "student@iway.in", password, role: "STUDENT" },
  });

  const catAI = await prisma.category.upsert({
    where: { slug: "artificial-intelligence" },
    update: {},
    create: { name: "Artificial Intelligence", slug: "artificial-intelligence" },
  });
  const catWeb = await prisma.category.upsert({
    where: { slug: "web-development" },
    update: {},
    create: { name: "Web Development", slug: "web-development" },
  });
  const catCloud = await prisma.category.upsert({
    where: { slug: "cloud-computing" },
    update: {},
    create: { name: "Cloud Computing", slug: "cloud-computing" },
  });

  const aiCourse = await prisma.course.upsert({
    where: { slug: "generative-ai-fundamentals" },
    update: {},
    create: {
      title: "Generative AI Fundamentals",
      slug: "generative-ai-fundamentals",
      description: "Learn the foundations of Generative AI, LLMs, and prompt engineering through hands-on projects.",
      duration: "6 Weeks",
      price: 4999,
      status: "PUBLISHED",
      categoryId: catAI.id,
      instructorId: trainerAI.id,
      learningOutcomes: ["Understand LLM architecture", "Build AI-powered apps", "Master prompt engineering"],
    },
  });

  // Sample curriculum (course content) so the "Course Content" section isn't empty out of the box.
  const existingModules = await prisma.courseModule.count({ where: { courseId: aiCourse.id } });
  if (existingModules === 0) {
    const m1 = await prisma.courseModule.create({ data: { courseId: aiCourse.id, title: "Module 1: Introduction to Generative AI", order: 0 } });
    await prisma.curriculumItem.createMany({
      data: [
        { moduleId: m1.id, title: "What is Generative AI?", type: "VIDEO", order: 0 },
        { moduleId: m1.id, title: "LLM Architecture Overview", type: "VIDEO", order: 1 },
        { moduleId: m1.id, title: "Quiz: Foundations", type: "QUIZ", order: 2 },
      ],
    });
    const m2 = await prisma.courseModule.create({ data: { courseId: aiCourse.id, title: "Module 2: Prompt Engineering", order: 1 } });
    await prisma.curriculumItem.createMany({
      data: [
        { moduleId: m2.id, title: "Prompt Design Patterns", type: "VIDEO", order: 0 },
        { moduleId: m2.id, title: "Assignment: Build a Prompt Library", type: "ASSIGNMENT", order: 1 },
      ],
    });
  }

  await prisma.course.upsert({
    where: { slug: "full-stack-web-development" },
    update: {},
    create: {
      title: "Full Stack Web Development",
      slug: "full-stack-web-development",
      description: "Build production-grade apps with React, Node.js, and MySQL from scratch.",
      duration: "10 Weeks",
      price: 6999,
      status: "PUBLISHED",
      categoryId: catWeb.id,
      instructorId: trainerWeb.id,
      learningOutcomes: ["Build REST APIs with Node.js", "Ship full-stack apps with React", "Work with relational databases"],
    },
  });

  await prisma.course.upsert({
    where: { slug: "cloud-computing-with-aws" },
    update: {},
    create: {
      title: "Cloud Computing with AWS",
      slug: "cloud-computing-with-aws",
      description: "Deploy, scale, and secure applications on AWS with hands-on labs.",
      duration: "8 Weeks",
      price: 5999,
      status: "PUBLISHED",
      categoryId: catCloud.id,
      instructorId: trainerCloud.id,
      learningOutcomes: ["Deploy apps on EC2 & ECS", "Design secure VPC architecture", "Automate with CI/CD pipelines"],
    },
  });

  await prisma.internship.upsert({
    where: { slug: "ai-internship" },
    update: {},
    create: {
      title: "AI Internship Program",
      slug: "ai-internship",
      description: "A 4-week hands-on internship building real-world AI applications under expert mentorship.",
      category: "AI",
      duration: "4 Weeks",
      price: 1999,
      status: "PUBLISHED",
      mentorId: trainerAI.id,
    },
  });

  await prisma.internship.upsert({
    where: { slug: "web-development-internship" },
    update: {},
    create: {
      title: "Web Development Internship",
      slug: "web-development-internship",
      description: "Ship a full production web app from idea to deployment.",
      category: "Web Development",
      duration: "4 Weeks",
      price: 1999,
      status: "PUBLISHED",
      mentorId: trainerWeb.id,
    },
  });

  // Indian-named student testimonials across regions and programs.
  await prisma.testimonial.createMany({
    data: [
      { studentName: "Aman Verma", courseName: "Generative AI Fundamentals", message: "IWAY LMS gave me real industry exposure — the live classes and mentorship were excellent.", rating: 5 },
      { studentName: "Sneha Patel", courseName: "AI Internship Program", message: "The internship project work made my resume stand out. Got placed within a month!", rating: 5 },
      { studentName: "Rohit Iyer", courseName: "Full Stack Web Development", message: "Best structured course I've taken online. Assignments were genuinely challenging.", rating: 5 },
      { studentName: "Priyanka Reddy", courseName: "Cloud Computing with AWS", message: "Hands-on AWS labs made all the difference — I could apply everything at my job immediately.", rating: 5 },
      { studentName: "Vikram Singh", courseName: "Web Development Internship", message: "Daily tasks kept me accountable, and my mentor's feedback was incredibly detailed.", rating: 5 },
      { studentName: "Ananya Joshi", courseName: "Generative AI Fundamentals", message: "I went from zero AI knowledge to shipping my own chatbot in six weeks. Highly recommend.", rating: 5 },
      { studentName: "Arjun Nair", courseName: "Full Stack Web Development", message: "The instructor explained backend concepts better than my entire college semester.", rating: 4 },
      { studentName: "Kavya Krishnan", courseName: "AI Internship Program", message: "Loved the project-first approach. My certificate helped me crack two interviews.", rating: 5 },
      { studentName: "Devansh Gupta", courseName: "Cloud Computing with AWS", message: "Clear explanations, real labs, and a mentor who actually answers your doubts on time.", rating: 5 },
    ],
    skipDuplicates: true,
  });

  console.log("Seed complete. Admin login: admin@iway.in / Password@123");
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
