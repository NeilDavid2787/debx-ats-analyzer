export interface ATSRole {
  category: string;
  role: string;
  atsKeywords: string[];
  actionVerbs: string[];
  careerProgression: string;
  jobFitMetrics: string;
  bulletTemplate: string;
  framework: string;
}

export interface IndustryData {
  [role: string]: ATSRole;
}

export interface ATSKeywordsData {
  [industry: string]: IndustryData;
}

export const atsKeywordsData: ATSKeywordsData = {
  Tech: {
    "AI/ML Engineer": {
      category: "Tech",
      role: "AI/ML Engineer",
      atsKeywords: ["Machine learning", "Deep learning", "NLP", "TensorFlow", "PyTorch", "Python", "Big data", "Algorithms", "Predictive modeling", "Cloud computing", "Neural networks", "Data mining"],
      actionVerbs: ["Engineered", "Optimized", "Deployed", "Fine-tuned", "Automated", "Scaled"],
      careerProgression: "AI/ML Engineer → Sr. ML Engineer → Staff ML Engineer → ML Architect",
      jobFitMetrics: "Hard: Python, TensorFlow/PyTorch, NLP/CV, MLOps; Soft: Problem-solving, Collaboration, Mentorship",
      bulletTemplate: "Engineered {model} using {framework} to improve {metric} by {percentage}% in {time}",
      framework: "SFIA-8 Machine Learning"
    },
    "Generative AI Prompt Engineer": {
      category: "Tech",
      role: "Generative AI Prompt Engineer",
      atsKeywords: ["Prompt engineering", "LLM", "GPT-4", "API integration", "Embeddings", "RAG", "NLP", "Python"],
      actionVerbs: ["Designed", "Refined", "Tuned", "Evaluated", "Integrated", "Prototyped"],
      careerProgression: "Prompt Engineer → Sr. Prompt Engineer → AI Architect/Strategist",
      jobFitMetrics: "Hard: LLM, Python, API, RAG; Soft: Creativity, Analytical Thinking, Experimentation",
      bulletTemplate: "Designed prompt reducing hallucination by {percentage}% in {weeks}",
      framework: "SFIA-8 Data Science"
    },
    "Site Reliability Engineer (SRE)": {
      category: "Tech",
      role: "Site Reliability Engineer (SRE)",
      atsKeywords: ["SRE", "Kubernetes", "Prometheus", "Grafana", "CI/CD", "Docker", "Monitoring", "SLIs/SLOs", "Python", "Go"],
      actionVerbs: ["Automated", "Monitored", "Debugged", "Scaled", "Improved", "Remediated"],
      careerProgression: "SRE → Sr. SRE → Staff SRE → Eng Manager",
      jobFitMetrics: "Hard: Kubernetes, CI/CD, Monitoring; Soft: Resilience, Communication, Troubleshooting",
      bulletTemplate: "Automated {pipeline} reducing release time from {t1} to {t2}",
      framework: "SFIA-8 DevOps"
    },
    "Full Stack Developer (GenAI-enabled)": {
      category: "Tech",
      role: "Full Stack Developer (GenAI-enabled)",
      atsKeywords: ["Full stack development", "React", "Node.js", "REST API", "GraphQL", "Docker", "Kubernetes", "LLM integration", "JavaScript/TypeScript", "Cloud", "Microservices", "CI/CD"],
      actionVerbs: ["Developed", "Integrated", "Built", "Led", "Reduced", "Delivered"],
      careerProgression: "Full-stack Dev → Lead Dev → Engineering Lead → Head of Engineering",
      jobFitMetrics: "Hard: JS/TS, React, Node, Cloud, LLM APIs; Soft: Collaboration, Agile, Mentoring",
      bulletTemplate: "Built full-stack {feature} integrating GPT-4 API to {benefit} in {weeks}",
      framework: "SFIA-8 Software Dev"
    },
    "Cloud Security Architect": {
      category: "Tech",
      role: "Cloud Security Architect",
      atsKeywords: ["Cloud security", "IAM", "AWS", "Azure", "Zero Trust", "Kubernetes security", "Encryption", "Compliance", "DevSecOps", "Network Security", "Penetration testing"],
      actionVerbs: ["Architected", "Hardened", "Evaluated", "Automated", "Remediated", "Monitored"],
      careerProgression: "Cloud Sec Architect → Principal Sec Architect → CISO",
      jobFitMetrics: "Hard: AWS/Azure, IAM, Kubesec, DevSecOps; Soft: Risk Analysis, Communication, Governance",
      bulletTemplate: "Architected Zero-Trust network in {cloud} reducing breach surface by {percentage}%",
      framework: "NIST Cybersecurity"
    },
    "Blockchain Developer": {
      category: "Tech",
      role: "Blockchain Developer",
      atsKeywords: ["Blockchain", "Ethereum", "Solidity", "Smart contracts", "Web3", "NFTs", "DeFi", "DApps", "Rust"],
      actionVerbs: ["Developed", "Audited", "Deployed", "Programmed", "Launched", "Secured"],
      careerProgression: "Blockchain Dev → Sr. Dev → Blockchain Architect",
      jobFitMetrics: "Hard: Solidity, Ethereum, Smart Contracts; Soft: Integrity, Innovation",
      bulletTemplate: "Developed smart contract for {use-case} reducing gas fee by {percentage}%",
      framework: "SFIA-8 Blockchain Dev"
    },
    "Software Engineer": {
      category: "Tech",
      role: "Software Engineer",
      atsKeywords: ["Software development", "Programming", "Coding", "Algorithms", "Data structures", "Testing", "Debugging", "Version control", "Git", "Code review"],
      actionVerbs: ["Developed", "Implemented", "Designed", "Tested", "Debugged", "Optimized"],
      careerProgression: "Software Engineer → Senior Engineer → Tech Lead → Engineering Manager",
      jobFitMetrics: "Hard: Programming, Testing, Version Control; Soft: Problem-solving, Collaboration",
      bulletTemplate: "Developed {feature} improving {metric} by {percentage}%",
      framework: "SFIA-8 Software Engineering"
    },
    "Data Scientist": {
      category: "Tech",
      role: "Data Scientist",
      atsKeywords: ["Python", "R", "Machine learning", "Data visualization", "Pandas", "Scikit-learn", "SQL", "Predictive modeling"],
      actionVerbs: ["Analyzed", "Built", "Modeled", "Predicted", "Visualized", "Cleaned"],
      careerProgression: "Data Scientist → Sr. Data Scientist → Lead DS → Director of Data",
      jobFitMetrics: "Hard: Python, Modeling, SQL; Soft: Insight Generation, Storytelling",
      bulletTemplate: "Built model predicting {metric} with {percentage}% accuracy using {framework}",
      framework: "SFIA-8 Data Science"
    }
  },
  Finance: {
    "Financial Analyst": {
      category: "Finance",
      role: "Financial Analyst",
      atsKeywords: ["Financial modeling", "Forecasting", "Excel", "Budgeting", "Variance analysis", "Reporting", "KPI tracking"],
      actionVerbs: ["Analyzed", "Forecasted", "Modeled", "Reported", "Tracked", "Interpreted"],
      careerProgression: "Financial Analyst → Sr. Analyst → FP&A Manager → Finance Director",
      jobFitMetrics: "Hard: Excel, Budgeting, Forecasting; Soft: Analytical Thinking, Communication",
      bulletTemplate: "Created forecast models reducing budget variance by {percentage}%",
      framework: "CFA Institute FP&A Standards"
    },
    "Investment Analyst": {
      category: "Finance",
      role: "Investment Analyst",
      atsKeywords: ["Valuation", "DCF", "Equity research", "Portfolio analysis", "Bloomberg", "Market trends", "Risk analysis"],
      actionVerbs: ["Valued", "Researched", "Modeled", "Presented", "Evaluated", "Tracked"],
      careerProgression: "Investment Analyst → Sr. Analyst → Portfolio Manager",
      jobFitMetrics: "Hard: Valuation, Research Tools, Risk; Soft: Insight, Precision",
      bulletTemplate: "Performed DCF valuation for {sector}, leading to {recommendation} rating",
      framework: "CFA Investment Management"
    },
    "Finance Manager": {
      category: "Finance",
      role: "Finance Manager",
      atsKeywords: ["Budgeting", "Forecasting", "Financial planning", "P&L", "Cost control", "Cash flow", "Compliance", "Reporting"],
      actionVerbs: ["Planned", "Led", "Audited", "Managed", "Reduced", "Reported"],
      careerProgression: "Finance Mgr → Controller → Finance Director → CFO",
      jobFitMetrics: "Hard: P&L, Planning, Forecasting; Soft: Decision Making, Accuracy",
      bulletTemplate: "Managed $X budget and reduced cost overruns by {percentage}%",
      framework: "IFRS / GAAP"
    }
  },
  Healthcare: {
    "Nurse": {
      category: "Healthcare",
      role: "Nurse",
      atsKeywords: ["Patient care", "Clinical assessment", "Medication administration", "Patient education", "Vital signs", "Documentation", "Care planning"],
      actionVerbs: ["Assessed", "Administered", "Educated", "Monitored", "Documented", "Coordinated"],
      careerProgression: "Registered Nurse → Charge Nurse → Nurse Manager → Director of Nursing",
      jobFitMetrics: "Hard: Clinical Skills, Patient Care; Soft: Empathy, Communication",
      bulletTemplate: "Provided care for {patient-type} improving outcomes by {percentage}%",
      framework: "Nursing Standards"
    },
    "Doctor": {
      category: "Healthcare",
      role: "Doctor",
      atsKeywords: ["Medical diagnosis", "Treatment planning", "Patient care", "Clinical decision making", "Medical procedures", "Patient consultation"],
      actionVerbs: ["Diagnosed", "Treated", "Prescribed", "Consulted", "Performed", "Managed"],
      careerProgression: "Resident → Attending Physician → Medical Director → Chief Medical Officer",
      jobFitMetrics: "Hard: Medical Knowledge, Clinical Skills; Soft: Patient Communication, Decision Making",
      bulletTemplate: "Treated {condition} achieving {percentage}% recovery rate",
      framework: "Medical Standards"
    }
  },
  Management: {
    "Project Manager": {
      category: "Management",
      role: "Project Manager",
      atsKeywords: ["Project management", "Team leadership", "Stakeholder management", "Risk management", "Budget management", "Timeline management", "Agile", "Scrum"],
      actionVerbs: ["Led", "Managed", "Coordinated", "Delivered", "Oversaw", "Facilitated"],
      careerProgression: "Project Manager → Senior PM → Program Manager → Portfolio Director",
      jobFitMetrics: "Hard: Project Tools, Methodologies; Soft: Leadership, Communication",
      bulletTemplate: "Led {project} delivering {result} under budget by {percentage}%",
      framework: "PMI PMBOK"
    },
    "Operations Manager": {
      category: "Management",
      role: "Operations Manager",
      atsKeywords: ["Operations management", "Process improvement", "Team management", "Performance optimization", "Quality control", "Resource allocation"],
      actionVerbs: ["Optimized", "Streamlined", "Managed", "Improved", "Coordinated", "Supervised"],
      careerProgression: "Operations Manager → Senior Ops Manager → Director of Operations → COO",
      jobFitMetrics: "Hard: Process Management, Analytics; Soft: Leadership, Problem-solving",
      bulletTemplate: "Optimized {process} improving efficiency by {percentage}%",
      framework: "Operations Management"
    }
  },
  Education: {
    "Teacher": {
      category: "Education",
      role: "Teacher",
      atsKeywords: ["Curriculum development", "Lesson planning", "Student assessment", "Classroom management", "Educational technology", "Student engagement"],
      actionVerbs: ["Taught", "Developed", "Assessed", "Mentored", "Engaged", "Evaluated"],
      careerProgression: "Teacher → Senior Teacher → Department Head → Principal",
      jobFitMetrics: "Hard: Subject Knowledge, Teaching Methods; Soft: Patience, Communication",
      bulletTemplate: "Improved student performance by {percentage}% through {method}",
      framework: "Educational Standards"
    }
  }
};

export const getRolesByIndustry = (industry: string): string[] => {
  return Object.keys(atsKeywordsData[industry] || {});
};

export const getRoleData = (industry: string, role: string): ATSRole | null => {
  return atsKeywordsData[industry]?.[role] || null;
};

export const getAllIndustries = (): string[] => {
  return Object.keys(atsKeywordsData);
};

// Additional exports needed by app/page.tsx
export const INDUSTRIES = getAllIndustries();

export const EXPERIENCE_LEVELS = [
  { value: 'student', label: 'Student / Fresher' },
  { value: 'entry', label: 'Entry (0-2 yrs)' },
  { value: 'mid', label: 'Mid (2-4 yrs)' },
  { value: 'senior', label: 'Senior (5-12 yrs)' },
  { value: 'executive', label: 'Executive (12+ yrs)' }
];

// Legacy function names for compatibility
export const getRolesForIndustry = (industry: string): ATSData[] => {
  const roles = getRolesByIndustry(industry);
  return roles.map(role => {
    const roleData = getRoleData(industry, role);
    if (roleData) {
      return {
        Category: roleData.category,
        Role: roleData.role,
        'ATS Keywords': roleData.atsKeywords.join('; '),
        'Action Verbs': roleData.actionVerbs.join('; '),
        'Career Progression': roleData.careerProgression,
        'Job-Fit Metrics': roleData.jobFitMetrics,
        'Bullet Template': roleData.bulletTemplate,
        Framework: roleData.framework
      };
    }
    return {
      Category: industry,
      Role: role,
      'ATS Keywords': '',
      'Action Verbs': '',
      'Career Progression': '',
      'Job-Fit Metrics': '',
      'Bullet Template': '',
      Framework: ''
    };
  });
};

export const getATSKeywordsForRole = (industry: string, role: string): string[] => {
  const roleData = getRoleData(industry, role);
  return roleData ? roleData.atsKeywords : [];
};

export const getActionVerbsForRole = (industry: string, role: string): string[] => {
  const roleData = getRoleData(industry, role);
  return roleData ? roleData.actionVerbs : [];
};

// Type for compatibility with existing code
export interface ATSData {
  Category: string;
  Role: string;
  'ATS Keywords': string;
  'Action Verbs': string;
  'Career Progression': string;
  'Job-Fit Metrics': string;
  'Bullet Template': string;
  Framework: string;
}
