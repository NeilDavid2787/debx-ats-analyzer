interface BenchmarkResult {
  overallScore: number;
  componentScores: { [key: string]: number };
  detailedFeedback: { [key: string]: any };
  confidenceLevel: string;
}

interface BenchmarkResume {
  expectedScore: number;
  keywords: string[];
  weakPhrases: string[];
  formattingIssues: string[];
  quantifications: number;
  strongVerbs: number;
  specificTech: number;
}

export class BenchmarkCalibratedATSScorer {
  private benchmarkResumes: { [key: string]: BenchmarkResume } = {
    poor_quality: {
      expectedScore: 35,
      keywords: ['construction', 'project', 'work', 'team', 'basic', 'some', 'good at'],
      weakPhrases: ['worked on', 'helped with', 'did', 'made sure', 'looked after', 'talked to'],
      formattingIssues: ['emojis', 'inconsistent_bullets', 'unprofessional_headers'],
      quantifications: 0,
      strongVerbs: 0,
      specificTech: 0
    },
    fair_quality: {
      expectedScore: 55,
      keywords: ['project management', 'microsoft office', 'communication', 'teamwork'],
      weakPhrases: ['assisted with', 'participated in'],
      formattingIssues: ['minor_inconsistencies'],
      quantifications: 2,
      strongVerbs: 1,
      specificTech: 1
    },
    good_quality: {
      expectedScore: 72,
      keywords: ['healthcare administration', 'HIPAA', 'excel', 'tableau', 'policy compliance'],
      weakPhrases: [],
      formattingIssues: [],
      quantifications: 6,
      strongVerbs: 4,
      specificTech: 3
    },
    very_good_quality: {
      expectedScore: 80,
      keywords: ['ETABS', 'AutoCAD', 'Primavera P6', 'BIM Technologies', 'AS4000', 'project coordination'],
      weakPhrases: [],
      formattingIssues: [],
      quantifications: 8,
      strongVerbs: 6,
      specificTech: 5
    },
    excellent_quality: {
      expectedScore: 85,
      keywords: ['Wireshark', 'Splunk', 'SIEM', 'Python', 'incident response', 'vulnerability management'],
      weakPhrases: [],
      formattingIssues: [],
      quantifications: 12,
      strongVerbs: 8,
      specificTech: 8
    }
  };

  private highValueKeywords: { [key: string]: string[] } = {
    construction: ['AutoCAD', 'Revit', 'ETABS', 'Primavera P6', 'BIM', 'AS4000', 'Navisworks'],
    cybersecurity: ['Wireshark', 'Splunk', 'SIEM', 'Metasploit', 'Python', 'incident response'],
    data_science: ['Python', 'R', 'Scikit-learn', 'TensorFlow', 'SQL', 'machine learning'],
    healthcare: ['HIPAA', 'Epic', 'Cerner', 'healthcare analytics', 'clinical workflow'],
    general: ['project management', 'stakeholder management', 'cross-functional']
  };

  private weakLanguagePatterns = [
    'worked on', 'helped with', 'did', 'made sure', 'looked after', 'talked to',
    'assisted in', 'participated in', 'involved in', 'responsible for',
    'some software', 'basic knowledge', 'good at', 'understanding of'
  ];

  private strongActionVerbs = [
    'managed', 'led', 'supervised', 'coordinated', 'developed', 'implemented',
    'optimized', 'increased', 'reduced', 'improved', 'achieved', 'delivered',
    'analyzed', 'designed', 'automated', 'streamlined'
  ];

  private quantificationPatterns = [
    /\$[\d,]+[KMB]?/g,  // Currency
    /\d+%/g,            // Percentages
    /\d+\+?\s*(?:years?|months?|weeks?|days?)/gi,
    /\d+\+?\s*(?:people|employees|workers|team members|stakeholders)/gi,
    /\d+\+?\s*(?:projects?|clients?|customers?)/gi,
    /(?:increased?|decreased?|reduced?|improved?|enhanced?)\s+(?:by\s+)?\d+%/gi
  ];

  private formattingIssues = {
    critical: [/[📧📞🏠]/g, /<[^>]+>/g, /^\s*>/gm],  // Emojis, HTML, markdown
    moderate: [/_{2,}/g, /#{2,}/g, /\|{2,}/g],       // Multiple special chars
    minor: [/[•▪▫]/g, /✓/g, /→/g]                    // Non-standard bullets
  };

  private detectIndustry(resumeText: string): string {
    const textLower = resumeText.toLowerCase();
    const industryScores: { [key: string]: number } = {};
    
    for (const [industry, keywords] of Object.entries(this.highValueKeywords)) {
      if (industry === 'general') continue;
      const score = keywords.filter(keyword => textLower.includes(keyword.toLowerCase())).length;
      industryScores[industry] = score;
    }
    
    if (Object.keys(industryScores).length === 0 || Math.max(...Object.values(industryScores)) === 0) {
      return 'general';
    }
    
    return Object.keys(industryScores).reduce((a, b) => industryScores[a] > industryScores[b] ? a : b);
  }

  private analyzeKeywords(resumeText: string, industry: string): { [key: string]: any } {
    const textLower = resumeText.toLowerCase();
    
    // Count high-value keywords for detected industry
    const relevantKeywords = this.highValueKeywords[industry] || [];
    const generalKeywords = this.highValueKeywords.general;
    const allKeywords = [...relevantKeywords, ...generalKeywords];
    
    const highValueMatches = allKeywords.filter(keyword => textLower.includes(keyword.toLowerCase())).length;
    
    // Count specific technical keywords
    const specificTechKeywords = allKeywords.filter(kw => 
      kw.toLowerCase().includes('software') || 
      kw.toLowerCase().includes('system') || 
      kw.toLowerCase().includes('platform') || 
      kw.toLowerCase().includes('tool') ||
      kw.split(' ').length === 1
    );
    const specificTechMatches = specificTechKeywords.filter(keyword => textLower.includes(keyword.toLowerCase())).length;
    
    // Calculate keyword density
    const wordCount = resumeText.split(/\s+/).length;
    const keywordDensity = wordCount > 0 ? (highValueMatches / wordCount) * 100 : 0;
    
    return {
      highValueMatches,
      specificTechMatches,
      keywordDensity,
      industry
    };
  }

  private analyzeLanguageQuality(resumeText: string): { [key: string]: any } {
    const textLower = resumeText.toLowerCase();
    
    // Count weak language patterns
    const weakLanguageCount = this.weakLanguagePatterns.filter(phrase => textLower.includes(phrase)).length;
    
    // Count strong action verbs
    const strongVerbCount = this.strongActionVerbs.filter(verb => textLower.includes(verb)).length;
    
    // Check for unprofessional elements
    const unprofessionalElements = [
      'references available upon request', 'my education', 'work history',
      'seeking opportunities', 'utilize my skills', 'challenging environment'
    ];
    const unprofessionalCount = unprofessionalElements.filter(element => textLower.includes(element)).length;
    
    return {
      weakLanguageCount,
      strongVerbCount,
      unprofessionalCount
    };
  }

  private analyzeQuantifications(resumeText: string): { [key: string]: any } {
    const quantifications: string[] = [];
    
    for (const pattern of this.quantificationPatterns) {
      const matches = resumeText.match(pattern) || [];
      quantifications.push(...matches);
    }
    
    // Look for strong quantifications with action verbs
    const strongQuantifications: string[] = [];
    const strongPatterns = [
      /(?:managed|led|supervised|coordinated|oversaw)\s+\d+/gi,
      /(?:increased|improved|enhanced|boosted|raised)\s+(?:by\s+)?\d+%/gi,
      /(?:reduced|decreased|minimized|cut)\s+(?:by\s+)?\d+%/gi,
      /(?:saved|generated|earned)\s+[^.]*\$[\d,]+/gi
    ];
    
    for (const pattern of strongPatterns) {
      const matches = resumeText.match(pattern) || [];
      strongQuantifications.push(...matches);
    }
    
    return {
      totalQuantifications: quantifications.length,
      strongQuantifications: strongQuantifications.length,
      uniqueQuantifications: new Set(quantifications).size
    };
  }

  private analyzeFormatting(resumeText: string): { [key: string]: any } {
    let formattingScore = 10;
    const issues = { critical: 0, moderate: 0, minor: 0 };
    
    for (const [severity, patterns] of Object.entries(this.formattingIssues)) {
      for (const pattern of patterns) {
        const matches = resumeText.match(pattern) || [];
        issues[severity as keyof typeof issues] += matches.length;
      }
    }
    
    // Apply penalties
    formattingScore -= issues.critical * 3;
    formattingScore -= issues.moderate * 1.5;
    formattingScore -= issues.minor * 0.5;
    
    // Check for positive indicators
    const bulletMatches = resumeText.match(/^\s*([•\-*])/gm) || [];
    const hasConsistentBullets = new Set(bulletMatches).size <= 1;
    const hasClearSections = (resumeText.match(/^[A-Z\s&]{3,}$/gm) || []).length >= 3;
    
    return {
      formattingScore: Math.max(1, Math.min(10, formattingScore)),
      issues,
      hasConsistentBullets,
      hasClearSections
    };
  }

  private calculateBenchmarkSimilarity(analysisResults: { [key: string]: any }): [string, number] {
    const similarities: { [key: string]: number } = {};
    
    for (const [category, benchmark] of Object.entries(this.benchmarkResumes)) {
      let similarityScore = 0;
      
      // Compare quantifications
      const quantDiff = Math.abs(analysisResults.quantifications.strongQuantifications - benchmark.strongVerbs);
      similarityScore += Math.max(0, 5 - quantDiff);
      
      // Compare technical keywords
      const techDiff = Math.abs(analysisResults.keywords.specificTechMatches - benchmark.specificTech);
      similarityScore += Math.max(0, 5 - techDiff);
      
      // Compare language quality
      const weakDiff = Math.abs(analysisResults.language.weakLanguageCount - benchmark.weakPhrases.length);
      similarityScore += Math.max(0, 5 - weakDiff);
      
      // Compare formatting
      const formatIssues = Object.values(analysisResults.formatting.issues).reduce((a: number, b: any) => a + (typeof b === 'number' ? b : 0), 0);
      const formatBenchmark = benchmark.formattingIssues.length;
      const formatDiff = Math.abs(formatIssues - formatBenchmark);
      similarityScore += Math.max(0, 5 - formatDiff);
      
      similarities[category] = similarityScore;
    }
    
    const bestMatch = Object.keys(similarities).reduce((a, b) => similarities[a] > similarities[b] ? a : b);
    const similarityConfidence = similarities[bestMatch] / 20; // Normalize to 0-1
    
    return [bestMatch, similarityConfidence];
  }

  private generateRecommendations(analysisResults: { [key: string]: any }, benchmarkCategory: string): string[] {
    const recommendations: string[] = [];
    
    // Keyword recommendations
    if (analysisResults.keywords.specificTechMatches < 3) {
      recommendations.push("Add specific technical keywords relevant to your industry (software names, tools, certifications)");
    }
    
    // Quantification recommendations
    if (analysisResults.quantifications.strongQuantifications < 3) {
      recommendations.push("Include more quantified achievements with strong action verbs (managed X, improved by Y%, reduced Z)");
    }
    
    // Language recommendations
    if (analysisResults.language.weakLanguageCount > 2) {
      recommendations.push("Replace weak phrases like 'worked on', 'helped with' with strong action verbs");
    }
    
    // Formatting recommendations
    const totalIssues = Object.values(analysisResults.formatting.issues).reduce((a: number, b: any) => a + (typeof b === 'number' ? b : 0), 0);
    if (totalIssues > 2) {
      recommendations.push("Fix formatting issues that may confuse ATS systems (remove emojis, use consistent bullets)");
    }
    
    // Benchmark-specific recommendations
    const targetBenchmark = {
      poor_quality: 'fair_quality',
      fair_quality: 'good_quality',
      good_quality: 'very_good_quality',
      very_good_quality: 'excellent_quality'
    }[benchmarkCategory];
    
    if (targetBenchmark) {
      const target = this.benchmarkResumes[targetBenchmark];
      recommendations.push(`To reach the next level, aim for ${target.quantifications}+ quantified achievements and ${target.specificTech}+ specific technical keywords`);
    }
    
    return recommendations;
  }

  public scoreResume(resumeText: string): BenchmarkResult {
    // Analyze all components
    const industry = this.detectIndustry(resumeText);
    const keywordAnalysis = this.analyzeKeywords(resumeText, industry);
    const languageAnalysis = this.analyzeLanguageQuality(resumeText);
    const quantificationAnalysis = this.analyzeQuantifications(resumeText);
    const formattingAnalysis = this.analyzeFormatting(resumeText);
    
    // Combine analysis results
    const analysisResults = {
      keywords: keywordAnalysis,
      language: languageAnalysis,
      quantifications: quantificationAnalysis,
      formatting: formattingAnalysis
    };
    
    // Find benchmark similarity
    const [bestMatch, confidence] = this.calculateBenchmarkSimilarity(analysisResults);
    const benchmarkScore = this.benchmarkResumes[bestMatch].expectedScore;
    
    // Fine-tune score based on specific metrics
    let adjustment = 0;
    
    // Keyword quality adjustment
    if (keywordAnalysis.specificTechMatches >= 5) {
      adjustment += 3;
    } else if (keywordAnalysis.specificTechMatches <= 1) {
      adjustment -= 5;
    }
    
    // Quantification quality adjustment
    if (quantificationAnalysis.strongQuantifications >= 6) {
      adjustment += 2;
    } else if (quantificationAnalysis.strongQuantifications === 0) {
      adjustment -= 8;
    }
    
    // Language quality adjustment
    if (languageAnalysis.weakLanguageCount > 5) {
      adjustment -= 6;
    } else if (languageAnalysis.strongVerbCount >= 6) {
      adjustment += 2;
    }
    
    // Formatting adjustment
    if (formattingAnalysis.formattingScore <= 5) {
      adjustment -= 8;
    } else if (formattingAnalysis.formattingScore >= 9) {
      adjustment += 1;
    }
    
    // Calculate final score
    const finalScore = Math.max(10, Math.min(95, benchmarkScore + adjustment));
    
    // Determine confidence level
    let confidenceLevel: string;
    if (confidence >= 0.8) {
      confidenceLevel = "High";
    } else if (confidence >= 0.6) {
      confidenceLevel = "Medium";
    } else {
      confidenceLevel = "Low";
    }
    
    // Component scores for breakdown
    const componentScores = {
      keywords: Math.min(10, Math.max(1, (keywordAnalysis.highValueMatches / 8) * 10)),
      quantifications: Math.min(10, Math.max(1, (quantificationAnalysis.strongQuantifications / 6) * 10)),
      language_quality: Math.min(10, Math.max(1, 10 - languageAnalysis.weakLanguageCount)),
      formatting: formattingAnalysis.formattingScore,
      industry_alignment: Math.min(10, Math.max(1, (keywordAnalysis.specificTechMatches / 3) * 10))
    };
    
    // Detailed feedback
    const detailedFeedback = {
      benchmark_match: bestMatch,
      similarity_confidence: confidence,
      industry_detected: industry,
      analysis_results: analysisResults,
      score_adjustment: adjustment,
      recommendations: this.generateRecommendations(analysisResults, bestMatch)
    };
    
    return {
      overallScore: finalScore,
      componentScores,
      detailedFeedback,
      confidenceLevel
    };
  }
}

// Integration function for your existing app
export function analyzeResumeBenchmark(resumeText: string) {
  console.log('🎯 BENCHMARK-CALIBRATED SCORING ACTIVATED!');
  const scorer = new BenchmarkCalibratedATSScorer();
  const result = scorer.scoreResume(resumeText);
  
  console.log('Benchmark scores:', {
    overall: result.overallScore,
    benchmark: result.detailedFeedback.benchmark_match,
    confidence: result.confidenceLevel
  });
  
  return {
    overallScore: Math.round(result.overallScore),
    breakdown: {
      keywords: Math.round(result.componentScores.keywords * 10),
      formatting: Math.round(result.componentScores.formatting * 10),
      structure: Math.round(result.componentScores.language_quality * 10),
      metrics: Math.round(result.componentScores.quantifications * 10),
      parsing: Math.round(result.componentScores.industry_alignment * 10),
      industry: Math.round(result.componentScores.industry_alignment * 10)
    },
    recommendations: result.detailedFeedback.recommendations,
    industryDetected: result.detailedFeedback.industry_detected,
    benchmarkMatch: result.detailedFeedback.benchmark_match,
    confidenceLevel: result.confidenceLevel
  };
}
