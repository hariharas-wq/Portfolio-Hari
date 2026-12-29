// ─────────────────────────────────────────────────────────────
//  All site content lives here. Edit this file to update the site.
//  The AI assistant (Chat) answers from this file too, so keep it true.
//  TODO: point the project GitHub links at the specific repos.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: "Harihara Sudhan Sivakkumar",
  short: "Harihara",
  first: "Harihara",
  last: "Sudhan",
  surname: "Sivakkumar",
  role: "Data Scientist",
  headline: "Data Scientist · ML & Predictive Analytics",
  location: "Melbourne, Australia",
  // Leave empty to hide the "open to roles" badge; set e.g. "Open to data science roles in Melbourne" to show it.
  availability: "",
  email: "hariwork2907@gmail.com",
  linkedin: "https://www.linkedin.com/in/harihara-sudhan-sivakkumar-a75b551b1/",
  github: "https://github.com/hariharas-wq",
  resume: "/Harihara-Sudhan-Sivakkumar-Resume.pdf", // file lives in /public; rename both together
  roles: ["Data Scientist", "ML Engineer", "LLM Builder", "Predictive Analyst"],
  tagline:
    "I build AI that learns from data: LLM assistants, failure-prediction models and deep-learning systems, shipped for Toyota, Denso and NTT Data in Japan. Now in Melbourne.",
};

export const stats = [
  { value: 2, suffix: "+", label: "years shipping enterprise AI in Japan" },
  { value: 3, suffix: "rd", label: "overall + track winner, AI in Forward Business Hackathon (UniMelb)" },
  { value: 8, prefix: "Top ", suffix: "%", label: "Amazon ML Challenge" },
  { value: 35, suffix: "%", label: "faster dev tasks with AI coding assistants (30–35%)" },
  { value: 85, suffix: "%", label: "accuracy, speech-emotion transformer (IEEE)" },
  { value: 85.75, decimals: 2, label: "WAM (GPA 3.625), Master of Data Science at Monash" },
];

export const languages = [
  { name: "English", level: "Full professional" },
  { name: "Japanese", level: "Professional working · JLPT N3" },
  { name: "Tamil", level: "Native" },
  { name: "Telugu", level: "Limited working" },
];

export type TimelineItem = {
  period: string;
  title: string;
  org: string;
  place: string;
  kind: "work" | "edu";
  points: string[];
  tags: string[];
};

export const timeline: TimelineItem[] = [
  {
    period: "Oct 2026 — Now",
    title: "Summer Research Intern",
    org: "Monash University · Faculty of Information Technology",
    place: "Clayton, AU",
    kind: "work",
    points: [
      "Researching distributed inference for large language models: making big models faster and cheaper to serve.",
      "Exploring speculative decoding, knowledge distillation, post-training methods and continual learning.",
    ],
    tags: ["Distributed Inference", "Speculative Decoding", "Distillation", "Continual Learning", "Post-training"],
  },
  {
    period: "Feb 2026 — Now",
    title: "Master of Data Science",
    org: "Monash University",
    place: "Melbourne, AU",
    kind: "edu",
    points: [
      "WAM 85.75 · GPA 3.625. Deepening statistical modelling, machine learning and large-scale data analysis.",
      "Academic Progress Committee Representative; Projects Team Member at the Monash Nexus for Emerging Technologies (MNET).",
    ],
    tags: ["WAM 85.75", "GPA 3.625", "Statistics", "ML"],
  },
  {
    period: "Jul 2024 — Jan 2026",
    title: "Data Scientist · DAD Co. (Toyota, Denso)",
    org: "Human Resocia Co., Ltd",
    place: "Nagoya, Aichi, JP",
    kind: "work",
    points: [
      "Built an AI failure-prediction system that classifies likely failure causes in Denso automotive electronic parts from sensor data, supporting preventive maintenance and QC.",
      "Developed an LLM chatbot (OpenAI, LLaMA, Ollama) with designed prompt workflows and intent handling to guide users and cut support queries.",
      "Engineered real-time 3D rack and shelf visualisation for a web simulator that designs automated-warehouse layouts, turning calculation documents into working algorithms.",
      "Authored design specs, calculation logic and test plans in Japanese and English within an 11-person agile team.",
    ],
    tags: ["LLMs", "Predictive ML", "3D Web", "Python", "JavaScript"],
  },
  {
    period: "Jan 2024 — Jun 2024",
    title: "AI Engineer · NTT Data & NTT TechnoCross",
    org: "Human Resocia Co., Ltd",
    place: "Tokyo & Yokohama, JP",
    kind: "work",
    points: [
      "Designed a framework to benchmark AI coding assistants (GitHub Copilot, Cody, Replit AI, Krugle) on code correctness, context understanding, latency and enterprise security compliance.",
      "Measured 30–35% faster task completion and better documentation quality; wrote the AI adoption guidelines that shaped secure enterprise use.",
      "Optimised Chain-of-Thought prompts to near-100% test coverage, with statistical analysis of output consistency.",
      "Delivered bilingual evaluation and QCD reports; stack included Python, Node.js, AWS SageMaker, TensorFlow and scikit-learn.",
    ],
    tags: ["LLM Evaluation", "Prompt Engineering", "SageMaker", "Statistics"],
  },
  {
    period: "Nov 2022 — Feb 2026",
    title: "Technical Content Writer",
    org: "Turing.com",
    place: "Remote · US",
    kind: "work",
    points: [
      "Wrote in-depth articles and tutorials on machine learning, generative AI, neural networks and MLOps for a global developer audience.",
      "Turned complex algorithms into clear, example-driven explanations, reviewed with editors and data experts for technical accuracy.",
    ],
    tags: ["Technical Writing", "GenAI", "MLOps"],
  },
  {
    period: "May 2022 — Jul 2022",
    title: "Machine Learning Engineer Intern",
    org: "Feynn Labs",
    place: "Remote · IN",
    kind: "work",
    points: [
      "Built Harvestify, an ML web app recommending crops from soil, weather and environmental data.",
      "Segmented healthcare consumers with K-Means and hierarchical clustering to target medical products.",
    ],
    tags: ["Supervised ML", "Clustering", "EDA"],
  },
  {
    period: "Jul 2021 — Nov 2022",
    title: "Data Science & Business Analytics Intern",
    org: "The Sparks Foundation",
    place: "Remote · IN",
    kind: "work",
    points: [
      "Built regression and classification models with pandas, NumPy and scikit-learn; segmented customers with K-Means.",
      "Translated analyses into reports and dashboards for non-technical stakeholders.",
    ],
    tags: ["Regression", "K-Means", "Dashboards"],
  },
  {
    period: "Jul 2019 — Apr 2023",
    title: "B.Tech, Computer Science & Engineering",
    org: "Vellore Institute of Technology",
    place: "Vellore, IN",
    kind: "edu",
    points: [
      "Graduated with a 9.09 / 10 CGPA; team leader, recognised as a high-potential engineer.",
      "Coursework: AI, Image Processing, Applied Linear Algebra, Statistics, Data Visualisation.",
    ],
    tags: ["CGPA 9.09", "Team Lead"],
  },
];

/** Leadership, community and volunteering: shown as compact cards. */
export const community = [
  { role: "Projects Team Member", org: "Monash Nexus for Emerging Technologies", period: "2026 — Now" },
  { role: "Academic Progress Committee Rep", org: "Monash University", period: "2026 — Now" },
  { role: "Volunteer", org: "Monash Graduate Association", period: "2026 — Now" },
  { role: "TeamWork Intern", org: "Monash University", period: "2026" },
  { role: "Winter Intern", org: "OurVoice", period: "2026" },
  { role: "Open Source Contributor", org: "GirlScript Winter of Contributing", period: "2021 — 2022" },
  { role: "Software Technical Lead · taught 200+ juniors", org: "Instrument Society of India, VIT", period: "2020 — 2021" },
  { role: "Core Committee Member", org: "VIT Animation Club", period: "2020 — 2022" },
];

export type Project = {
  title: string;
  period: string;
  blurb: string;
  metrics: { value: string; label: string }[];
  tags: string[];
  link?: { label: string; href: string };
};

export const projects: Project[] = [
  {
    title: "MedAssist — Medical LLM Chatbot",
    period: "2024",
    blurb:
      "A contextual medical assistant on LLaMA 3 and LangChain that answers health questions, runs symptom checks and grounds responses in integrated medical databases and APIs.",
    metrics: [
      { value: "LLaMA 3", label: "base model" },
      { value: "RAG", label: "grounded answers" },
    ],
    tags: ["LangChain", "PyTorch", "Flask", "AWS SageMaker", "EC2"],
    link: { label: "GitHub", href: "https://github.com/hariharas-wq" },
  },
  {
    title: "Automotive Failure Prediction",
    period: "2024 — 2026",
    blurb:
      "Industrial ML for Denso: preprocessing car-part sensor streams and classifying likely failure causes so engineers can act before parts fail.",
    metrics: [
      { value: "Denso", label: "client" },
      { value: "Preventive", label: "maintenance" },
    ],
    tags: ["Python", "scikit-learn", "Sensor Data", "Classification"],
  },
  {
    title: "Enterprise AI Copilot Benchmark",
    period: "2024",
    blurb:
      "A structured evaluation of Copilot, Cody, Replit AI and Krugle for NTT TechnoCross: correctness, codebase reasoning, latency and security compliance, turned into adoption guidelines.",
    metrics: [
      { value: "30–35%", label: "faster tasks" },
      { value: "4", label: "assistants tested" },
    ],
    tags: ["LLM Evaluation", "Statistics", "Prompt Engineering"],
  },
  {
    title: "Speech Emotion Recognition",
    period: "2022 — 2023",
    blurb:
      "A custom ensemble Transformer-BiLSTM network that reads emotion from raw voice using MFCC features. Published at an international IEEE conference.",
    metrics: [
      { value: "85%", label: "accuracy" },
      { value: "IEEE", label: "published" },
    ],
    tags: ["TensorFlow", "Keras", "MFCC", "Transformers", "scikit-learn"],
    link: { label: "Read paper", href: "https://ieeexplore.ieee.org/document/10307561" },
  },
  {
    title: "Driver Drowsiness Detection",
    period: "2021",
    blurb:
      "A real-time accident-prevention system that tracks eye and face state from a camera and fires alerts before a driver nods off.",
    metrics: [
      { value: "90%", label: "detection accuracy" },
      { value: "8,000", label: "images curated" },
    ],
    tags: ["OpenCV", "Keras", "TensorFlow", "Flask", "NumPy"],
    link: { label: "GitHub", href: "https://github.com/hariharas-wq" },
  },
  {
    title: "Harvestify — Crop Intelligence",
    period: "2022",
    blurb:
      "An ML web app for farmers that recommends the best crop for a field from soil nutrients, weather and environmental conditions, built at Feynn Labs.",
    metrics: [
      { value: "Agri-AI", label: "domain" },
      { value: "Web app", label: "for farmers" },
    ],
    tags: ["scikit-learn", "Feature Engineering", "Flask"],
  },
];

export const publication = {
  title: "An Ensemble Transformer Model for Speech Emotion Recognition",
  authors: "Priyanshu Mohanty, S. Harihara Sudhan, Aman Sinha, S. Vinila Jinny",
  venue: "IEEE Xplore",
  date: "Nov 2023",
  href: "https://ieeexplore.ieee.org/document/10307561",
};

export const skillGroups: { name: string; items: string[] }[] = [
  { name: "AI / ML", items: ["PyTorch", "TensorFlow", "Keras", "scikit-learn", "Transformers", "Transfer Learning", "OpenCV"] },
  { name: "LLMs", items: ["LangChain", "OpenAI", "LLaMA", "Ollama", "Prompt Engineering", "RAG", "LLM Evaluation"] },
  { name: "Data", items: ["pandas", "NumPy", "SQL (Oracle, PostgreSQL)", "R", "Statistics", "Data Visualisation"] },
  { name: "Engineering", items: ["Data Engineering", "Parallel Computing", "Python", "Java", "C / C++", "JavaScript"] },
  { name: "Cloud & Web", items: ["AWS SageMaker", "EC2", "GCP", "Flask", "React", "Node.js", "Three.js"] },
  { name: "Tools", items: ["Git", "VS Code", "PyCharm", "IntelliJ", "Wireshark", "Burp Suite"] },
];

export const achievements = [
  { title: "3rd Place Overall + Track Winner, AI in Forward Business Hackathon", org: "University of Melbourne", date: "2026" },
  { title: "JLPT N3, Japanese Language Proficiency Test", org: "Japan Foundation", date: "2024" },
  { title: "Top 8%, Amazon ML Challenge", org: "Amazon", date: "2023" },
  { title: "IEEE publication, Speech Emotion Recognition", org: "IEEE Xplore", date: "2023" },
  { title: "KVPY Fellowship (Kishore Vaigyanik Protsahan Yojana)", org: "Govt. of India", date: "2017" },
  { title: "University Rank 192 · Amazon Hiring Rank 1503", org: "GeeksforGeeks", date: "2022" },
  { title: "5-star in Python & Java", org: "HackerRank", date: "—" },
  { title: "Top Contributor of the Year", org: "GirlScript Winter of Contributing", date: "2021" },
  { title: "Artificial Intelligence Foundations", org: "NASSCOM", date: "2021" },
  { title: "Certifications: Machine Learning · Programming in R · Bootstrap 4", org: "Online", date: "—" },
  { title: "Virtual Internships", org: "JPMorgan Chase · Deloitte", date: "2021" },
];

/** Page sections. `layer` names the stop on the "forward pass" journey. */
export const sections = [
  { id: "home", label: "Home", layer: "Input", nav: false },
  { id: "about", label: "About", layer: "Embedding", nav: true },
  { id: "experience", label: "Experience", layer: "Encoder", nav: true },
  { id: "work", label: "Projects", layer: "Attention", nav: true },
  { id: "research", label: "Research", layer: "Decoder", nav: true },
  { id: "skills", label: "Skills", layer: "Weights", nav: true },
  { id: "recognition", label: "Recognition", layer: "Activation", nav: false },
  { id: "contact", label: "Contact", layer: "Output", nav: true },
];
