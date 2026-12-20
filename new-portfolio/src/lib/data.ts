export const siteConfig = {
  name: "Pavan Sai Reddy Pendry",
  title: "Pavan Sai Reddy Pendry | Software Engineer · Backend, Data, ML",
  description:
    "Software engineer building backend systems, data pipelines and ML models that hold up in production.",
  url: "https://pavansaipendry.dev",
  email: "pavansaipendry2002@gmail.com",
  github: "https://github.com/pavansaipendry",
  linkedin: "https://linkedin.com/in/pavansaireddypendry",
};

export const navLinks = [
  { label: "Experience", href: "#experience" },
  { label: "Work", href: "#work" },
  { label: "Lab", href: "#lab" },
  { label: "Research", href: "#research" },
  { label: "Contact", href: "#contact" },
];

export const education = [
  {
    school: "University of Kansas",
    degree: "M.S. Computer Science",
    date: "Aug 2024 - May 2026",
  },
  {
    school: "Amrita Vishwa Vidyapeetham",
    degree: "B.Tech Computer Science & Engineering",
    date: "Oct 2020 - May 2024",
  },
];

export const skills = [
  {
    title: "Languages",
    items: ["Python", "Java", "TypeScript", "SQL"],
  },
  {
    title: "Backend",
    items: ["Spring Boot", "FastAPI", "Next.js", "REST APIs", "Microservices", "Kafka", "Redis Streams", "WebSocket"],
  },
  {
    title: "Data",
    items: ["PostgreSQL", "Snowflake", "Redis", "ETL pipelines", "Schema design", "Sequential testing (SPRT, CUSUM)"],
  },
  {
    title: "Machine learning",
    items: ["PyTorch", "Pretraining", "SFT", "GRPO", "FSDP / DDP", "Triton / CUDA", "LightGBM", "FAISS"],
  },
  {
    title: "Search & LLM apps",
    items: ["RAG", "Hybrid search", "Reranking", "MCP", "Agents and tool calling", "LLM evals"],
  },
  {
    title: "Cloud & delivery",
    items: ["AWS", "Docker", "Kubernetes", "CI/CD", "Grafana", "Staged rollouts", "On-call"],
  },
];

export const experiences = [
  {
    title: "Software Engineer",
    org: "LinkedIn",
    date: "Jun 2026 - Oct 2026",
    description:
      "Wrote production Java (Spring Boot) and Python for code used to train and evaluate LLMs, where one subtle bug teaches a model the wrong behavior. Ran distributed PyTorch training with FSDP, HSDP and DDP, reviewed AI-generated code line by line and proved every change with tests, and analyzed large datasets in Snowflake with SQL on Kubernetes.",
    tags: ["Java", "Spring Boot", "Python", "PyTorch", "Snowflake", "Kubernetes"],
  },
  {
    title: "AI Engineer, Platform",
    org: "University of Kansas",
    date: "Jan 2025 - May 2026",
    liveUrl: "https://babyjay.bot",
    githubUrl: "https://github.com/pavansaipendry/BabyJay",
    description:
      "Owned BabyJay, a production AI assistant used across 7,300+ courses, end to end, from design to on-call. Designed the REST API and PostgreSQL schema with JWT auth and per-user data isolation, pulled 4 unreliable data sources into 9,500+ documents with retries and validation, cut latency 35x, gated every release with a 46-case regression suite in CI, and root-caused 27 production incidents.",
    tags: ["Python", "FastAPI", "PostgreSQL", "AWS", "RAG", "CI/CD"],
  },
  {
    title: "Software Engineer Intern",
    org: "Note (early-stage startup)",
    date: "May 2025 - Aug 2025",
    description:
      "Shipped a B2B developer tool solo in 3 months, owning the TypeScript dashboard, REST APIs, PostgreSQL, Redis and CLI. Built real-time sync over WebSocket and Redis pub/sub, secured with dual-token JWT auth.",
    tags: ["TypeScript", "Next.js", "PostgreSQL", "Redis", "WebSocket"],
  },
  {
    title: "Research Assistant, Machine Learning",
    org: "Amrita Vishwa Vidyapeetham",
    date: "Jun 2023 - May 2024",
    description:
      "Trained and deployed a 491K-parameter BiLSTM model used by 500+ people on a 6-person research team, and co-authored 2 peer-reviewed papers (Springer ICT4SD 2024, IEEE i-PACT 2023).",
    tags: ["Python", "TensorFlow", "NLP"],
  },
];

export type Project = {
  number: string;
  title: string;
  date: string;
  description: string;
  tags: string[];
  github?: string;
};

/* The top 6. Figures come from Pavan's resumes and the repos' READMEs (gpuops: scores after the Dec 18 leak fix). */
export const projects: Project[] = [
  {
    number: "01",
    title: "gpuops",
    date: "2026",
    description:
      "An MCP server that lets an AI agent launch, watch, diagnose and roll back ML training runs, with a cost approval before anything is spent. I fine-tuned a 3B model on 4 GPUs to name what broke in a failing run: it gets 83% right on test data, against 42% for the untuned model. When I found a label leak inflating the scores, I fixed it and re-scored every model.",
    tags: ["Python", "MCP", "PyTorch", "QLoRA", "Modal", "Ollama", "OpenTelemetry"],
    github: "https://github.com/pavansaipendry/gpuops",
  },
  {
    number: "02",
    title: "coalmine",
    date: "2026",
    description:
      "Tests a new LLM prompt or model on live traffic before users see it, then rolls it out in stages or rolls it back on its own. It caught a bad release 1,065 requests in, and kept every record exact with workers killed mid-run at 2,700 events a second.",
    tags: ["Python", "FastAPI", "PostgreSQL", "Redis Streams", "Docker", "Grafana"],
    github: "https://github.com/pavansaipendry/coalmine",
  },
  {
    number: "03",
    title: "Reasoning SLM",
    date: "2026",
    description:
      "A 118M-parameter language model I built end to end: an 841M-token data pipeline, pretraining on an A100, fine-tuning, then reinforcement learning I wrote from scratch that took held-out accuracy to 91%.",
    tags: ["PyTorch", "A100", "Pretraining", "SFT", "GRPO"],
    github: "https://github.com/pavansaipendry/reasoning-slm",
  },
  {
    number: "04",
    title: "Two-tower recommender",
    date: "2026",
    description:
      "A recommender that finds and ranks movies for each user, built the way production systems are: a two-tower retriever, FAISS search and a LambdaMART re-ranker. It beat the strongest tuned baseline by 26% on top-10 recall, and its search ran 28x faster than brute force at a million items.",
    tags: ["PyTorch", "FAISS", "LightGBM"],
  },
  {
    number: "05",
    title: "Banyan",
    date: "2026",
    description:
      "Upload PDFs, pages and notes, ask questions, and get answers that cite their sources, with each user's data kept private. Hybrid search lifted top-result accuracy from 90% to 100%, and testing 3 Claude models showed Haiku nearly matched Opus at one-sixth the cost.",
    tags: ["TypeScript", "Next.js", "PostgreSQL", "Supabase", "Claude"],
    github: "https://github.com/pavansaipendry/banyan",
  },
  {
    number: "06",
    title: "chem-extract",
    date: "2026",
    description:
      "Pulls exact quantities out of handwritten and scanned chemistry notes, quoting the source for each one, and flags anything unclear instead of guessing. On 200 test pages it flagged 406 of the 407 unclear fields and got every unflagged field right, for about $0.16 a page.",
    tags: ["Python", "Vision models", "RAG", "ChromaDB"],
    github: "https://github.com/pavansaipendry/chem-extract",
  },
];

/* Projects shown only as live demos in the lab, not in the top 6. */
export const labProjects: Project[] = [
  {
    number: "",
    title: "NSA-mini",
    date: "2026",
    description:
      "DeepSeek's Native Sparse Attention (ACL 2025 Best Paper) rebuilt with my own GPU kernels. At 64K tokens the key kernel runs 22x faster than full attention, with model quality unchanged.",
    tags: ["Python", "Triton", "CUDA", "PyTorch"],
    github: "https://github.com/pavansaipendry/nsa-mini",
  },
];

export const publications = [
  {
    title: "DishKit - Integrated Dish Preparation and Ingredient Delivery System",
    shortTitle: "DishKit",
    description: "Personalized diet planning through next-word prediction and nutrient analysis",
    abstract:
      "Long-term productivity and personal health depend on having a healthy diet. We propose an integrated dish preparation and ingredient delivery system using LSTM for predictive modeling, ML for nutrient calculation, and sentiment analysis to promote healthier eating.",
    venue: "Springer",
    year: "2024",
    authors: ["Pendry Pavan Sai Reddy", "Ratnala Sashank", "Atla Suraj Reddy", "Sharan Jaya Kumar", "Varsha P Suresh"],
    keywords: ["Recommendation System", "Feedback Analysis", "NLP", "Nutrients Calculation"],
    url: "https://link.springer.com/chapter/10.1007/978-981-97-8537-7_25",
    pdf: "/papers/DishKit.pdf",
    highlights: [
      { label: "Model", value: "Bidirectional LSTM (491K params)" },
      { label: "Approach", value: "Next-word prediction + nutrient analysis" },
      { label: "Impact", value: "50+ personalized meal plans weekly" },
    ],
  },
  {
    title: "SweepSpot - Mobile-Enabled Waste Management Platform",
    shortTitle: "SweepSpot",
    description: "Mobile-enabled waste management platform with geolocation tracking",
    abstract:
      "A waste management platform serving 500+ users across 10 municipalities with geolocation tracking, Haversine-based route optimization achieving 90% accuracy, and reporting dashboards for municipal authorities.",
    venue: "IEEE",
    year: "2024",
    authors: ["Pendry Pavan Sai Reddy", "et al."],
    keywords: ["Waste Management", "Geolocation", "Route Optimization", "React.js", "FastAPI"],
    url: "https://ieeexplore.ieee.org/abstract/document/10434372",
    pdf: "/papers/SweepSpot.pdf",
    highlights: [
      { label: "Users", value: "500+ across 10 municipalities" },
      { label: "Accuracy", value: "90% route optimization" },
      { label: "Data", value: "1,000+ geo-tagged reports" },
    ],
  },
  {
    title: "Conference Presentations",
    shortTitle: "Conferences",
    description: "Presented research on sustainable food delivery and waste management at international conferences",
    abstract: null,
    venue: null,
    year: "2023-2024",
    authors: null,
    keywords: null,
    url: null,
    pdf: null,
    highlights: null,
  },
];
