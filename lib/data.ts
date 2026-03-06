export interface Skill {
  id: string;
  name: string;
  category: string;
  categoryColor: string;
  price: number;
  rating: number;
  installs: string;
  verified: boolean;
  description: string;
}

export const skills: Skill[] = [
  {
    id: "code-reviewer",
    name: "Code Reviewer",
    category: "Analysis",
    categoryColor: "var(--color-badge-analysis)",
    price: 12,
    rating: 4.8,
    installs: "4.2k",
    verified: true,
    description: "Automated code review with contextual suggestions",
  },
  {
    id: "security-scanner",
    name: "Security Scanner",
    category: "Protection",
    categoryColor: "var(--color-badge-protection)",
    price: 19,
    rating: 4.9,
    installs: "1.8k",
    verified: true,
    description: "Vulnerability detection and security analysis",
  },
  {
    id: "test-architect",
    name: "Test Architect",
    category: "Quality",
    categoryColor: "var(--color-badge-quality)",
    price: 15,
    rating: 4.8,
    installs: "1.5k",
    verified: true,
    description: "Generate comprehensive test suites automatically",
  },
  {
    id: "codebase-architect",
    name: "Codebase Architect",
    category: "Generation",
    categoryColor: "var(--color-badge-generation)",
    price: 29,
    rating: 4.7,
    installs: "890",
    verified: true,
    description: "Scaffold and design full project architectures",
  },
  {
    id: "deploy-manager",
    name: "Deploy Manager",
    category: "DevOps",
    categoryColor: "var(--color-badge-devops)",
    price: 18,
    rating: 4.8,
    installs: "3.2k",
    verified: true,
    description: "Streamline deployment pipelines and CI/CD workflows",
  },
  {
    id: "bug-hunter",
    name: "Bug Hunter",
    category: "Debug",
    categoryColor: "var(--color-badge-debug)",
    price: 6,
    rating: 4.8,
    installs: "6.4k",
    verified: true,
    description: "Intelligent bug detection and root cause analysis",
  },
];

export interface ProductCategory {
  name: string;
  icon: string;
  description: string;
  count: number;
}

export const productCategories: ProductCategory[] = [
  {
    name: "MCP Tools",
    icon: "\u{1F527}",
    description: "Model Context Protocol tools that extend agent capabilities",
    count: 120,
  },
  {
    name: "System Prompts",
    icon: "\u{1F4DD}",
    description: "Expertly crafted prompts for specialized agent behaviors",
    count: 85,
  },
  {
    name: "Agent Workflows",
    icon: "\u26A1",
    description: "Multi-step automation workflows for complex tasks",
    count: 64,
  },
  {
    name: "Code Snippets",
    icon: "\u{1F4BB}",
    description: "Reusable code patterns optimized for AI agents",
    count: 200,
  },
];

export interface Stat {
  label: string;
  value: number;
  suffix: string;
}

export const stats: Stat[] = [
  { label: "Skills Available", value: 469, suffix: "+" },
  { label: "Active Creators", value: 1200, suffix: "+" },
  { label: "Total Installs", value: 28000, suffix: "+" },
  { label: "Avg. Rating", value: 4.8, suffix: "\u2605" },
];

export const problems = [
  {
    title: "No Discovery",
    description:
      "Quality AI skills are scattered across GitHub repos, blog posts, and Discord servers. Finding the right tool takes hours.",
    icon: "\u{1F50D}",
  },
  {
    title: "No Vetting",
    description:
      "No standardized way to verify skill quality, security, or compatibility. You are installing code you cannot trust.",
    icon: "\u{1F6E1}\uFE0F",
  },
  {
    title: "No Payment",
    description:
      "Creators have no sustainable way to monetize their work. Great tools go unmaintained because there is no revenue model.",
    icon: "\u{1F4B3}",
  },
];

export const howItWorksSteps = [
  {
    step: 1,
    title: "Browse",
    description:
      "Explore curated skills by category, rating, and use case. Every listing is verified and reviewed.",
  },
  {
    step: 2,
    title: "Install",
    description:
      "One-click installation with automatic security scanning. See exactly what permissions each skill requires.",
  },
  {
    step: 3,
    title: "Create",
    description:
      "Build and publish your own skills. Set your price, track analytics, and earn from every install.",
  },
];

export const terminalLines = [
  { type: "prompt", text: "\u276F ap publish --price 12.00" },
  { type: "comment", text: "  Packaging skill..." },
  { type: "comment", text: "  Running security scan..." },
  { type: "success", text: "  \u2713 Security scan passed" },
  { type: "comment", text: "  Uploading to marketplace..." },
  { type: "success", text: "  \u2713 Published: code-reviewer@1.2.0" },
  { type: "highlight", text: "  \u{1F4B0} Listed at $12.00/install" },
];
