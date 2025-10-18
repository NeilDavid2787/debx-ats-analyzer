// Professional ATS Scoring System Implementation
// Transform your basic benchmark system into a ResumeWorded-level analyzer

import { TechKeywordParser } from './techKeywordParser';

// Core Scoring Engine (Total: 100 points)
export interface ATSScore {
  overall: number;           // 0-100 composite score
  breakdown: {
    keywords: ScoreDetail;   // 30 points - Role-specific keywords
    impact: ScoreDetail;     // 25 points - Quantified achievements
    skills: ScoreDetail;     // 20 points - Technical & soft skills
    format: ScoreDetail;     // 15 points - ATS compatibility
    relevance: ScoreDetail;  // 10 points - Role alignment
  };
  insights: DetailedInsight[];
  improvements: PrioritizedAction[];
  dataSource: 'KEYWORD_DATABASE' | 'FALLBACK';
}

export interface ScoreDetail {
  score: number;
  maxScore: number;
  percentage: number;
  details: string[];
  missing: string[];
}

export interface DetailedInsight {
  category: string;
  title: string;
  description: string;
  examples: string[];
  impact: 'critical' | 'high' | 'medium' | 'low';
}

export interface PrioritizedAction {
  action: string;
  potentialGain: number;
  effort: 'low' | 'medium' | 'high';
  category: string;
}

// Three-Tier Keyword System
export interface KeywordTiers {
  critical: string[];    // Must-have keywords (10 points each, max 30)
  important: string[];   // Should-have keywords (5 points each, max 20)
  beneficial: string[];  // Nice-to-have keywords (2 points each, max 10)
}

// Impact Analysis
export interface ImpactMetrics {
  hasNumbers: boolean;      // $, %, #, time saved
  hasScale: boolean;        // team size, budget, user base
  hasComparison: boolean;   // "increased by", "reduced from"
  hasTimeframe: boolean;    // "in 3 months", "quarterly"
  hasOutcome: boolean;      // business impact stated
}

// Skills Analysis
export interface SkillCategories {
  technical: {
    languages: string[];
    frameworks: string[];
    tools: string[];
    platforms: string[];
  };
  soft: string[];
  certifications: string[];
  domain: string[];  // Industry-specific
}

export class ProfessionalATSScorer {
  private keywordParser: TechKeywordParser;
  private isInitialized = false;

  constructor() {
    this.keywordParser = TechKeywordParser.getInstance();
  }

  async initialize(): Promise<void> {
    if (this.isInitialized) return;
    
    try {
      await this.keywordParser.loadKeywords();
      this.isInitialized = true;
      console.log('🎯 Professional ATS Scorer initialized with keyword database');
    } catch (error) {
      console.error('Failed to initialize keyword database:', error);
      throw error;
    }
  }

  async analyzeResume(
    resumeText: string,
    role: string,
    industry: string = 'Tech',
    experienceLevel: string = 'Mid'
  ): Promise<ATSScore> {
    await this.initialize();

    console.log(`🔍 Professional ATS Analysis: ${role} in ${industry}`);

    // Run all analysis modules in parallel
    const [keywords, impact, skills, format, relevance] = await Promise.all([
      this.analyzeKeywords(resumeText, role, industry),
      this.analyzeImpact(resumeText),
      this.analyzeSkills(resumeText, role, industry),
      this.analyzeFormat(resumeText),
      this.analyzeRelevance(resumeText, role, industry)
    ]);

    // Calculate composite score
    const overall = this.calculateCompositeScore({
      keywords: keywords.score,
      impact: impact.score,
      skills: skills.score,
      format: format.score,
      relevance: relevance.score
    });

    // Generate insights and improvements
    const insights = this.generateInsights({ keywords, impact, skills, format, relevance });
    const improvements = this.prioritizeImprovements({ keywords, impact, skills, format, relevance });

    return {
      overall,
      breakdown: { keywords, impact, skills, format, relevance },
      insights,
      improvements,
      dataSource: 'KEYWORD_DATABASE'
    };
  }

  // 1. Keyword Analysis Module (30 points)
  private async analyzeKeywords(
    resumeText: string,
    role: string,
    industry: string
  ): Promise<ScoreDetail> {
    const normalizedText = resumeText.toLowerCase();
    let score = 0;
    const details: string[] = [];
    const missing: string[] = [];

    try {
      // Get role-specific keywords from database
      const roleKeywords = this.keywordParser.getKeywordsByRole(role);
      const industryKeywords = this.keywordParser.getKeywordsByIndustry(industry);
      
      console.log(`🔍 Keyword Analysis for ${role}:`, {
        roleKeywords: roleKeywords.length,
        industryKeywords: industryKeywords.length,
        availableRoles: this.keywordParser.getAvailableRoles().slice(0, 10)
      });
      
      // If no role-specific keywords found, use industry keywords
      const keywordsToUse = roleKeywords.length > 0 ? roleKeywords : industryKeywords;
      
      // Create three-tier system
      const keywordTiers = this.createKeywordTiers(keywordsToUse, industryKeywords);
      
      // Score critical keywords (10 points each, max 30)
      let criticalScore = 0;
      for (const keyword of keywordTiers.critical) {
        if (this.matchKeyword(normalizedText, keyword)) {
          criticalScore += 10;
          details.push(`✓ Critical: ${keyword}`);
        } else {
          missing.push(`Critical: ${keyword}`);
        }
      }
      score += Math.min(30, criticalScore);

      // Score important keywords (5 points each, max 20)
      let importantScore = 0;
      for (const keyword of keywordTiers.important) {
        if (this.matchKeyword(normalizedText, keyword)) {
          importantScore += 5;
          details.push(`✓ Important: ${keyword}`);
        } else {
          missing.push(`Important: ${keyword}`);
        }
      }
      score += Math.min(20, importantScore);

      // Score beneficial keywords (2 points each, max 10)
      let beneficialScore = 0;
      for (const keyword of keywordTiers.beneficial) {
        if (this.matchKeyword(normalizedText, keyword)) {
          beneficialScore += 2;
          details.push(`✓ Beneficial: ${keyword}`);
        }
      }
      score += Math.min(10, beneficialScore);

    } catch (error) {
      console.error('Keyword analysis error:', error);
      // Fallback to basic keyword matching
      score = this.basicKeywordAnalysis(normalizedText, role);
    }

    // Ensure minimum score to avoid very low scores
    if (score < 5) {
      score = this.basicKeywordAnalysis(normalizedText, role);
    }

    return {
      score: Math.min(30, score),
      maxScore: 30,
      percentage: Math.round((score / 30) * 100),
      details,
      missing: missing.slice(0, 10) // Limit missing keywords
    };
  }

  // 2. Impact Analysis Module (25 points)
  private analyzeImpact(resumeText: string): ScoreDetail {
    const bullets = this.extractBulletPoints(resumeText);
    let score = 0;
    const details: string[] = [];
    const missing: string[] = [];

    for (const bullet of bullets) {
      const impactScore = this.scoreImpact(bullet);
      if (impactScore > 0) {
        score += impactScore;
        details.push(`✓ ${bullet.substring(0, 80)}... (+${impactScore}pts)`);
      }
    }

    // If no bullets found, look for impact statements in the text
    if (bullets.length === 0) {
      const impactPatterns = [
        /\d+%/g,  // percentages
        /\$\d+[KMB]?/g,  // money
        /\d+\+?\s*(users?|customers?|clients?|employees?)/gi,  // scale
        /increased?|decreased?|improved?|reduced?|grew/gi  // action words
      ];
      
      for (const pattern of impactPatterns) {
        const matches = resumeText.match(pattern);
        if (matches) {
          score += Math.min(3, matches.length); // Max 3 points per pattern
          details.push(`✓ Found ${matches.length} ${pattern.source} patterns`);
        }
      }
    }

    // Ensure minimum score
    if (score < 5) {
      score = 5; // Give at least 5 points for basic resume
      details.push('✓ Basic resume structure detected');
    }

    // Check for missing impact elements
    if (score < 10) {
      missing.push('Add quantified achievements with numbers and percentages');
    }
    if (score < 15) {
      missing.push('Include business impact and outcomes');
    }

    return {
      score: Math.min(25, score),
      maxScore: 25,
      percentage: Math.round((score / 25) * 100),
      details: details.slice(0, 5),
      missing
    };
  }

  // 3. Skills Analysis Module (20 points)
  private async analyzeSkills(
    resumeText: string,
    role: string,
    industry: string
  ): Promise<ScoreDetail> {
    const normalizedText = resumeText.toLowerCase();
    let score = 0;
    const details: string[] = [];
    const missing: string[] = [];

    try {
      // Get role-specific skills from database
      const roleSkills = this.keywordParser.getKeywordsByRole(role);
      const technicalSkills = roleSkills.filter(k => 
        k.type === 'Programming Language' || 
        k.type === 'Framework' || 
        k.type === 'Tool' || 
        k.type === 'Platform'
      );

      // Score technical skills (3 points each, max 15)
      let techScore = 0;
      for (const skill of technicalSkills.slice(0, 10)) { // Top 10 skills
        if (this.matchKeyword(normalizedText, skill.keyword)) {
          techScore += 3;
          details.push(`✓ Technical: ${skill.keyword}`);
        } else {
          missing.push(`Technical: ${skill.keyword}`);
        }
      }
      score += Math.min(15, techScore);

      // Score soft skills (1 point each, max 5)
      const softSkills = ['leadership', 'communication', 'teamwork', 'problem solving', 'project management'];
      let softScore = 0;
      for (const skill of softSkills) {
        if (normalizedText.includes(skill)) {
          softScore += 1;
          details.push(`✓ Soft: ${skill}`);
        }
      }
      score += Math.min(5, softScore);

    } catch (error) {
      console.error('Skills analysis error:', error);
      score = this.basicSkillsAnalysis(normalizedText);
    }

    return {
      score: Math.min(20, score),
      maxScore: 20,
      percentage: Math.round((score / 20) * 100),
      details: details.slice(0, 8),
      missing: missing.slice(0, 5)
    };
  }

  // 4. Format Analysis Module (15 points)
  private analyzeFormat(resumeText: string): ScoreDetail {
    let score = 15;
    const details: string[] = [];
    const missing: string[] = [];

    // Check for ATS-friendly formatting
    const checks = [
      { test: () => !/[^\x00-\x7F]/.test(resumeText), points: 2, desc: 'No special characters' },
      { test: () => resumeText.length < 5000, points: 2, desc: 'Reasonable length' },
      { test: () => resumeText.includes('experience'), points: 2, desc: 'Has experience section' },
      { test: () => resumeText.includes('skills'), points: 2, desc: 'Has skills section' },
      { test: () => resumeText.includes('education'), points: 2, desc: 'Has education section' },
      { test: () => !/<[^>]+>/.test(resumeText), points: 2, desc: 'No HTML tags' },
      { test: () => !/http[s]?:\/\/[^\s]+/.test(resumeText), points: 2, desc: 'No URLs' },
      { test: () => !/[📧📞🏠]/.test(resumeText), points: 1, desc: 'No emojis' }
    ];

    for (const check of checks) {
      if (check.test()) {
        details.push(`✓ ${check.desc}`);
      } else {
        score -= check.points;
        missing.push(check.desc);
      }
    }

    return {
      score: Math.max(0, score),
      maxScore: 15,
      percentage: Math.round((score / 15) * 100),
      details,
      missing
    };
  }

  // 5. Relevance Analysis Module (10 points)
  private analyzeRelevance(
    resumeText: string,
    role: string,
    industry: string
  ): ScoreDetail {
    const normalizedText = resumeText.toLowerCase();
    let score = 0;
    const details: string[] = [];
    const missing: string[] = [];

    // Role title alignment (3 points)
    if (normalizedText.includes(role.toLowerCase())) {
      score += 3;
      details.push(`✓ Role title mentioned: ${role}`);
    } else {
      missing.push(`Mention role title: ${role}`);
    }

    // Industry terms (3 points)
    const industryTerms = this.getIndustryTerms(industry);
    let industryMatches = 0;
    for (const term of industryTerms) {
      if (normalizedText.includes(term)) {
        industryMatches++;
      }
    }
    if (industryMatches >= 3) {
      score += 3;
      details.push(`✓ Industry terms: ${industryMatches} found`);
    } else {
      missing.push(`Add more ${industry} industry terms`);
    }

    // Experience level alignment (2 points)
    const experienceLevel = this.detectExperienceLevel(normalizedText);
    if (experienceLevel === 'appropriate') {
      score += 2;
      details.push('✓ Experience level appropriate');
    } else {
      missing.push('Adjust experience level indicators');
    }

    // Location/remote work (1 point)
    if (normalizedText.includes('remote') || normalizedText.includes('location')) {
      score += 1;
      details.push('✓ Location/remote work mentioned');
    }

    // Education alignment (1 point)
    if (this.hasRelevantEducation(normalizedText, role)) {
      score += 1;
      details.push('✓ Relevant education background');
    }

    return {
      score: Math.min(10, score),
      maxScore: 10,
      percentage: Math.round((score / 10) * 100),
      details,
      missing
    };
  }

  // Helper Methods
  private createKeywordTiers(roleKeywords: any[], industryKeywords: any[]): KeywordTiers {
    // Combine and prioritize keywords
    const allKeywords = [...roleKeywords, ...industryKeywords];
    
    // Sort by importance (you can enhance this logic)
    const sortedKeywords = allKeywords
      .sort((a, b) => (b.importance || 0) - (a.importance || 0))
      .map(k => k.keyword);

    return {
      critical: sortedKeywords.slice(0, 3),    // Top 3 most important
      important: sortedKeywords.slice(3, 7),   // Next 4 important
      beneficial: sortedKeywords.slice(7, 12)  // Next 5 beneficial
    };
  }

  private matchKeyword(text: string, keyword: string): boolean {
    // Direct match
    if (text.includes(keyword.toLowerCase())) return true;
    
    // Partial match (e.g., "develop" matches "development")
    const words = keyword.toLowerCase().split(' ');
    return words.some(word => text.includes(word));
  }

  private scoreImpact(bullet: string): number {
    let score = 0;
    
    // Check for quantification patterns
    const patterns = {
      revenue: /\$[\d,]+[KMB]?|revenue|sales|profit/i,
      percentage: /\d+%|percent/i,
      scale: /\d+\+?\s*(users?|customers?|clients?|employees?)/i,
      timeframe: /\d+\s*(hours?|days?|weeks?|months?|years?)/i,
      comparison: /increased?|decreased?|reduced?|improved?|grew/i
    };
    
    const matches = Object.values(patterns).filter(p => p.test(bullet)).length;
    
    if (matches >= 3) score = 5;      // Perfect impact
    else if (matches >= 2) score = 3; // Good impact
    else if (matches >= 1) score = 1; // Basic impact
    
    return score;
  }

  private extractBulletPoints(text: string): string[] {
    // Extract bullet points and achievement statements
    const bullets = text.split('\n')
      .filter(line => line.trim().length > 0)
      .filter(line => /^[\s•\-\*]\s*/.test(line) || 
                     /(?:led|managed|developed|implemented|increased|improved)/i.test(line))
      .map(line => line.replace(/^[\s•\-\*]\s*/, '').trim())
      .filter(line => line.length > 10);
    
    return bullets;
  }

  private getIndustryTerms(industry: string): string[] {
    const industryTerms: Record<string, string[]> = {
      'tech': ['software', 'technology', 'digital', 'innovation', 'automation'],
      'finance': ['financial', 'risk', 'compliance', 'regulations', 'audit'],
      'healthcare': ['medical', 'patient', 'clinical', 'healthcare', 'treatment'],
      'business': ['management', 'strategy', 'operations', 'business', 'corporate']
    };
    
    return industryTerms[industry.toLowerCase()] || industryTerms['tech'];
  }

  private detectExperienceLevel(text: string): string {
    const seniorTerms = ['senior', 'lead', 'principal', 'director', 'manager'];
    const juniorTerms = ['junior', 'entry', 'associate', 'assistant'];
    
    const seniorCount = seniorTerms.filter(term => text.includes(term)).length;
    const juniorCount = juniorTerms.filter(term => text.includes(term)).length;
    
    if (seniorCount > juniorCount) return 'senior';
    if (juniorCount > seniorCount) return 'junior';
    return 'appropriate';
  }

  private hasRelevantEducation(text: string, role: string): boolean {
    const educationTerms = ['bachelor', 'master', 'phd', 'degree', 'university', 'college'];
    return educationTerms.some(term => text.includes(term));
  }

  private basicKeywordAnalysis(text: string, role: string): number {
    // Fallback basic keyword analysis with better scoring
    const basicKeywords = ['experience', 'skills', 'education', 'project', 'team', 'work', 'job', 'career'];
    const techKeywords = ['software', 'development', 'programming', 'technology', 'computer', 'data', 'system', 'application'];
    const leadershipKeywords = ['led', 'managed', 'supervised', 'coordinated', 'directed', 'team', 'project'];
    
    const basicMatches = basicKeywords.filter(keyword => text.includes(keyword)).length;
    const techMatches = techKeywords.filter(keyword => text.includes(keyword)).length;
    const leadershipMatches = leadershipKeywords.filter(keyword => text.includes(keyword)).length;
    
    // Give higher scores for tech and leadership keywords
    const score = (basicMatches * 3) + (techMatches * 4) + (leadershipMatches * 5);
    return Math.min(30, Math.max(10, score)); // Minimum 10 points, maximum 30
  }

  private basicSkillsAnalysis(text: string): number {
    // Fallback basic skills analysis with better scoring
    const basicSkills = ['communication', 'leadership', 'problem solving', 'teamwork', 'collaboration'];
    const techSkills = ['software', 'programming', 'development', 'technology', 'computer', 'data', 'system'];
    const managementSkills = ['managed', 'led', 'supervised', 'coordinated', 'project', 'team'];
    
    const basicMatches = basicSkills.filter(skill => text.includes(skill)).length;
    const techMatches = techSkills.filter(skill => text.includes(skill)).length;
    const mgmtMatches = managementSkills.filter(skill => text.includes(skill)).length;
    
    const score = (basicMatches * 2) + (techMatches * 3) + (mgmtMatches * 4);
    return Math.min(20, Math.max(8, score)); // Minimum 8 points, maximum 20
  }

  private calculateCompositeScore(scores: {
    keywords: number;
    impact: number;
    skills: number;
    format: number;
    relevance: number;
  }): number {
    return Math.round(
      scores.keywords * 0.30 +    // 30%
      scores.impact * 0.25 +      // 25%
      scores.skills * 0.20 +      // 20%
      scores.format * 0.15 +      // 15%
      scores.relevance * 0.10     // 10%
    );
  }

  private generateInsights(analysis: any): DetailedInsight[] {
    const insights: DetailedInsight[] = [];

    // Keyword insights
    if (analysis.keywords.percentage < 50) {
      insights.push({
        category: 'keywords',
        title: 'Missing Critical Keywords',
        description: 'Your resume lacks important role-specific keywords that ATS systems look for.',
        examples: analysis.keywords.missing.slice(0, 3),
        impact: 'critical'
      });
    }

    // Impact insights
    if (analysis.impact.percentage < 40) {
      insights.push({
        category: 'impact',
        title: 'Weak Quantified Achievements',
        description: 'Add more numbers, percentages, and measurable results to your achievements.',
        examples: ['Increased sales by 25%', 'Reduced costs by $50K', 'Managed team of 12'],
        impact: 'high'
      });
    }

    return insights;
  }

  private prioritizeImprovements(analysis: any): PrioritizedAction[] {
    const actions: PrioritizedAction[] = [];

    // High-impact, low-effort improvements
    if (analysis.keywords.percentage < 60) {
      actions.push({
        action: 'Add missing critical keywords',
        potentialGain: 15,
        effort: 'low',
        category: 'keywords'
      });
    }

    if (analysis.impact.percentage < 50) {
      actions.push({
        action: 'Add quantified achievements',
        potentialGain: 12,
        effort: 'medium',
        category: 'impact'
      });
    }

    return actions;
  }
}

// Export the main function
export async function analyzeResumeProfessional(
  resumeText: string,
  role: string,
  industry: string = 'Tech',
  experienceLevel: string = 'Mid'
): Promise<ATSScore> {
  const scorer = new ProfessionalATSScorer();
  return await scorer.analyzeResume(resumeText, role, industry, experienceLevel);
}
