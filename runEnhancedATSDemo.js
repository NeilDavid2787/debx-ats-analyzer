// Enhanced ATS Scoring Demo Runner
// This script demonstrates the enhanced ATS scoring system

// Mock data for demonstration (in a real extension, this would come from the imported modules)
const mockATSKeywordsData = {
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
    "Software Engineer": {
      category: "Tech",
      role: "Software Engineer",
      atsKeywords: ["Software development", "Programming", "Coding", "Algorithms", "Data structures", "Testing", "Debugging", "Version control", "Git", "Code review"],
      actionVerbs: ["Developed", "Implemented", "Designed", "Tested", "Debugged", "Optimized"],
      careerProgression: "Software Engineer → Senior Engineer → Tech Lead → Engineering Manager",
      jobFitMetrics: "Hard: Programming, Testing, Version Control; Soft: Problem-solving, Collaboration",
      bulletTemplate: "Developed {feature} improving {metric} by {percentage}%",
      framework: "SFIA-8 Software Engineering"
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
    }
  }
};

// Enhanced ATS Scoring Class
class EnhancedATSScoring {
  static KEYWORD_WEIGHT = 0.35;
  static ACTION_VERB_WEIGHT = 0.25;
  static STRUCTURE_WEIGHT = 0.20;
  static CONTENT_WEIGHT = 0.20;

  static analyzeResume(resumeText, industry, role, experienceLevel) {
    const roleData = mockATSKeywordsData[industry]?.[role] || null;
    const content = this.extractResumeContent(resumeText);
    
    const keywordScore = this.calculateKeywordScore(resumeText, roleData);
    const actionVerbScore = this.calculateActionVerbScore(resumeText, roleData);
    const structureScore = this.calculateStructureScore(content);
    const contentScore = this.calculateContentScore(content);
    
    const overallScore = Math.round(
      keywordScore * this.KEYWORD_WEIGHT +
      actionVerbScore * this.ACTION_VERB_WEIGHT +
      structureScore * this.STRUCTURE_WEIGHT +
      contentScore * this.CONTENT_WEIGHT
    );
    
    const detailedFeedback = this.generateDetailedFeedback(
      resumeText, content, roleData, keywordScore, actionVerbScore, structureScore, contentScore
    );
    
    return {
      overallScore,
      keywordScore,
      actionVerbScore,
      structureScore,
      contentScore,
      detailedFeedback,
      roleData,
      industry,
      role,
      experienceLevel
    };
  }

  static extractResumeContent(resumeText) {
    const text = resumeText.toLowerCase();
    const wordCount = resumeText.split(/\s+/).length;
    
    return {
      text,
      wordCount,
      hasContactInfo: this.hasContactInfo(resumeText),
      hasExperience: this.hasExperience(text),
      hasEducation: this.hasEducation(text),
      hasSkills: this.hasSkills(text),
      hasSummary: this.hasSummary(text),
      hasQuantifiableResults: this.hasQuantifiableResults(text)
    };
  }

  static calculateKeywordScore(resumeText, roleData) {
    if (!roleData) return 0;
    
    const text = resumeText.toLowerCase();
    const keywords = roleData.atsKeywords.map(k => k.toLowerCase());
    
    let matchedKeywords = 0;
    keywords.forEach(keyword => {
      if (text.includes(keyword)) {
        matchedKeywords++;
      }
    });
    
    const keywordMatchPercentage = (matchedKeywords / keywords.length) * 100;
    
    if (keywordMatchPercentage >= 70) {
      return Math.min(100, keywordMatchPercentage + 10);
    }
    
    return Math.round(keywordMatchPercentage);
  }

  static calculateActionVerbScore(resumeText, roleData) {
    if (!roleData) return 0;
    
    const text = resumeText.toLowerCase();
    const actionVerbs = roleData.actionVerbs.map(v => v.toLowerCase());
    
    let matchedVerbs = 0;
    actionVerbs.forEach(verb => {
      if (text.includes(verb)) {
        matchedVerbs++;
      }
    });
    
    const verbMatchPercentage = (matchedVerbs / actionVerbs.length) * 100;
    
    if (verbMatchPercentage >= 60) {
      return Math.min(100, verbMatchPercentage + 15);
    }
    
    return Math.round(verbMatchPercentage);
  }

  static calculateStructureScore(content) {
    let score = 0;
    
    if (content.hasContactInfo) score += 20;
    if (content.hasExperience) score += 20;
    if (content.hasEducation) score += 20;
    if (content.hasSkills) score += 20;
    if (content.hasSummary) score += 10;
    
    if (content.wordCount >= 200 && content.wordCount <= 800) {
      score += 10;
    } else if (content.wordCount > 800) {
      score += 5;
    }
    
    return score;
  }

  static calculateContentScore(content) {
    let score = 0;
    
    if (content.hasQuantifiableResults) score += 40;
    if (content.hasExperience && content.hasEducation) score += 30;
    if (content.hasSkills) score += 10;
    if (content.hasSummary) score += 10;
    
    if (content.wordCount >= 300 && content.wordCount <= 600) {
      score += 10;
    } else if (content.wordCount >= 200 && content.wordCount <= 800) {
      score += 5;
    }
    
    return score;
  }

  static generateDetailedFeedback(resumeText, content, roleData, keywordScore, actionVerbScore, structureScore, contentScore) {
    const text = resumeText.toLowerCase();
    const feedback = {
      keywordMatches: [],
      missingKeywords: [],
      actionVerbMatches: [],
      missingActionVerbs: [],
      structureIssues: [],
      contentIssues: [],
      recommendations: []
    };

    if (roleData) {
      const keywords = roleData.atsKeywords.map(k => k.toLowerCase());
      const actionVerbs = roleData.actionVerbs.map(v => v.toLowerCase());
      
      keywords.forEach(keyword => {
        if (text.includes(keyword)) {
          feedback.keywordMatches.push(keyword);
        } else {
          feedback.missingKeywords.push(keyword);
        }
      });
      
      actionVerbs.forEach(verb => {
        if (text.includes(verb)) {
          feedback.actionVerbMatches.push(verb);
        } else {
          feedback.missingActionVerbs.push(verb);
        }
      });
    }

    if (!content.hasContactInfo) feedback.structureIssues.push("Missing contact information");
    if (!content.hasExperience) feedback.structureIssues.push("Missing experience section");
    if (!content.hasEducation) feedback.structureIssues.push("Missing education section");
    if (!content.hasSkills) feedback.structureIssues.push("Missing skills section");
    if (!content.hasSummary) feedback.structureIssues.push("Missing professional summary");

    if (!content.hasQuantifiableResults) feedback.contentIssues.push("Lack of quantifiable achievements");
    if (content.wordCount < 200) feedback.contentIssues.push("Resume too short - may lack detail");
    else if (content.wordCount > 800) feedback.contentIssues.push("Resume too long - may lose ATS focus");

    if (keywordScore < 70) {
      feedback.recommendations.push(`Add more industry-specific keywords: ${feedback.missingKeywords.slice(0, 5).join(', ')}`);
    }
    if (actionVerbScore < 60) {
      feedback.recommendations.push(`Include more action verbs: ${feedback.missingActionVerbs.slice(0, 5).join(', ')}`);
    }
    if (structureScore < 80) {
      feedback.recommendations.push("Ensure all standard resume sections are present");
    }
    if (contentScore < 70) {
      feedback.recommendations.push("Add quantifiable achievements and results");
    }

    return feedback;
  }

  static hasContactInfo(text) {
    const emailRegex = /[\w\.-]+@[\w\.-]+\.\w+/;
    const phoneRegex = /\d{3}[-.]?\d{3}[-.]?\d{4}/;
    return emailRegex.test(text) || phoneRegex.test(text);
  }

  static hasExperience(text) {
    const experienceKeywords = ['experience', 'work', 'employment', 'career', 'professional', 'job'];
    return experienceKeywords.some(keyword => text.includes(keyword));
  }

  static hasEducation(text) {
    const educationKeywords = ['education', 'degree', 'university', 'college', 'school', 'bachelor', 'master', 'phd'];
    return educationKeywords.some(keyword => text.includes(keyword));
  }

  static hasSkills(text) {
    const skillsKeywords = ['skills', 'technologies', 'tools', 'languages', 'competencies', 'expertise'];
    return skillsKeywords.some(keyword => text.includes(keyword));
  }

  static hasSummary(text) {
    const summaryKeywords = ['summary', 'profile', 'objective', 'overview'];
    return summaryKeywords.some(keyword => text.includes(keyword));
  }

  static hasQuantifiableResults(text) {
    const quantifiablePatterns = [
      /\d+%/g,
      /\$\d+/g,
      /\d+\s*(?:users?|customers?|clients?)/gi,
      /\d+\s*(?:days?|weeks?|months?|years?)/gi,
      /\d+\s*(?:increase|decrease|improvement|reduction)/gi
    ];
    
    return quantifiablePatterns.some(pattern => pattern.test(text));
  }
}

// Sample resumes for testing
const aiMLResume = `
JOHN DOE
AI/ML Engineer
john.doe@email.com | (555) 123-4567 | San Francisco, CA

PROFESSIONAL SUMMARY
Experienced AI/ML Engineer with expertise in machine learning, deep learning, and natural language processing. Skilled in Python, TensorFlow, and PyTorch for developing predictive models and deploying scalable ML solutions.

EXPERIENCE
Senior AI/ML Engineer | TechCorp Inc. | 2021-2023
• Engineered machine learning models using TensorFlow to improve prediction accuracy by 25%
• Optimized deep learning algorithms reducing training time by 40%
• Deployed neural networks in production achieving 99.9% uptime
• Automated ML pipeline deployment reducing manual effort by 60%

Machine Learning Engineer | DataTech Solutions | 2019-2021
• Built predictive models using Python and scikit-learn for customer behavior analysis
• Implemented big data processing solutions handling 1TB+ datasets
• Developed algorithms for data mining and pattern recognition
• Scaled cloud computing infrastructure supporting 10M+ API calls daily

EDUCATION
Master of Science in Computer Science | Stanford University | 2019
Bachelor of Science in Mathematics | UC Berkeley | 2017

SKILLS
• Machine Learning: TensorFlow, PyTorch, scikit-learn, Keras
• Programming: Python, R, Java, SQL
• Big Data: Apache Spark, Hadoop, Kafka
• Cloud Computing: AWS, Google Cloud, Azure
• Tools: Jupyter, Git, Docker, Kubernetes
• Algorithms: Neural Networks, NLP, Computer Vision, Reinforcement Learning
`;

const financialAnalystResume = `
JANE SMITH
Financial Analyst
jane.smith@email.com | (555) 987-6543 | New York, NY

PROFESSIONAL SUMMARY
Detail-oriented Financial Analyst with expertise in financial modeling, forecasting, and budgeting. Proficient in Excel and financial analysis tools for creating comprehensive reports and KPI tracking.

EXPERIENCE
Financial Analyst | FinanceCorp | 2020-2023
• Analyzed financial data and created forecast models reducing budget variance by 15%
• Modeled quarterly budgets and tracked performance against targets
• Reported monthly financial results to senior management
• Tracked KPIs and provided variance analysis for cost control initiatives

EDUCATION
Bachelor of Science in Finance | NYU | 2018

SKILLS
• Financial Modeling, Forecasting, Budgeting
• Excel, Financial Analysis, Variance Analysis
• Reporting, KPI Tracking, Cost Control
`;

const poorResume = `
JOHN APPLICANT
john@email.com

I have worked in tech for a few years. I know some programming and have done some projects. I am looking for a job in software development.

WORK HISTORY
I worked at a company doing programming stuff. I used some tools and technologies. I helped build some things and fixed some bugs.

EDUCATION
I went to college and got a degree in computer science.

I am a hard worker and team player.
`;

// Demo function
function runEnhancedATSDemo() {
  console.log('🚀 Enhanced ATS Scoring Demo\n');
  
  // Test AI/ML Engineer resume
  console.log('📊 Analyzing AI/ML Engineer Resume...');
  const aiMLAnalysis = EnhancedATSScoring.analyzeResume(
    aiMLResume, 'Tech', 'AI/ML Engineer', 'mid'
  );
  displayAnalysisResults('AI/ML Engineer', aiMLAnalysis);
  
  console.log('\n' + '='.repeat(80) + '\n');
  
  // Test Financial Analyst resume
  console.log('📊 Analyzing Financial Analyst Resume...');
  const financialAnalysis = EnhancedATSScoring.analyzeResume(
    financialAnalystResume, 'Finance', 'Financial Analyst', 'mid'
  );
  displayAnalysisResults('Financial Analyst', financialAnalysis);
  
  console.log('\n' + '='.repeat(80) + '\n');
  
  // Test poor resume
  console.log('📊 Analyzing Poor Resume...');
  const poorAnalysis = EnhancedATSScoring.analyzeResume(
    poorResume, 'Tech', 'Software Engineer', 'entry'
  );
  displayAnalysisResults('Software Engineer (Poor)', poorAnalysis);
}

function displayAnalysisResults(role, analysis) {
  console.log(`\n🎯 ${role} - Overall Score: ${analysis.overallScore}/100`);
  console.log(`\n📈 Score Breakdown:`);
  console.log(`   Keywords: ${analysis.keywordScore}/100`);
  console.log(`   Action Verbs: ${analysis.actionVerbScore}/100`);
  console.log(`   Structure: ${analysis.structureScore}/100`);
  console.log(`   Content: ${analysis.contentScore}/100`);
  
  console.log(`\n✅ Keywords Found (${analysis.detailedFeedback.keywordMatches.length}):`);
  analysis.detailedFeedback.keywordMatches.slice(0, 5).forEach(keyword => {
    console.log(`   • ${keyword}`);
  });
  
  if (analysis.detailedFeedback.missingKeywords.length > 0) {
    console.log(`\n❌ Missing Keywords (${analysis.detailedFeedback.missingKeywords.length}):`);
    analysis.detailedFeedback.missingKeywords.slice(0, 5).forEach(keyword => {
      console.log(`   • ${keyword}`);
    });
  }
  
  if (analysis.detailedFeedback.recommendations.length > 0) {
    console.log(`\n💡 Top Recommendations:`);
    analysis.detailedFeedback.recommendations.slice(0, 3).forEach(rec => {
      console.log(`   • ${rec}`);
    });
  }
}

// Run the demo
runEnhancedATSDemo();
