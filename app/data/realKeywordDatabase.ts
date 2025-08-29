// Real Keyword Database Integration
// This module integrates your actual parsed keyword database with the hybrid ATS system

export interface RealKeywordData {
  role: string;
  keywords: string[];
  actionVerbs: string[];
  technicalSkills: string[];
  certifications: string[];
  toolsPlatforms: string[];
  source: 'REAL_KEYWORD_DATABASE';
  confidence: number;
}

// Import the parsed data from your actual keyword database
export const REAL_KEYWORD_DATABASE: { [role: string]: RealKeywordData } = {
  "AI/ML Engineer": {
    role: "AI/ML Engineer",
    keywords: [
      "Machine Learning", "Deep Learning", "Neural Networks", "Artificial Intelligence", 
      "Supervised Learning", "Unsupervised Learning", "Reinforcement Learning", 
      "Natural Language Processing", "Computer Vision", "Predictive Modeling", 
      "TensorFlow", "PyTorch", "Scikit-learn", "Keras", "Gradient Boosting", 
      "Random Forest", "Support Vector Machine", "Logistic Regression", "CNN", 
      "RNN", "GAN", "BERT", "Transformer Models", "Feature Engineering", 
      "Model Training", "Model Evaluation", "Model Deployment", "MLOps", 
      "Data Preprocessing", "Cross-validation", "Hyperparameter Tuning", 
      "Optimization", "Real-time Inference", "AI Ethics", "Edge AI", 
      "Explainable AI", "Bias Mitigation", "Big Data Analytics", "AWS SageMaker", 
      "Google AI Platform", "Azure ML Studio", "OpenAI APIs", "Hugging Face", 
      "Stable Diffusion", "LLaMA", "XGBoost", "LightGBM", "AutoML", 
      "Neural Architecture Search", "Federated Learning", "Transfer Learning", 
      "Multi-modal AI", "Speech Recognition", "Object Detection", "Anomaly Detection", 
      "Recommender Systems", "Data Lakes", "Data Warehousing", "Spark MLlib", 
      "Hadoop", "SQL", "NoSQL", "Kafka", "Airflow", "Model Drift", 
      "Concept Drift", "Precision-Recall", "Bayesian Inference", 
      "Stochastic Gradient Descent", "PCA", "LDA", "Data Visualization", 
      "SHAP", "LIME", "Ethical AI", "Autoencoders", "Diffusion Models", 
      "Few-shot Learning", "Zero-shot Learning", "Semi-supervised Learning", 
      "Contrastive Learning", "Self-Supervised Learning", "Knowledge Graphs", 
      "Graph Neural Networks", "Time Series Forecasting", "Prophet", 
      "Multilingual NLP", "OCR", "Video Analytics", "Robotics AI", 
      "IoT + AI", "Quantum Machine Learning", "Bioinformatics AI", 
      "Healthcare ML", "Risk Scoring", "Fraud Detection", "Climate Modeling", 
      "Smart Cities AI", "Emotion Recognition", "Generative AI", 
      "Foundation Models", "Fine-Tuning", "LoRA", "PEFT", 
      "Retrieval-Augmented Generation (RAG)", "AI Agents", "Digital Twins", 
      "AI for Cybersecurity", "AI in Metaverse", "AI Governance", "Green AI", 
      "AI Regulation", "AI Safety", "AGI", "Neural Radiance Fields (NeRFs)", 
      "Diffusion Transformers", "Multi-agent Systems", "AI Edge Chips", 
      "AI-driven Automation"
    ],
    actionVerbs: [
      "Developed", "Engineered", "Deployed", "Optimized", "Automated", 
      "Designed", "Implemented", "Validated", "Scaled", "Innovated", 
      "Modeled", "Analyzed"
    ],
    technicalSkills: [
      "Python", "R", "SQL", "PyTorch", "TensorFlow", "Keras", "OpenCV", 
      "CUDA", "JAX", "Pandas", "Numpy", "Spark"
    ],
    certifications: [
      "AWS Certified ML Specialty", "Google Cloud ML Engineer", 
      "Azure AI Engineer Associate", "TensorFlow Developer Certificate", 
      "NVIDIA Deep Learning Institute"
    ],
    toolsPlatforms: [
      "SageMaker", "GCP AI Platform", "Azure ML", "MLflow", "Kubeflow", 
      "Hugging Face Hub", "Databricks"
    ],
    source: 'REAL_KEYWORD_DATABASE',
    confidence: 1.0
  },
  
  "Generative AI Prompt Engineer": {
    role: "Generative AI Prompt Engineer",
    keywords: [
      "Prompt Engineering", "LLM", "GPT", "ChatGPT", "OpenAI", "Claude", 
      "LLaMA", "Hugging Face Transformers", "Tokenization", "Instruction Tuning", 
      "Few-shot Prompting", "Zero-shot Prompting", "Chain-of-Thought", "RAG", 
      "Fine-tuning", "API Integration", "Embeddings", "Vector Databases", 
      "Pinecone", "Weaviate", "LangChain", "Semantic Search", 
      "Hallucination Reduction", "AI Safety", "Responsible AI", "LoRA", "PEFT", 
      "In-context Learning", "RLHF", "Guardrails AI", "AI Policy Compliance", 
      "Knowledge Distillation", "AI Orchestration", "Adaptive Prompting", 
      "Temperature Scaling", "Beam Search", "Prompt Injection", "Multi-agent AI", 
      "Persona Design", "AI-driven Workflows", "Function Calling", 
      "AI for Code Generation", "LangGraph", "AutoGPT", "BabyAGI", "HuggingGPT", 
      "Multi-modal LLMs", "Stable Diffusion Prompts", "MidJourney Prompts", 
      "AI for Storytelling", "Procedural Content Generation", "Simulation AI", 
      "AI Personalization", "AI Bias Mitigation", "Voice AI", "Prompt Libraries", 
      "AI Agents", "AI-driven Knowledge Management", "Multi-LLM Collaboration", 
      "Meta-prompts", "Autonomous Agents", "Ethical Prompting", "AI Alignment", 
      "Human-AI Collaboration", "AI Creativity", "AI in Metaverse", 
      "AI-driven Decision Support"
    ],
    actionVerbs: [
      "Engineered", "Orchestrated", "Designed", "Optimized", "Refined", 
      "Tuned", "Integrated", "Automated"
    ],
    technicalSkills: [
      "Python", "LangChain", "Semantic Kernel", "NLP APIs", "REST APIs", 
      "Vector DBs"
    ],
    certifications: [
      "OpenAI Prompt Engineering Certificate", 
      "DeepLearning.AI Generative AI Specialization"
    ],
    toolsPlatforms: [
      "ChatGPT API", "Anthropic Claude", "Hugging Face", "LangChain", 
      "Pinecone", "Weaviate", "Stable Diffusion"
    ],
    source: 'REAL_KEYWORD_DATABASE',
    confidence: 1.0
  },

  "Software Engineer": {
    role: "Software Engineer",
    keywords: [
      "Software Development", "Software Engineering", "Object-Oriented Programming", 
      "Design Patterns", "Data Structures", "Algorithms", "System Design", 
      "Architecture", "Microservices", "API Design", "Database Design", 
      "Testing", "Debugging", "Code Review", "Version Control", "Git", 
      "Agile", "Scrum", "Clean Code", "Unit Testing", "Integration Testing", 
      "System Testing", "Performance Testing", "Security Testing", 
      "Domain-driven Design", "Event Sourcing", "CQRS", "Functional Programming", 
      "Reactive Programming", "Cloud Computing", "DevOps", "CI/CD", 
      "Containerization", "Orchestration", "Monitoring", "Logging", 
      "AI-assisted Coding (Copilot)", "Generative Code Completion", 
      "Code Generation", "Automated Testing", "Test Automation", "BDD", "TDD"
    ],
    actionVerbs: [
      "Engineered", "Built", "Designed", "Deployed", "Refactored", 
      "Optimized", "Maintained", "Debugged", "Tested", "Documented"
    ],
    technicalSkills: [
      "Python", "Java", "C++", "TypeScript", "SQL", "REST", "Microservices", 
      "Docker", "Kubernetes", "AWS", "Azure", "GCP"
    ],
    certifications: [
      "Microsoft Certified Azure Developer", "AWS Certified Developer", 
      "Oracle Certified Professional", "Google Cloud Developer"
    ],
    toolsPlatforms: [
      "Visual Studio Code", "GitHub", "GitLab", "Jenkins", "Docker", 
      "Kubernetes", "Jira", "Confluence"
    ],
    source: 'REAL_KEYWORD_DATABASE',
    confidence: 1.0
  },

  "Data Scientist": {
    role: "Data Scientist",
    keywords: [
      "Data Science", "Data Analysis", "Data Mining", "Machine Learning", 
      "Statistical Analysis", "Predictive Modeling", "Data Visualization", 
      "Big Data", "Data Processing", "Data Cleaning", "Feature Engineering", 
      "Model Selection", "Cross-validation", "Hyperparameter Tuning", 
      "EDA", "Data Wrangling", "Feature Selection", "Dimensionality Reduction", 
      "Clustering", "Classification", "Regression", "Time Series Analysis", 
      "A/B Testing", "Hypothesis Testing", "Statistical Inference", 
      "Knowledge Graphs", "Graph Analytics", "Social Network Analysis", 
      "Text Mining", "NLP", "Computer Vision", "Deep Learning", 
      "Neural Networks", "Foundation Models in Data", "RAG for Data Science", 
      "AI-driven Analytics", "Automated ML", "MLOps", "Data Governance", 
      "Data Ethics", "Privacy-preserving ML", "Federated Learning"
    ],
    actionVerbs: [
      "Analyzed", "Modeled", "Predicted", "Discovered", "Optimized", 
      "Visualized", "Processed", "Cleaned", "Engineered", "Validated"
    ],
    technicalSkills: [
      "Python", "R", "SQL", "TensorFlow", "PyTorch", "Scikit-learn", 
      "Pandas", "NumPy", "Matplotlib", "Seaborn", "Jupyter"
    ],
    certifications: [
      "Google Data Analytics Certificate", "IBM Data Science Professional", 
      "Microsoft Data Scientist Associate", "AWS Machine Learning Specialty"
    ],
    toolsPlatforms: [
      "Databricks", "Jupyter Notebook", "Tableau", "Power BI", "Apache Spark", 
      "Hadoop", "AWS SageMaker", "Google Vertex AI"
    ],
    source: 'REAL_KEYWORD_DATABASE',
    confidence: 1.0
  },

  "DevOps Engineer": {
    role: "DevOps Engineer",
    keywords: [
      "DevOps", "CI/CD", "Continuous Integration", "Continuous Deployment", 
      "Infrastructure as Code", "Configuration Management", "Containerization", 
      "Orchestration", "Monitoring", "Logging", "Alerting", "Incident Response", 
      "Automation", "Scripting", "Cloud Computing", "Microservices", 
      "Blue-Green Deployment", "Canary Deployment", "Rollback Strategies", 
      "Infrastructure Testing", "Performance Testing", "Load Testing", 
      "Security Testing", "Compliance", "Governance", "Serverless", "FaaS", 
      "Cloud-native Security", "DevSecOps", "GitOps", "Infrastructure Testing", 
      "Chaos Engineering", "Disaster Recovery", "Backup Strategies", 
      "AI in DevOps (AIOps)", "Self-healing Pipelines", "Reliability Engineering", 
      "SRE Practices", "Observability", "Distributed Tracing", "Metrics", 
      "SLI/SLO/SLA", "Error Budgets"
    ],
    actionVerbs: [
      "Automated", "Deployed", "Configured", "Integrated", "Monitored", 
      "Optimized", "Scaled", "Secured", "Maintained", "Troubleshot"
    ],
    technicalSkills: [
      "Kubernetes", "Docker", "Terraform", "Jenkins", "Git", "Ansible", 
      "Python", "Bash", "AWS", "Azure", "GCP", "Linux"
    ],
    certifications: [
      "AWS DevOps Engineer", "Google Professional DevOps Engineer", 
      "Azure DevOps Engineer Expert", "CKA (Certified Kubernetes Administrator)"
    ],
    toolsPlatforms: [
      "Jenkins", "GitHub Actions", "GitLab CI", "ArgoCD", "Prometheus", 
      "Grafana", "ELK Stack", "Datadog", "New Relic"
    ],
    source: 'REAL_KEYWORD_DATABASE',
    confidence: 1.0
  }
};

// Get keywords for a specific role
export function getRealKeywordsForRole(roleName: string): RealKeywordData | null {
  // Try exact match first
  if (REAL_KEYWORD_DATABASE[roleName]) {
    return REAL_KEYWORD_DATABASE[roleName];
  }
  
  // Try partial matches
  const normalizedRole = roleName.toLowerCase().trim();
  for (const [key, value] of Object.entries(REAL_KEYWORD_DATABASE)) {
    if (key.toLowerCase().includes(normalizedRole) || 
        normalizedRole.includes(key.toLowerCase())) {
      return value;
    }
  }
  
  return null;
}

// Get all available roles
export function getAvailableRealRoles(): string[] {
  return Object.keys(REAL_KEYWORD_DATABASE);
}

// Check if a role exists in the real database
export function hasRealKeywords(roleName: string): boolean {
  return getRealKeywordsForRole(roleName) !== null;
}

// Get database statistics
export function getRealDatabaseStats() {
  const roles = Object.keys(REAL_KEYWORD_DATABASE);
  let totalKeywords = 0;
  let totalActionVerbs = 0;
  let totalTechnicalSkills = 0;
  
  roles.forEach(role => {
    const roleData = REAL_KEYWORD_DATABASE[role];
    totalKeywords += roleData.keywords.length;
    totalActionVerbs += roleData.actionVerbs.length;
    totalTechnicalSkills += roleData.technicalSkills.length;
  });
  
  return {
    totalRoles: roles.length,
    totalKeywords,
    totalActionVerbs,
    totalTechnicalSkills,
    averageKeywordsPerRole: Math.round(totalKeywords / roles.length),
    roles: roles
  };
}
