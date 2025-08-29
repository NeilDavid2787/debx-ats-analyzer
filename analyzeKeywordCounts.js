// ATS Keyword Analysis Script
// This script analyzes the keyword counts and provides comprehensive statistics

const atsKeywordsData = {
  Tech: {
    "AI/ML Engineer": {
      atsKeywords: ["Machine learning", "Deep learning", "NLP", "TensorFlow", "PyTorch", "Python", "Big data", "Algorithms", "Predictive modeling", "Cloud computing", "Neural networks", "Data mining"],
      actionVerbs: ["Engineered", "Optimized", "Deployed", "Fine-tuned", "Automated", "Scaled"]
    },
    "Generative AI Prompt Engineer": {
      atsKeywords: ["Prompt engineering", "LLM", "GPT-4", "API integration", "Embeddings", "RAG", "NLP", "Python"],
      actionVerbs: ["Designed", "Refined", "Tuned", "Evaluated", "Integrated", "Prototyped"]
    },
    "Site Reliability Engineer (SRE)": {
      atsKeywords: ["SRE", "Kubernetes", "Prometheus", "Grafana", "CI/CD", "Docker", "Monitoring", "SLIs/SLOs", "Python", "Go"],
      actionVerbs: ["Automated", "Monitored", "Debugged", "Scaled", "Improved", "Remediated"]
    },
    "Full Stack Developer (GenAI-enabled)": {
      atsKeywords: ["Full stack development", "React", "Node.js", "REST API", "GraphQL", "Docker", "Kubernetes", "LLM integration", "JavaScript/TypeScript", "Cloud", "Microservices", "CI/CD"],
      actionVerbs: ["Developed", "Integrated", "Built", "Led", "Reduced", "Delivered"]
    },
    "Cloud Security Architect": {
      atsKeywords: ["Cloud security", "IAM", "AWS", "Azure", "Zero Trust", "Kubernetes security", "Encryption", "Compliance", "DevSecOps", "Network Security", "Penetration testing"],
      actionVerbs: ["Architected", "Hardened", "Evaluated", "Automated", "Remediated", "Monitored"]
    },
    "Blockchain Developer": {
      atsKeywords: ["Blockchain", "Ethereum", "Solidity", "Smart contracts", "Web3", "NFTs", "DeFi", "DApps", "Rust"],
      actionVerbs: ["Developed", "Audited", "Deployed", "Programmed", "Launched", "Secured"]
    },
    "Software Engineer": {
      atsKeywords: ["Software development", "Programming", "Coding", "Algorithms", "Data structures", "Testing", "Debugging", "Version control", "Git", "Code review"],
      actionVerbs: ["Developed", "Implemented", "Designed", "Tested", "Debugged", "Optimized"]
    },
    "Data Scientist": {
      atsKeywords: ["Python", "R", "Machine learning", "Data visualization", "Pandas", "Scikit-learn", "SQL", "Predictive modeling"],
      actionVerbs: ["Analyzed", "Built", "Modeled", "Predicted", "Visualized", "Cleaned"]
    }
  },
  Finance: {
    "Financial Analyst": {
      atsKeywords: ["Financial modeling", "Forecasting", "Excel", "Budgeting", "Variance analysis", "Reporting", "KPI tracking"],
      actionVerbs: ["Analyzed", "Forecasted", "Modeled", "Reported", "Tracked", "Interpreted"]
    },
    "Investment Analyst": {
      atsKeywords: ["Valuation", "DCF", "Equity research", "Portfolio analysis", "Bloomberg", "Market trends", "Risk analysis"],
      actionVerbs: ["Valued", "Researched", "Modeled", "Presented", "Evaluated", "Tracked"]
    },
    "Finance Manager": {
      atsKeywords: ["Budgeting", "Forecasting", "Financial planning", "P&L", "Cost control", "Cash flow", "Compliance", "Reporting"],
      actionVerbs: ["Planned", "Led", "Audited", "Managed", "Reduced", "Reported"]
    }
  },
  Healthcare: {
    "Nurse": {
      atsKeywords: ["Patient care", "Clinical assessment", "Medication administration", "Patient education", "Vital signs", "Documentation", "Care planning"],
      actionVerbs: ["Assessed", "Administered", "Educated", "Monitored", "Documented", "Coordinated"]
    },
    "Doctor": {
      atsKeywords: ["Medical diagnosis", "Treatment planning", "Patient care", "Clinical decision making", "Medical procedures", "Patient consultation"],
      actionVerbs: ["Diagnosed", "Treated", "Prescribed", "Consulted", "Performed", "Managed"]
    }
  },
  Management: {
    "Project Manager": {
      atsKeywords: ["Project management", "Team leadership", "Stakeholder management", "Risk management", "Budget management", "Timeline management", "Agile", "Scrum"],
      actionVerbs: ["Led", "Managed", "Coordinated", "Delivered", "Oversaw", "Facilitated"]
    },
    "Operations Manager": {
      atsKeywords: ["Operations management", "Process improvement", "Team management", "Performance optimization", "Quality control", "Resource allocation"],
      actionVerbs: ["Optimized", "Streamlined", "Managed", "Improved", "Coordinated", "Supervised"]
    }
  },
  Education: {
    "Teacher": {
      atsKeywords: ["Curriculum development", "Lesson planning", "Student assessment", "Classroom management", "Educational technology", "Student engagement"],
      actionVerbs: ["Taught", "Developed", "Assessed", "Mentored", "Engaged", "Evaluated"]
    }
  }
};

function analyzeKeywordCounts() {
  console.log('🔍 ATS KEYWORD ANALYSIS REPORT\n');
  console.log('='.repeat(80));
  
  let totalRoles = 0;
  let totalKeywords = 0;
  let totalActionVerbs = 0;
  let industryStats = {};
  
  // Analyze each industry
  Object.keys(atsKeywordsData).forEach(industry => {
    const roles = atsKeywordsData[industry];
    const roleCount = Object.keys(roles).length;
    let industryKeywords = 0;
    let industryActionVerbs = 0;
    
    console.log(`\n🏭 ${industry.toUpperCase()} INDUSTRY`);
    console.log(`   Total Roles: ${roleCount}`);
    console.log(`   Roles: ${Object.keys(roles).join(', ')}`);
    
    // Analyze each role in the industry
    Object.keys(roles).forEach(role => {
      const roleData = roles[role];
      const keywordCount = roleData.atsKeywords.length;
      const actionVerbCount = roleData.actionVerbs.length;
      
      industryKeywords += keywordCount;
      industryActionVerbs += actionVerbCount;
      totalKeywords += keywordCount;
      totalActionVerbs += actionVerbCount;
      totalRoles++;
      
      console.log(`\n   📋 ${role}:`);
      console.log(`      ATS Keywords: ${keywordCount} - ${roleData.atsKeywords.join(', ')}`);
      console.log(`      Action Verbs: ${actionVerbCount} - ${roleData.actionVerbs.join(', ')}`);
    });
    
    industryStats[industry] = {
      roles: roleCount,
      keywords: industryKeywords,
      actionVerbs: industryActionVerbs,
      avgKeywordsPerRole: Math.round((industryKeywords / roleCount) * 10) / 10,
      avgActionVerbsPerRole: Math.round((industryActionVerbs / roleCount) * 10) / 10
    };
    
    console.log(`\n   📊 Industry Summary:`);
    console.log(`      Total Keywords: ${industryKeywords}`);
    console.log(`      Total Action Verbs: ${industryActionVerbs}`);
    console.log(`      Avg Keywords per Role: ${industryStats[industry].avgKeywordsPerRole}`);
    console.log(`      Avg Action Verbs per Role: ${industryStats[industry].avgActionVerbsPerRole}`);
  });
  
  // Overall statistics
  console.log('\n' + '='.repeat(80));
  console.log('📊 OVERALL STATISTICS');
  console.log('='.repeat(80));
  console.log(`Total Industries: ${Object.keys(atsKeywordsData).length}`);
  console.log(`Total Roles: ${totalRoles}`);
  console.log(`Total ATS Keywords: ${totalKeywords}`);
  console.log(`Total Action Verbs: ${totalActionVerbs}`);
  console.log(`Average Keywords per Role: ${Math.round((totalKeywords / totalRoles) * 10) / 10}`);
  console.log(`Average Action Verbs per Role: ${Math.round((totalActionVerbs / totalRoles) * 10) / 10}`);
  
  // Industry comparison
  console.log('\n🏆 INDUSTRY COMPARISON');
  console.log('='.repeat(80));
  Object.keys(industryStats).forEach(industry => {
    const stats = industryStats[industry];
    console.log(`${industry.padEnd(15)} | ${stats.roles.toString().padStart(2)} roles | ${stats.keywords.toString().padStart(3)} keywords | ${stats.actionVerbs.toString().padStart(2)} action verbs | Avg: ${stats.avgKeywordsPerRole.toString().padStart(4)} keywords, ${stats.avgActionVerbsPerRole.toString().padStart(4)} verbs`);
  });
  
  // Top roles by keyword count
  console.log('\n🥇 TOP ROLES BY KEYWORD COUNT');
  console.log('='.repeat(80));
  const allRoles = [];
  Object.keys(atsKeywordsData).forEach(industry => {
    Object.keys(atsKeywordsData[industry]).forEach(role => {
      const roleData = atsKeywordsData[industry][role];
      allRoles.push({
        industry,
        role,
        keywordCount: roleData.atsKeywords.length,
        actionVerbCount: roleData.actionVerbs.length,
        totalTerms: roleData.atsKeywords.length + roleData.actionVerbs.length
      });
    });
  });
  
  // Sort by total terms (keywords + action verbs)
  allRoles.sort((a, b) => b.totalTerms - a.totalTerms);
  
  allRoles.forEach((roleInfo, index) => {
    const rank = index < 3 ? ['🥇', '🥈', '🥉'][index] : `${(index + 1).toString().padStart(2)}`;
    console.log(`${rank} ${roleInfo.role.padEnd(35)} | ${roleInfo.industry.padEnd(10)} | ${roleInfo.keywordCount.toString().padStart(2)} keywords | ${roleInfo.actionVerbCount.toString().padStart(2)} action verbs | Total: ${roleInfo.totalTerms}`);
  });
  
  // Unique keywords across all industries
  console.log('\n🔍 UNIQUE KEYWORDS ANALYSIS');
  console.log('='.repeat(80));
  const allKeywords = new Set();
  const allActionVerbs = new Set();
  
  Object.values(atsKeywordsData).forEach(industry => {
    Object.values(industry).forEach(role => {
      role.atsKeywords.forEach(keyword => allKeywords.add(keyword.toLowerCase()));
      role.actionVerbs.forEach(verb => allActionVerbs.add(verb.toLowerCase()));
    });
  });
  
  console.log(`Unique ATS Keywords across all industries: ${allKeywords.size}`);
  console.log(`Unique Action Verbs across all industries: ${allActionVerbs.size}`);
  console.log(`Total Unique Terms: ${allKeywords.size + allActionVerbs.size}`);
  
  // Most common keywords
  console.log('\n📈 MOST COMMON KEYWORDS');
  console.log('='.repeat(80));
  const keywordFrequency = {};
  Object.values(atsKeywordsData).forEach(industry => {
    Object.values(industry).forEach(role => {
      role.atsKeywords.forEach(keyword => {
        const lowerKeyword = keyword.toLowerCase();
        keywordFrequency[lowerKeyword] = (keywordFrequency[lowerKeyword] || 0) + 1;
      });
    });
  });
  
  const sortedKeywords = Object.entries(keywordFrequency)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 10);
  
  sortedKeywords.forEach(([keyword, count], index) => {
    const rank = index < 3 ? ['🥇', '🥈', '🥉'][index] : `${(index + 1).toString().padStart(2)}`;
    console.log(`${rank} ${keyword.padEnd(25)} | Appears in ${count} role(s)`);
  });
}

// Run the analysis
analyzeKeywordCounts();
