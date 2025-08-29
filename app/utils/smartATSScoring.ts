import { TechKeywordParser } from './techKeywordParser';

export interface SmartAnalysisResult {
  overallScore: number;
  keywordScore: number;
  contentScore: number;
  structureScore: number;
  achievementScore: number;
  industryFitScore: number;
  formattingScore: number;
  technicalParsingScore: number;
  detailedBreakdown: {
    coreKeywords: { found: string[]; missing: string[]; score: number };
    secondaryKeywords: { found: string[]; missing: string[]; score: number };
    tertiaryKeywords: { found: string[]; missing: string[]; score: number };
    bonusKeywords: { found: string[]; missing: string[]; score: number };
    actionVerbs: { found: string[]; missing: string[]; score: number };
  };
  recommendations: string[];
  dataSource: 'TECH_KEYWORDS' | 'ONET_FALLBACK' | 'GENERIC';
}

export class SmartATSScoring {
  private static techKeywordParser: TechKeywordParser | null = null;
  private static isInitialized = false;

  static async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    try {
      this.techKeywordParser = TechKeywordParser.getInstance();
      await this.techKeywordParser.loadKeywords();
      this.isInitialized = true;
      console.log(`✅ Smart ATS Scoring initialized with ${this.techKeywordParser.getTotalKeywordCount()} keywords across ${this.techKeywordParser.getAvailableRoles().length} roles`);
    } catch (error) {
      console.error('❌ Failed to initialize Smart ATS Scoring:', error);
      throw error;
    }
  }

  static async analyzeResume(
    resumeText: string,
    role: string,
    industry: string = 'Tech',
    experienceLevel: string = 'Mid'
  ): Promise<SmartAnalysisResult> {
    if (!this.isInitialized || !this.techKeywordParser) {
      throw new Error('Smart ATS Scoring not initialized. Call initialize() first.');
    }

    const normalizedText = resumeText.toLowerCase();
    const roleKeywords = this.techKeywordParser.getKeywordsForRole(role);
    
    if (!roleKeywords || roleKeywords.length === 0) {
      console.warn(`⚠️ Role "${role}" not found in tech keyword database, using generic analysis`);
      return this.performGenericAnalysis(resumeText, role, industry);
    }

    // Perform comprehensive 5-factor analysis
    const keywordAnalysis = this.analyzeKeywords(normalizedText, roleKeywords, experienceLevel);
    const contentAnalysis = this.analyzeContent(resumeText, roleKeywords, experienceLevel);
    const structureAnalysis = this.analyzeStructure(resumeText);
    const achievementAnalysis = this.analyzeAchievements(resumeText);
    const industryAnalysis = this.analyzeIndustryFit(normalizedText, role, industry);
    const formattingAnalysis = this.analyzeFormattingAndStructure(resumeText);
    const technicalParsingAnalysis = this.analyzeTechnicalParsingReadiness(resumeText);

    // Calculate weighted scores using the 5-factor system
    const overallScore = this.calculateOverallScore({
      keywordScore: keywordAnalysis.totalScore,
      contentScore: contentAnalysis.score,
      structureScore: structureAnalysis.score,
      achievementScore: achievementAnalysis.score,
      industryFitScore: industryAnalysis.score,
      formattingScore: formattingAnalysis.score,
      technicalParsingScore: technicalParsingAnalysis.score,
      experienceLevel
    });

    // Generate recommendations
    const recommendations = this.generateRecommendations(
      keywordAnalysis,
      contentAnalysis,
      structureAnalysis,
      achievementAnalysis,
      formattingAnalysis,
      technicalParsingAnalysis,
      roleKeywords,
      experienceLevel
    );

    return {
      overallScore: Math.round(overallScore),
      keywordScore: Math.round(keywordAnalysis.totalScore),
      contentScore: Math.round(contentAnalysis.score),
      structureScore: Math.round(structureAnalysis.score),
      achievementScore: Math.round(achievementAnalysis.score),
      industryFitScore: Math.round(industryAnalysis.score),
      formattingScore: Math.round(formattingAnalysis.score),
      technicalParsingScore: Math.round(technicalParsingAnalysis.score),
      detailedBreakdown: keywordAnalysis.breakdown,
      recommendations,
      dataSource: 'TECH_KEYWORDS'
    };
  }

  private static analyzeKeywords(
    normalizedText: string, 
    roleKeywords: string[], 
    experienceLevel: string
  ) {
    // Focus on top 12 keywords for realistic scoring
    const topKeywords = roleKeywords.slice(0, 12);
    const foundKeywords: string[] = [];
    const missingKeywords: string[] = [];

    topKeywords.forEach(keyword => {
      if (normalizedText.includes(keyword.toLowerCase())) {
        foundKeywords.push(keyword);
      } else {
        missingKeywords.push(keyword);
      }
    });

    const matchRatio = foundKeywords.length / topKeywords.length;
    const baseScore = 20; // Base score for having keywords
    const keywordBonus = Math.round(matchRatio * 60); // Up to 60 points for keyword matches
    const totalScore = Math.min(100, baseScore + keywordBonus);

    return {
      totalScore,
      breakdown: {
        coreKeywords: { found: foundKeywords.slice(0, 4), missing: missingKeywords.slice(0, 4), score: Math.round(matchRatio * 100) },
        secondaryKeywords: { found: foundKeywords.slice(4, 8), missing: missingKeywords.slice(4, 8), score: Math.round(matchRatio * 100) },
        tertiaryKeywords: { found: foundKeywords.slice(8, 12), missing: missingKeywords.slice(8, 12), score: Math.round(matchRatio * 100) },
        bonusKeywords: { found: [], missing: [], score: 0 },
        actionVerbs: { found: [], missing: [], score: 0 }
      }
    };
  }

  private static analyzeContent(resumeText: string, roleKeywords: string[], experienceLevel: string) {
    let score = 0;
    
    // Check for quantified achievements
    const achievementPatterns = [
      /\d+%/g, // Percentage improvements
      /\$\d+/g, // Dollar amounts
      /\d+\+?\s*(?:users|customers|clients|projects)/gi, // User/customer counts
      /increased|decreased|improved|reduced|optimized/gi // Action words
    ];
    
    achievementPatterns.forEach(pattern => {
      if (pattern.test(resumeText)) score += 15;
    });

    // Check for technical depth
    const technicalPatterns = [
      /algorithm|architecture|framework|protocol|api|database|cloud|security/gi
    ];
    
    technicalPatterns.forEach(pattern => {
      if (pattern.test(resumeText)) score += 10;
    });

    // Experience level adjustments
    switch (experienceLevel.toLowerCase()) {
      case 'student/fresher':
        score = Math.min(score, 60);
        break;
      case 'entry':
        score = Math.min(score, 70);
        break;
      case 'mid':
        score = Math.min(score, 80);
        break;
      case 'senior':
        score = Math.min(score, 90);
        break;
      case 'executive':
        score = Math.min(score, 100);
        break;
    }

    return { score: Math.min(100, Math.max(20, score)) };
  }

  private static analyzeStructure(resumeText: string) {
    let score = 20; // Base score
    
    // Check for proper sections
    const sections = ['experience', 'education', 'skills', 'projects', 'achievements'];
    sections.forEach(section => {
      if (resumeText.toLowerCase().includes(section)) score += 10;
    });

    // Check for bullet points
    if (resumeText.includes('•') || resumeText.includes('-')) score += 10;
    
    // Check for dates
    if (/\d{4}/.test(resumeText)) score += 10;

    return { score: Math.min(100, score) };
  }

  private static analyzeAchievements(resumeText: string) {
    let score = 20; // Base score
    
    // Look for quantified achievements
    const quantifiedPatterns = [
      /\d+%/g,
      /\$\d+/g,
      /\d+\+?\s*(?:users|customers|clients|projects)/gi
    ];
    
    quantifiedPatterns.forEach(pattern => {
      const matches = resumeText.match(pattern);
      if (matches) score += Math.min(20, matches.length * 5);
    });

    return { score: Math.min(100, score) };
  }

  private static analyzeIndustryFit(normalizedText: string, role: string, industry: string) {
    let score = 30; // Base score
    
    // Role-specific keywords boost score
    if (industry === 'Tech') {
      const techKeywords = ['software', 'technology', 'digital', 'system', 'application', 'platform'];
      techKeywords.forEach(keyword => {
        if (normalizedText.includes(keyword)) score += 10;
      });
    }

    return { score: Math.min(100, score) };
  }

  private static analyzeFormattingAndStructure(resumeText: string) {
    let score = 20; // Base score
    
    // Check for proper formatting
    if (resumeText.length > 500) score += 20; // Sufficient content
    if (resumeText.includes('\n\n')) score += 15; // Proper spacing
    if (resumeText.includes('•') || resumeText.includes('-')) score += 15; // Bullet points
    if (/\d{4}/.test(resumeText)) score += 15; // Dates present
    if (resumeText.includes('@') && resumeText.includes('.')) score += 15; // Contact info

    return { score: Math.min(100, score) };
  }

  private static analyzeTechnicalParsingReadiness(resumeText: string) {
    let score = 20; // Base score
    
    // Check for ATS-friendly elements
    if (!/[^\x00-\x7F]/.test(resumeText)) score += 20; // No special characters
    if (resumeText.length < 10000) score += 20; // Reasonable length
    if (resumeText.includes(' ') && resumeText.includes('\n')) score += 20; // Proper spacing
    if (!/http[s]?:\/\/[^\s]+/.test(resumeText)) score += 20; // No URLs (can cause parsing issues)

    return { score: Math.min(100, score) };
  }

  private static calculateOverallScore(scores: {
    keywordScore: number;
    contentScore: number;
    structureScore: number;
    achievementScore: number;
    industryFitScore: number;
    formattingScore: number;
    technicalParsingScore: number;
    experienceLevel: string;
  }) {
    // 5-factor scoring system with adjusted weights
    const weights = {
      keywordScore: 0.25,        // 25% - Keyword Optimization
      contentScore: 0.25,        // 25% - Content Quality & Relevance
      formattingScore: 0.20,     // 20% - Formatting & Structure
      technicalParsingScore: 0.15, // 15% - Technical Parsing Readiness
      industryFitScore: 0.15     // 15% - Overall Strength & Relevance
    };

    const overallScore = 
      scores.keywordScore * weights.keywordScore +
      scores.contentScore * weights.contentScore +
      scores.formattingScore * weights.formattingScore +
      scores.technicalParsingScore * weights.technicalParsingScore +
      scores.industryFitScore * weights.industryFitScore;

    return Math.max(0, Math.min(100, overallScore));
  }

  private static generateRecommendations(
    keywordAnalysis: any,
    contentAnalysis: any,
    structureAnalysis: any,
    achievementAnalysis: any,
    formattingAnalysis: any,
    technicalParsingAnalysis: any,
    roleKeywords: string[],
    experienceLevel: string
  ): string[] {
    const recommendations: string[] = [];

    // Keyword recommendations
    if (keywordAnalysis.breakdown.coreKeywords.missing.length > 0) {
      recommendations.push(`Add core keywords: ${keywordAnalysis.breakdown.coreKeywords.missing.slice(0, 3).join(', ')}`);
    }

    // Content recommendations
    if (contentAnalysis.score < 60) {
      recommendations.push('Include more quantified achievements with specific numbers and metrics');
      recommendations.push('Add technical depth and industry-specific terminology');
    }

    // Structure recommendations
    if (structureAnalysis.score < 60) {
      recommendations.push('Ensure proper section organization (Experience, Education, Skills)');
      recommendations.push('Use bullet points for better readability');
    }

    // Formatting recommendations
    if (formattingAnalysis.score < 60) {
      recommendations.push('Maintain consistent formatting and spacing');
      recommendations.push('Include contact information and professional summary');
    }

    // Experience level specific recommendations
    if (experienceLevel.toLowerCase() === 'student/fresher') {
      recommendations.push('Highlight academic projects, internships, and relevant coursework');
      recommendations.push('Include certifications and online learning achievements');
    }

    return recommendations.slice(0, 6); // Limit to 6 recommendations
  }

  private static performGenericAnalysis(resumeText: string, role: string, industry: string): SmartAnalysisResult {
    // Fallback analysis when role-specific data isn't available
    const normalizedText = resumeText.toLowerCase();
    
    const genericKeywords = ['technology', 'software', 'development', 'analysis', 'management', 'communication'];
    const foundKeywords = genericKeywords.filter(keyword => normalizedText.includes(keyword));
    
    const keywordScore = Math.round((foundKeywords.length / genericKeywords.length) * 100);
    const contentScore = 50; // Generic content score
    const structureScore = 60; // Generic structure score
    const achievementScore = 40; // Generic achievement score
    const industryFitScore = 50; // Generic industry fit
    const formattingScore = 60; // Generic formatting
    const technicalParsingScore = 70; // Generic technical parsing

    const overallScore = Math.round(
      keywordScore * 0.25 +
      contentScore * 0.25 +
      formattingScore * 0.20 +
      technicalParsingScore * 0.15 +
      industryFitScore * 0.15
    );

    return {
      overallScore,
      keywordScore,
      contentScore,
      structureScore,
      achievementScore,
      industryFitScore,
      formattingScore,
      technicalParsingScore,
      detailedBreakdown: {
        coreKeywords: { found: foundKeywords, missing: [], score: keywordScore },
        secondaryKeywords: { found: [], missing: [], score: 0 },
        tertiaryKeywords: { found: [], missing: [], score: 0 },
        bonusKeywords: { found: [], missing: [], score: 0 },
        actionVerbs: { found: [], missing: [], score: 0 }
      },
      recommendations: [
        'Consider adding more industry-specific keywords',
        'Include quantified achievements and metrics',
        'Ensure proper resume structure and formatting'
      ],
      dataSource: 'GENERIC'
    };
  }
}
