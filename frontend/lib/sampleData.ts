// Fallback/demo content — used only when the live API request fails
// (e.g. backend not yet running). Keeps the UI fully previewable out of the box.

export const sampleCourses = [
  {
    id: 1,
    slug: "generative-ai-fundamentals",
    title: "Generative AI Fundamentals",
    description: "Master LLMs, prompt engineering, and build real AI-powered applications.",
    thumbnail: "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=600&q=80",
    duration: "6 Weeks",
    price: 4999,
    category: { name: "Artificial Intelligence" },
    instructor: { name: "Riya Sharma", designation: "Senior AI & Data Science Trainer", bio: "8+ years training engineers in AI, ML and cloud-native systems.", avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&q=80" },
    learningOutcomes: ["Understand LLM architecture", "Build AI-powered apps", "Master prompt engineering"],
    modules: [
      { id: 1, title: "Module 1: Introduction to Generative AI", items: [
        { id: 1, title: "What is Generative AI?", type: "VIDEO" },
        { id: 2, title: "LLM Architecture Overview", type: "VIDEO" },
        { id: 3, title: "Quiz: Foundations", type: "QUIZ" },
      ]},
      { id: 2, title: "Module 2: Prompt Engineering", items: [
        { id: 4, title: "Prompt Design Patterns", type: "VIDEO" },
        { id: 5, title: "Assignment: Build a Prompt Library", type: "ASSIGNMENT" },
      ]},
    ],
  },
  {
    id: 2,
    slug: "full-stack-web-development",
    title: "Full Stack Web Development",
    description: "Build production-grade apps with React, Node.js, and MySQL from scratch.",
    thumbnail: "https://images.unsplash.com/photo-1547658719-da2b51169166?w=600&q=80",
    duration: "10 Weeks",
    price: 6999,
    category: { name: "Web Development" },
    instructor: { name: "Karan Mehta", designation: "Lead Web Development Trainer", bio: "Full-stack engineer turned educator, ex-product engineering lead.", avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=200&q=80" },
    learningOutcomes: ["Build REST APIs with Node.js", "Ship full-stack apps with React", "Work with relational databases"],
    modules: [
      { id: 3, title: "Module 1: Frontend with React", items: [
        { id: 6, title: "Components & Hooks", type: "VIDEO" },
        { id: 7, title: "Assignment: Build a Dashboard UI", type: "ASSIGNMENT" },
      ]},
      { id: 4, title: "Module 2: Backend with Node.js & MySQL", items: [
        { id: 8, title: "REST API Design", type: "VIDEO" },
        { id: 9, title: "Quiz: Database Fundamentals", type: "QUIZ" },
      ]},
    ],
  },
  {
    id: 3,
    slug: "cloud-computing-with-aws",
    title: "Cloud Computing with AWS",
    description: "Deploy, scale, and secure applications on AWS with hands-on labs.",
    thumbnail: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?w=600&q=80",
    duration: "8 Weeks",
    price: 5999,
    category: { name: "Cloud Computing" },
    instructor: { name: "Priya Nair", designation: "Cloud & DevOps Trainer", bio: "AWS-certified architect with a passion for teaching infrastructure.", avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&q=80" },
    learningOutcomes: ["Deploy apps on EC2 & ECS", "Design secure VPC architecture", "Automate with CI/CD pipelines"],
    modules: [
      { id: 5, title: "Module 1: AWS Core Services", items: [
        { id: 10, title: "EC2, S3 & IAM Basics", type: "VIDEO" },
        { id: 11, title: "Lab: Launch Your First Instance", type: "ASSIGNMENT" },
      ]},
    ],
  },
  {
    id: 4,
    slug: "data-science-with-python",
    title: "Data Science with Python",
    description: "From statistics to machine learning — analyze and visualize real datasets.",
    thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=600&q=80",
    duration: "8 Weeks",
    price: 5499,
    category: { name: "Data Science" },
    instructor: { name: "Arjun Rao", designation: "Data Science Trainer", bio: "Former data scientist at a fintech unicorn, now mentoring future talent.", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=200&q=80" },
    learningOutcomes: ["Statistical analysis with Python", "Build ML models with scikit-learn", "Visualize data with Pandas & Matplotlib"],
    modules: [
      { id: 6, title: "Module 1: Python for Data Science", items: [
        { id: 12, title: "NumPy & Pandas Essentials", type: "VIDEO" },
        { id: 13, title: "Quiz: Data Wrangling", type: "QUIZ" },
      ]},
    ],
  },
];

export const sampleInternships = [
  { id: 1, slug: "ai-internship", title: "AI Internship", category: "AI", duration: "4 Weeks", price: 1999, description: "Build real AI applications under expert mentorship.", thumbnail: "https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=600&q=80" },
  { id: 2, slug: "web-development-internship", title: "Web Development Internship", category: "Web Development", duration: "4 Weeks", price: 1999, description: "Ship a full production web app from idea to deployment.", thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?w=600&q=80" },
  { id: 3, slug: "cloud-computing-internship", title: "Cloud Computing Internship", category: "Cloud Computing", duration: "4 Weeks", price: 1999, description: "Get hands-on with AWS, CI/CD, and infrastructure as code.", thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=600&q=80" },
  { id: 4, slug: "data-science-internship", title: "Data Science Internship", category: "Data Science", duration: "4 Weeks", price: 1999, description: "Work on real datasets and ship an end-to-end ML pipeline.", thumbnail: "https://images.unsplash.com/photo-1543286386-713bdd548da4?w=600&q=80" },
];

export const sampleTeam = [
  { id: 1, name: "Riya Sharma", designation: "Senior AI & Data Science Trainer", bio: "8+ years training engineers in AI, ML and cloud-native systems.", avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=300&q=80" },
  { id: 2, name: "Karan Mehta", designation: "Lead Web Development Trainer", bio: "Full-stack engineer turned educator, ex-product engineering lead.", avatar: "https://images.unsplash.com/photo-1599566150163-29194dcaad36?w=300&q=80" },
  { id: 3, name: "Priya Nair", designation: "Cloud & DevOps Trainer", bio: "AWS-certified architect with a passion for teaching infrastructure.", avatar: "https://images.unsplash.com/photo-1580489944761-15a19d654956?w=300&q=80" },
  { id: 4, name: "Arjun Rao", designation: "Data Science Trainer", bio: "Former data scientist at a fintech unicorn, now mentoring future talent.", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=300&q=80" },
];

// Indian-named student testimonials across regions and programs.
export const sampleTestimonials = [
  { id: 1, studentName: "Aman Verma", courseName: "Generative AI Fundamentals", message: "IWAY LMS gave me real industry exposure — the live classes and mentorship were excellent.", rating: 5 },
  { id: 2, studentName: "Sneha Patel", courseName: "AI Internship Program", message: "The internship project work made my resume stand out. Got placed within a month!", rating: 5 },
  { id: 3, studentName: "Rohit Iyer", courseName: "Full Stack Web Development", message: "Best structured course I've taken online. Assignments were genuinely challenging.", rating: 5 },
  { id: 4, studentName: "Priyanka Reddy", courseName: "Cloud Computing with AWS", message: "Hands-on AWS labs made all the difference — I could apply everything at my job immediately.", rating: 5 },
  { id: 5, studentName: "Vikram Singh", courseName: "Web Development Internship", message: "Daily tasks kept me accountable, and my mentor's feedback was incredibly detailed.", rating: 5 },
  { id: 6, studentName: "Ananya Joshi", courseName: "Generative AI Fundamentals", message: "I went from zero AI knowledge to shipping my own chatbot in six weeks. Highly recommend.", rating: 5 },
  { id: 7, studentName: "Arjun Nair", courseName: "Full Stack Web Development", message: "The instructor explained backend concepts better than my entire college semester.", rating: 4 },
  { id: 8, studentName: "Kavya Krishnan", courseName: "AI Internship Program", message: "Loved the project-first approach. My certificate helped me crack two interviews.", rating: 5 },
  { id: 9, studentName: "Devansh Gupta", courseName: "Cloud Computing with AWS", message: "Clear explanations, real labs, and a mentor who actually answers your doubts on time.", rating: 5 },
];

export const sampleGallery = [
  { id: 1, title: "AI Workshop 2026", coverImage: "https://images.unsplash.com/photo-1531482615713-2afd69097998?w=600&q=80" },
  { id: 2, title: "Corporate Training — TechCorp", coverImage: "https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=600&q=80" },
  { id: 3, title: "Internship Demo Day", coverImage: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=600&q=80" },
  { id: 4, title: "Convocation & Certificates", coverImage: "https://images.unsplash.com/photo-1523580494863-6f3031224c94?w=600&q=80" },
];
