// Claude's ATS Scoring System - TypeScript Implementation
// Converted from Python to provide consistent, reliable scoring

export interface ATSScoreBreakdown {
  keywordOptimization: number;
  formattingParsability: number;
  contentStructure: number;
  quantifiedAchievements: number;
  technicalParsing: number;
  industryAlignment: number;
  overallScore: number;
  detailedFeedback: {
    keywordOptimization: any;
    formattingParsability: any;
    contentStructure: any;
    quantifiedAchievements: any;
    technicalParsing: any;
    industryAlignment: any;
    recommendations: string[];
    scoringMethodology: string;
  };
}

export class ClaudeLogicATSScorer {
  private weights = {
    keywordOptimization: 0.35,      // 35% - Most critical
    formattingParsability: 0.20,   // 20% - Technical compatibility
    contentStructure: 0.15,        // 15% - Organization quality
    quantifiedAchievements: 0.15,   // 15% - Measurable impact
    technicalParsing: 0.10,        // 10% - ATS compatibility
    industryAlignment: 0.05         // 5% - Role-specific fit
  };

  private industryKeywords = {
    construction: {
      technical: ['BIM', 'AutoCAD', 'Revit', 'ETABS', 'Primavera P6', 'Microsoft Project'],
      management: ['Project Coordination', 'Stakeholder Management', 'Resource Allocation', 'Timeline Management'],
      compliance: ['AS4000', 'Safety Protocols', 'Quality Control', 'Regulatory Compliance'],
      financial: ['Cost Estimation', 'Budget Tracking', 'Quantity Take-offs']
    },
    cybersecurity: {
      tools: ['Wireshark', 'Splunk', 'Metasploit', 'Nessus', 'Burp Suite', 'Snort'],
      platforms: ['SIEM', 'SOC', 'IDS/IPS', 'Azure', 'AWS'],
      skills: ['Incident Response', 'Threat Intelligence', 'Vulnerability Management', 'Penetration Testing'],
      compliance: ['ISO 27001', 'NIST', 'SOX', 'GDPR']
    },
    data_science: {
      programming: ['Python', 'R', 'SQL', 'Scala', 'Java'],
      ml_libraries: ['Scikit-learn', 'TensorFlow', 'Keras', 'PyTorch', 'XGBoost'],
      tools: ['Jupyter', 'Tableau', 'Power BI', 'Apache Spark', 'Databricks'],
      cloud: ['AWS', 'Azure', 'GCP', 'Snowflake', 'Redshift'],
      methods: ['Machine Learning', 'Deep Learning', 'NLP', 'Computer Vision', 'MLOps']
    },
    general: {
      management: ['Project Management', 'Team Leadership', 'Strategic Planning'],
      communication: ['Stakeholder Management', 'Cross-functional', 'Presentation'],
      technical: ['Microsoft Office', 'Data Analysis', 'Process Improvement']
    }
  };

  private quantificationPatterns = [
    /\$[\d,]+[KMB]?/g,  // Currency
    /\d+%/g,            // Percentages
    /\d+\+?\s*(?:years?|months?|weeks?|days?)/gi,  // Time periods
    /\d+\+?\s*(?:people|employees|workers|team members|stakeholders)/gi,  // Team sizes
    /\d+\+?\s*(?:projects?|clients?|customers?)/gi,  // Scale indicators
    /(?:increased?|decreased?|reduced?|improved?|enhanced?)\s+(?:by\s+)?\d+%/gi,  // Performance metrics
  ];

  private formattingIssues = {
    critical: [
      /[📧📞🏠]/g,  // Emojis
      /<[^>]+>/g,   // HTML-like tags in contact info
      /^\s*>/gm,     // Markdown quote blocks
      /\*{2,}/g,    // Multiple asterisks
    ],
    moderate: [
      /_{2,}/g,     // Multiple underscores
      /#{2,}/g,     // Multiple hash symbols
      /\|{2,}/g,    // Multiple pipes
      /\.{3,}/g,    // Multiple dots
    ],
    minor: [
      /[•▪▫]/g,     // Non-standard bullets
      /✓/g,        // Check marks
      /→/g,        // Arrows
    ]
  };

  private detectIndustry(resumeText: string): string {
    const textLower = resumeText.toLowerCase();
    
    const industryScores: { [key: string]: number } = {};
    
    for (const [industry, categories] of Object.entries(this.industryKeywords)) {
      if (industry === 'general') continue;
      
      let score = 0;
      for (const [category, keywords] of Object.entries(categories)) {
        for (const keyword of keywords) {
          const count = (textLower.match(new RegExp(keyword.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
          score += count;
        }
      }
      industryScores[industry] = score;
    }
    
    if (Object.keys(industryScores).length === 0 || Math.max(...Object.values(industryScores)) === 0) {
      return 'general';
    }
    
    return Object.keys(industryScores).reduce((a, b) => industryScores[a] > industryScores[b] ? a : b);
  }

  private scoreKeywordOptimization(resumeText: string, industry: string): [number, any] {
    const textLower = resumeText.toLowerCase();
    
    const relevantKeywords = this.industryKeywords[industry as keyof typeof this.industryKeywords] || {};
    const generalKeywords = this.industryKeywords.general;
    
    const allKeywords = { ...relevantKeywords, ...generalKeywords };
    
    const keywordMatches: { [key: string]: number } = {};
    let totalMatches = 0;
    
    for (const [category, keywords] of Object.entries(allKeywords)) {
      for (const keyword of keywords) {
        const count = (textLower.match(new RegExp(keyword.toLowerCase().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
        if (count > 0) {
          keywordMatches[keyword] = count;
          totalMatches += count;
        }
      }
    }
    
    const wordCount = resumeText.split(/\s+/).length;
    const keywordDensity = wordCount > 0 ? (totalMatches / wordCount) * 100 : 0;
    
    let score: number;
    if (totalMatches >= 15 && keywordDensity >= 2.0) {
      score = Math.min(10, 8 + (totalMatches - 15) / 5);
    } else if (totalMatches >= 10 && keywordDensity >= 1.5) {
      score = 6 + (totalMatches - 10) / 2.5;
    } else if (totalMatches >= 5) {
      score = 3 + (totalMatches - 5) / 2;
    } else {
      score = totalMatches / 2;
    }
    
    const feedback = {
      totalKeywordsFound: totalMatches,
      keywordDensityPercent: Math.round(keywordDensity * 100) / 100,
      matchedKeywords: keywordMatches,
      targetDensity: '2-3%',
      industryDetected: industry
    };
    
    return [Math.min(10, Math.max(1, score)), feedback];
  }

  private scoreFormattingParsability(resumeText: string): [number, any] {
    const issues = { critical: 0, moderate: 0, minor: 0 };
    
    for (const [severity, patterns] of Object.entries(this.formattingIssues)) {
      for (const pattern of patterns) {
        const matches = (resumeText.match(pattern) || []).length;
        issues[severity as keyof typeof issues] += matches;
      }
    }
    
    let score = 10;
    score -= issues.critical * 2.0;
    score -= issues.moderate * 1.0;
    score -= issues.minor * 0.5;
    
    const hasBulletPoints = /^\s*[-•*]\s/m.test(resumeText);
    const hasSectionHeaders = (resumeText.match(/^[A-Z\s]{3,}$/gm) || []).length >= 3;
    const consistentSpacing = !/\n{4,}/.test(resumeText);
    
    if (hasBulletPoints) score += 0.5;
    if (hasSectionHeaders) score += 0.5;
    if (consistentSpacing) score += 0.5;
    
    const feedback = {
      formattingIssues: issues,
      hasBulletPoints,
      hasSectionHeaders,
      consistentSpacing,
      atsFriendlyScore: Math.min(10, Math.max(1, score))
    };
    
    return [Math.min(10, Math.max(1, score)), feedback];
  }

  private scoreContentStructure(resumeText: string): [number, any] {
    // Standard sections to look for
    const requiredSections = {
      contact: [/(?:phone|email|linkedin|github)/i, /[@+]/],
      experience: [/(?:experience|work|employment|professional)/i, /(?:intern|analyst|manager|coordinator)/i],
      education: [/(?:education|degree|university|college)/i, /(?:bachelor|master|phd|b\.?tech|m\.?sc)/i],
      skills: [/(?:skills|competencies|technical|programming)/i, /(?:python|java|sql|microsoft)/i]
    };
    
    const optionalSections = {
      summary: [/(?:summary|objective|profile|about)/i],
      projects: [/(?:projects|portfolio)/i],
      certifications: [/(?:certification|license|credential)/i],
      achievements: [/(?:achievement|award|honor)/i]
    };
    
    const textLower = resumeText.toLowerCase();
    
    // Check required sections
    let requiredFound = 0;
    const sectionDetails: { [key: string]: boolean } = {};
    
    for (const [section, patterns] of Object.entries(requiredSections)) {
      const found = patterns.some(pattern => pattern.test(textLower));
      sectionDetails[section] = found;
      if (found) requiredFound++;
    }
    
    // Check optional sections
    let optionalFound = 0;
    for (const [section, patterns] of Object.entries(optionalSections)) {
      const found = patterns.some(pattern => pattern.test(textLower));
      sectionDetails[`optional_${section}`] = found;
      if (found) optionalFound++;
    }
    
    // ULTRA STRICT: Heavily penalize poor content quality within sections
    let contentQualityPenalties = 0;
    
    // Check for weak objectives/summaries
    const weakObjectivePhrases = [
      'seeking opportunities', 'utilize my skills', 'grow professionally',
      'challenging environment', 'career growth', 'dynamic organization'
    ];
    for (const phrase of weakObjectivePhrases) {
      if (textLower.includes(phrase)) {
        contentQualityPenalties += 0.5;
      }
    }
    
    // Check for unprofessional elements
    const unprofessionalElements = [
      'references available upon request',
      'my education',  // Should be just "EDUCATION"
      'work history',  // Should be "PROFESSIONAL EXPERIENCE"
      'abilities'      // Should be "SKILLS" or "COMPETENCIES"
    ];
    for (const element of unprofessionalElements) {
      if (textLower.includes(element)) {
        contentQualityPenalties += 1;
      }
    }
    
    // Check bullet point quality - penalize weak verbs
    const weakVerbsInBullets = [
      'worked on', 'helped with', 'did', 'made sure', 'looked after',
      'talked to', 'attended', 'wrote reports', 'coordinated with'
    ];
    const weakVerbCount = weakVerbsInBullets.filter(verb => textLower.includes(verb)).length;
    if (weakVerbCount > 5) {
      contentQualityPenalties += 2;
    } else if (weakVerbCount > 3) {
      contentQualityPenalties += 1;
    }
    
    // Score calculation - much more strict
    const baseScore = (requiredFound / Object.keys(requiredSections).length) * 6;  // Max 6 points for required sections
    const bonusScore = Math.min(1.5, optionalFound * 0.3);  // Max 1.5 bonus points for optional sections
    
    // Apply heavy content quality penalties
    const finalScore = Math.max(1, baseScore + bonusScore - contentQualityPenalties);
    
    const feedback = {
      requiredSectionsFound: `${requiredFound}/${Object.keys(requiredSections).length}`,
      optionalSectionsFound: optionalFound,
      sectionBreakdown: sectionDetails,
      contentQualityPenalties: contentQualityPenalties,
      weakVerbCount: weakVerbCount,
      completenessScore: Math.round(finalScore * 10) / 10,
      improvementNote: 'Poor content quality significantly reduces score'
    };
    
    return [Math.min(10, Math.max(1, finalScore)), feedback];
  }

  private scoreQuantifiedAchievements(resumeText: string): [number, any] {
    const quantifications: string[] = [];
    
    // Find all quantification patterns
    for (const pattern of this.quantificationPatterns) {
      const matches = resumeText.match(pattern) || [];
      quantifications.push(...matches);
    }
    
    // Look for strong action verbs with numbers - MORE STRICT
    const actionVerbPatterns = [
      /(?:managed|led|supervised|coordinated|oversaw|directed)\s+\d+/gi,
      /(?:increased|improved|enhanced|boosted|raised|optimized)\s+(?:by\s+)?\d+%/gi,
      /(?:reduced|decreased|minimized|cut|lowered)\s+(?:by\s+)?\d+%/gi,
      /(?:delivered|completed|achieved|accomplished)\s+[^.]*\$[\d,]+/gi,
      /(?:saved|generated|earned)\s+[^.]*\$[\d,]+/gi,
    ];
    
    const strongQuantifications: string[] = [];
    for (const pattern of actionVerbPatterns) {
      const matches = resumeText.match(pattern) || [];
      strongQuantifications.push(...matches);
    }
    
    // Combine but prioritize strong quantifications
    const allQuantifications = [...quantifications, ...strongQuantifications];
    const uniqueQuantifications = new Set(allQuantifications).size;
    const strongCount = strongQuantifications.length;
    
    // MUCH MORE STRICT scoring - heavily penalize weak resumes
    let score: number;
    if (strongCount >= 5) {  // Must have strong action-verb quantifications
      score = 8 + Math.min(2, (strongCount - 5) * 0.4);  // 8-10 range
    } else if (strongCount >= 3) {
      score = 6 + (strongCount - 3) * 1;  // 6-8 range
    } else if (strongCount >= 1) {
      score = 4 + (strongCount - 1) * 1;  // 4-6 range
    } else if (uniqueQuantifications >= 3) {  // Some basic quantifications
      score = 2 + uniqueQuantifications * 0.5;  // 2-4 range
    } else if (uniqueQuantifications >= 1) {
      score = 1 + uniqueQuantifications * 0.5;  // 1-2 range
    } else {
      score = 1;  // No quantifications = very poor score
    }
    
    // Extra penalty for generic weak language
    const weakPhrases = ['worked on', 'helped with', 'did', 'made sure', 'looked after'];
    const weakCount = weakPhrases.filter(phrase => resumeText.toLowerCase().includes(phrase)).length;
    
    if (weakCount > 3) {  // Too much weak language
      score = Math.max(1, score - 2);  // Heavy penalty
    }
    
    const feedback = {
      totalQuantifications: allQuantifications.length,
      strongQuantifications: strongCount,
      uniqueQuantifications,
      weakLanguageCount: weakCount,
      examples: allQuantifications.slice(0, 5),  // Show first 5 examples
      targetMinimum: 5,
      excellentThreshold: 8
    };
    
    return [Math.min(10, Math.max(1, score)), feedback];
  }

  private scoreTechnicalParsing(resumeText: string): [number, any] {
    let score = 10;
    const issues: string[] = [];
    
    if ((resumeText.match(/[^\x00-\x7F]/g) || []).length > 10) {
      score -= 2;
      issues.push("Non-ASCII characters detected");
    }
    
    const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
    const phonePattern = /(?:\+?1[-.\s]?)?\(?[0-9]{3}\)?[-.\s]?[0-9]{3}[-.\s]?[0-9]{4}/;
    
    const hasEmail = emailPattern.test(resumeText);
    const hasPhone = phonePattern.test(resumeText);
    
    if (!hasEmail) {
      score -= 2;
      issues.push("No valid email format detected");
    }
    if (!hasPhone) {
      score -= 1;
      issues.push("No valid phone format detected");
    }
    
    const datePatterns = [
      /\b(?:Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec)[a-z]*\s+\d{4}\b/gi,
      /\b\d{1,2}\/\d{4}\b/g,
      /\b\d{4}\s*-\s*\d{4}\b/g
    ];
    
    const dateConsistency = datePatterns.reduce((sum, pattern) => sum + (resumeText.match(pattern) || []).length, 0);
    if (dateConsistency < 2) {
      score -= 1;
      issues.push("Inconsistent or missing date formats");
    }
    
    const clearHeaders = (resumeText.match(/^[A-Z\s&]{3,}$/gm) || []).length;
    if (clearHeaders < 3) {
      score -= 1;
      issues.push("Unclear section headers");
    }
    
    const feedback = {
      parsingScore: Math.min(10, Math.max(1, score)),
      hasValidEmail: hasEmail,
      hasValidPhone: hasPhone,
      clearSectionHeaders: clearHeaders >= 3,
      potentialIssues: issues
    };
    
    return [Math.min(10, Math.max(1, score)), feedback];
  }

  private scoreIndustryAlignment(resumeText: string, industry: string): [number, any] {
    const textLower = resumeText.toLowerCase();
    
    const industryCriteria: { [key: string]: { [key: string]: string[] } } = {
      construction: {
        certifications: ['white card', 'osha', 'leed', 'pmp'],
        software: ['autocad', 'revit', 'primavera', 'ms project'],
        experience_terms: ['site', 'contractor', 'safety', 'quality control']
      },
      cybersecurity: {
        certifications: ['cissp', 'security+', 'ceh', 'cism'],
        tools: ['siem', 'ids', 'vulnerability', 'penetration'],
        experience_terms: ['soc', 'incident', 'threat', 'compliance']
      },
      data_science: {
        certifications: ['aws', 'azure', 'google cloud', 'tableau'],
        tools: ['python', 'machine learning', 'sql', 'statistics'],
        experience_terms: ['model', 'analytics', 'prediction', 'visualization']
      }
    };
    
    const criteria = industryCriteria[industry] || {};
    if (Object.keys(criteria).length === 0) {
      return [7.0, { industry, note: 'General scoring applied' }];
    }
    
    let score = 5;
    
    for (const [category, terms] of Object.entries(criteria)) {
      const matches = terms.filter(term => textLower.includes(term)).length;
      const categoryScore = Math.min(2, matches * 0.5);
      score += categoryScore;
    }
    
    const totalIndustryTerms = Object.values(criteria).flat().length;
    const foundTerms = Object.values(criteria).flat().filter(term => textLower.includes(term)).length;
    
    let alignmentPercentage = 0;
    if (totalIndustryTerms > 0) {
      alignmentPercentage = (foundTerms / totalIndustryTerms) * 100;
      if (alignmentPercentage > 50) {
        score += 1;
      }
    }
    
    const feedback = {
      industry,
      alignmentScore: Math.min(10, Math.max(1, score)),
      industryTermsFound: foundTerms,
      alignmentPercentage: Math.round(alignmentPercentage * 10) / 10
    };
    
    return [Math.min(10, Math.max(1, score)), feedback];
  }

  private calculateOverallScore(scores: { [key: string]: number }): number {
    const weightedSum = Object.entries(this.weights).reduce(
      (sum, [component, weight]) => sum + (scores[component] * weight), 0
    );
    return Math.round(weightedSum * 10) / 10;
  }

  private generateRecommendations(scores: { [key: string]: number }, feedback: any): string[] {
    const recommendations: string[] = [];
    
    if (scores.keywordOptimization < 7) {
      recommendations.push(`Add more industry-specific keywords. Found ${feedback.keywordOptimization.totalKeywordsFound} keywords, target 15+ for competitive scores.`);
      recommendations.push(`Current keyword density is ${feedback.keywordOptimization.keywordDensityPercent}%, aim for 2-3%.`);
    }
    
    if (scores.formattingParsability < 8) {
      const issues = feedback.formattingParsability.formattingIssues;
      if (issues.critical > 0) {
        recommendations.push(`Remove ${issues.critical} critical formatting issues (emojis, HTML tags, markdown symbols).`);
      }
      if (issues.moderate > 0) {
        recommendations.push(`Fix ${issues.moderate} moderate formatting issues for better ATS parsing.`);
      }
    }
    
    if (scores.contentStructure < 8) {
      const missing = Object.entries(feedback.contentStructure.sectionBreakdown)
        .filter(([k, v]) => !v && !k.startsWith('optional'))
        .map(([k]) => k);
      if (missing.length > 0) {
        recommendations.push(`Add missing required sections: ${missing.join(', ')}.`);
      }
      
      // Ultra-strict content quality recommendations
      const contentPenalties = feedback.contentStructure.contentQualityPenalties;
      const weakVerbCount = feedback.contentStructure.weakVerbCount;
      
      if (contentPenalties > 0) {
        recommendations.push(`Fix content quality issues that reduced your score by ${contentPenalties} points.`);
      }
      if (weakVerbCount > 3) {
        recommendations.push(`Replace ${weakVerbCount} weak action verbs with strong, specific verbs. Avoid "worked on", "helped with", "did".`);
      }
      recommendations.push(`Use professional section headers like "PROFESSIONAL EXPERIENCE" instead of "Work History".`);
    }
    
    if (scores.quantifiedAchievements < 7) {
      const strongCount = feedback.quantifiedAchievements.strongQuantifications;
      const weakCount = feedback.quantifiedAchievements.weakLanguageCount;
      
      if (strongCount < 3) {
        recommendations.push(`Add more strong quantified achievements with action verbs. Found ${strongCount} strong metrics, need 3+ for decent scores, 5+ for good scores.`);
      }
      if (weakCount > 3) {
        recommendations.push(`Replace weak language like "worked on" and "helped with" with strong action verbs and specific metrics.`);
      }
      recommendations.push(`Use specific numbers, percentages, and dollar amounts with strong action verbs like "increased by 25%" or "saved $50K".`);
    }
    
    if (scores.technicalParsing < 8) {
      const issues = feedback.technicalParsing.potentialIssues;
      for (const issue of issues) {
        recommendations.push(`Fix technical issue: ${issue}`);
      }
    }
    
    return recommendations;
  }

  public scoreResume(resumeText: string): ATSScoreBreakdown {
    const industry = this.detectIndustry(resumeText);
    
    const [keywordScore, keywordFeedback] = this.scoreKeywordOptimization(resumeText, industry);
    const [formattingScore, formattingFeedback] = this.scoreFormattingParsability(resumeText);
    const [contentScore, contentFeedback] = this.scoreContentStructure(resumeText);
    const [quantificationScore, quantificationFeedback] = this.scoreQuantifiedAchievements(resumeText);
    const [technicalScore, technicalFeedback] = this.scoreTechnicalParsing(resumeText);
    const [industryScore, industryFeedback] = this.scoreIndustryAlignment(resumeText, industry);
    
    const scores = {
      keywordOptimization: keywordScore,
      formattingParsability: formattingScore,
      contentStructure: contentScore,
      quantifiedAchievements: quantificationScore,
      technicalParsing: technicalScore,
      industryAlignment: industryScore
    };
    
    const overallScore = this.calculateOverallScore(scores);
    
    const detailedFeedback = {
      keywordOptimization: keywordFeedback,
      formattingParsability: formattingFeedback,
      contentStructure: contentFeedback,
      quantifiedAchievements: quantificationFeedback,
      technicalParsing: technicalFeedback,
      industryAlignment: industryFeedback,
      recommendations: this.generateRecommendations(scores, {
        keywordOptimization: keywordFeedback,
        formattingParsability: formattingFeedback,
        contentStructure: contentFeedback,
        quantifiedAchievements: quantificationFeedback,
        technicalParsing: technicalFeedback
      }),
      scoringMethodology: 'Claude Logic Framework v1.0'
    };
    
    return {
      keywordOptimization: keywordScore,
      formattingParsability: formattingScore,
      contentStructure: contentScore,
      quantifiedAchievements: quantificationScore,
      technicalParsing: technicalScore,
      industryAlignment: industryScore,
      overallScore,
      detailedFeedback
    };
  }
}

// Integration function for your existing app
export function analyzeResume(resumeText: string) {
  console.log('🔥 ULTRA-STRICT SCORING ACTIVATED! 🔥');
  console.log('Version: 2.0 - Ultra-Strict with Content Quality Penalties');
  const scorer = new ClaudeLogicATSScorer();
  const result = scorer.scoreResume(resumeText);
  
  console.log('Ultra-strict scores (1-10 scale):', {
    overall: result.overallScore,
    structure: result.contentStructure,
    metrics: result.quantifiedAchievements,
    keywords: result.keywordOptimization,
    formatting: result.formattingParsability,
    technical: result.technicalParsing,
    industry: result.industryAlignment
  });
  
  console.log('Converted to 100-point scale:', {
    overall: Math.round(result.overallScore * 10),
    structure: Math.round(result.contentStructure * 10),
    metrics: Math.round(result.quantifiedAchievements * 10),
    keywords: Math.round(result.keywordOptimization * 10),
    formatting: Math.round(result.formattingParsability * 10),
    technical: Math.round(result.technicalParsing * 10),
    industry: Math.round(result.industryAlignment * 10)
  });
  
  console.log('FINAL SCORE:', Math.round(result.overallScore * 10));
  
  // Apply global penalty of 11 points to all resumes for more realistic scoring
  const finalScore = Math.max(0, Math.round(result.overallScore * 10) - 11);
  console.log('FINAL SCORE AFTER -11 PENALTY:', finalScore);
  
  return {
    overallScore: finalScore, // Apply global penalty
    breakdown: {
      keywords: Math.round(result.keywordOptimization * 10),
      formatting: Math.round(result.formattingParsability * 10),
      structure: Math.round(result.contentStructure * 10),
      metrics: Math.round(result.quantifiedAchievements * 10),
      parsing: Math.round(result.technicalParsing * 10),
      industry: Math.round(result.industryAlignment * 10)
    },
    recommendations: result.detailedFeedback.recommendations,
    industryDetected: result.detailedFeedback.industryAlignment.industry
  };
}
