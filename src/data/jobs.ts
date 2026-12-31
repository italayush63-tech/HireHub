export type EmploymentType =
  | "Full-time"
  | "Part-time"
  | "Internship"
  | "Remote";

export type Job = {
  id: number;
  title: string;
  company: string;
  location: string;
  type: EmploymentType;
  salary: string;
  logo: string;
  color: string;
  category: string;
  description: string;
  skills: string[];
};

export type JobFields = Omit<Job, "id" | "logo" | "color">;

export const jobs: Job[] = [
  {
    id: 1,
    title: "Frontend Developer",
    company: "Google",
    location: "Bangalore, India",
    type: "Full-time",
    salary: "₹8–12 LPA",
    logo: "G",
    color: "bg-blue-100 text-blue-600",
    category: "Technology",
    description:
      "We are looking for a skilled Frontend Developer to build responsive and scalable web applications.",
    skills: ["React.js", "JavaScript", "HTML", "CSS", "TypeScript"],
  },
  {
    id: 2,
    title: "React.js Developer",
    company: "Microsoft",
    location: "Hyderabad, India",
    type: "Full-time",
    salary: "₹10–15 LPA",
    logo: "M",
    color: "bg-cyan-100 text-cyan-700",
    category: "Technology",
    description:
      "Join our engineering team to develop modern applications using React and related technologies.",
    skills: ["React.js", "Next.js", "JavaScript", "TypeScript"],
  },
  {
    id: 3,
    title: "UI/UX Designer",
    company: "Adobe",
    location: "Mumbai, India",
    type: "Remote",
    salary: "₹6–9 LPA",
    logo: "A",
    color: "bg-red-100 text-red-600",
    category: "Design",
    description:
      "Create intuitive user experiences and beautiful interfaces for digital products.",
    skills: ["Figma", "UI Design", "UX Research", "Prototyping"],
  },
  {
    id: 4,
    title: "Data Analyst",
    company: "Deloitte",
    location: "Pune, India",
    type: "Full-time",
    salary: "₹5–8 LPA",
    logo: "D",
    color: "bg-green-100 text-green-700",
    category: "Data",
    description:
      "Analyze business data and generate actionable insights using modern analytical tools.",
    skills: ["SQL", "Excel", "Power BI", "Python"],
  },
];