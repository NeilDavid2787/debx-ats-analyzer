import { ONETAPIIntegration } from './onetAPIIntegration';
import { getRealKeywordsForRole, hasRealKeywords, RealKeywordData } from '../data/realKeywordDatabase';

export interface ATSAnalysisResult {
  overallScore: number;
  keywordScore: number;
  actionVerbScore: number;
  structureScore: number;
  contentScore: number;
  feedback: string[];
  keywordsFound: string[];
  keywordsMissing: string[];
  actionVerbsFound: string[];
  recommendations: string[];
  dataSource: 'REAL_KEYWORD_DATABASE' | 'ONET_API' | 'GENERIC' | 'BASIC_FALLBACK';
}

export interface ResumeContent {
  text: string;
  wordCount: number;
  hasContactInfo: boolean;
  hasExperience: boolean;
  hasEducation: boolean;
  hasSkills: boolean;
  hasSummary: boolean;
  hasQuantifiableResults: boolean;
}

export class EnhancedATSScoring {
  private static readonly KEYWORD_WEIGHT = 0.4;
  private static readonly ACTION_VERB_WEIGHT = 0.25;
  private static readonly STRUCTURE_WEIGHT = 0.2;
  private static readonly CONTENT_WEIGHT = 0.15;

  static async analyzeResume(
    resumeText: string,
    industry: string,
    role: string,
    experienceLevel: string
  ): Promise<ATSAnalysisResult> {
    try {
      console.log(`🔍 Analyzing resume for ${role} in ${industry} (${experienceLevel})`);
      
      let keywords: string[] = [];
      let actionVerbs: string[] = [];
      let dataSource: 'REAL_KEYWORD_DATABASE' | 'ONET_API' | 'GENERIC' | 'BASIC_FALLBACK' = 'BASIC_FALLBACK';
      
      // 🎯 PRIORITY 1: Check your REAL keyword database first
      const realKeywords = getRealKeywordsForRole(role);
      if (realKeywords) {
        console.log(`✅ Found ${realKeywords.keywords.length} keywords in your REAL database for "${role}"`);
        keywords = realKeywords.keywords;
        actionVerbs = realKeywords.actionVerbs;
        dataSource = 'REAL_KEYWORD_DATABASE';
      } else {
        console.log(`🔍 No real keywords found for "${role}", trying O*NET API...`);
        
        // 🎯 PRIORITY 2: O*NET API fallback
        const onetData = await ONETAPIIntegration.smartRoleMatch(role, industry);
        if (onetData && onetData.confidence > 0.5) {
          console.log(`✅ O*NET fallback successful for "${role}" (Confidence: ${(onetData.confidence * 100).toFixed(1)}%)`);
          keywords = onetData.keywords;
          actionVerbs = onetData.actionVerbs;
          dataSource = 'ONET_API';
        } else {
          console.log(`⚠️ O*NET fallback failed for "${role}", using generic keywords`);
          keywords = this.getGenericIndustryKeywords(industry);
          actionVerbs = this.getGenericActionVerbs();
          dataSource = 'GENERIC';
        }
      }
      
      // Perform the actual ATS analysis
      const analysis = this.performATSAnalysis(resumeText, keywords, actionVerbs);
      
      // Generate enhanced feedback based on data source
      const feedback = this.generateEnhancedFeedback(analysis, role, dataSource);
      
      // Find missing keywords and action verbs
      const keywordsFound = this.findKeywordsInResume(resumeText, keywords);
      const keywordsMissing = this.findMissingKeywords(keywords, keywordsFound);
      const actionVerbsFound = this.findActionVerbsInResume(resumeText, actionVerbs);
      
      // Generate recommendations
      const recommendations = this.generateRecommendations(
        keywordsMissing, 
        actionVerbsFound, 
        analysis, 
        dataSource
      );
      
      return {
        overallScore: analysis.overallScore,
        keywordScore: analysis.keywordScore,
        actionVerbScore: analysis.actionVerbScore,
        structureScore: analysis.structureScore,
        contentScore: analysis.contentScore,
        feedback,
        keywordsFound,
        keywordsMissing,
        actionVerbsFound,
        recommendations,
        dataSource
      };
      
    } catch (error) {
      console.error('❌ Error in enhanced ATS analysis:', error);
      
      // Fallback to basic analysis
      return this.performBasicAnalysis(resumeText, industry, role, experienceLevel);
    }
  }

  private static extractResumeContent(resumeText: string): ResumeContent {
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

  /**
   * Find keywords in resume text
   */
  private static findKeywordsInResume(resumeText: string, keywords: string[]): string[] {
    const found: string[] = [];
    const normalizedResume = resumeText.toLowerCase();
    
    keywords.forEach(keyword => {
      if (normalizedResume.includes(keyword.toLowerCase())) {
        found.push(keyword);
      }
    });
    
    return found;
  }

  /**
   * Find missing keywords
   */
  private static findMissingKeywords(allKeywords: string[], foundKeywords: string[]): string[] {
    const foundSet = new Set(foundKeywords.map(k => k.toLowerCase()));
    return allKeywords.filter(keyword => !foundSet.has(keyword.toLowerCase()));
  }

  /**
   * Find action verbs in resume text
   */
  private static findActionVerbsInResume(resumeText: string, actionVerbs: string[]): string[] {
    const found: string[] = [];
    const normalizedResume = resumeText.toLowerCase();
    
    actionVerbs.forEach(verb => {
      if (normalizedResume.includes(verb.toLowerCase())) {
        found.push(verb);
      }
    });
    
    return found;
  }

  /**
   * Generate recommendations based on scores
   */
  private static generateRecommendations(
    missingKeywords: string[],
    foundActionVerbs: string[],
    analysis: { overallScore: number; keywordScore: number; actionVerbScore: number; structureScore: number; contentScore: number },
    dataSource: 'REAL_KEYWORD_DATABASE' | 'ONET_API' | 'GENERIC' | 'BASIC_FALLBACK'
  ): string[] {
    const recommendations: string[] = [];

    if (missingKeywords.length > 0) {
      recommendations.push(`🔑 Add these keywords: ${missingKeywords.slice(0, 5).join(', ')}`);
    }

    if (analysis.actionVerbScore < 70) {
      recommendations.push(`🚀 Include more action verbs in your experience descriptions`);
    }

    if (analysis.structureScore < 70) {
      recommendations.push(`📋 Organize resume into clear sections with consistent formatting`);
    }

    if (analysis.contentScore < 70) {
      recommendations.push(`📊 Quantify achievements with specific numbers and metrics`);
    }

    if (dataSource === 'REAL_KEYWORD_DATABASE') {
      recommendations.push(`💡 You're using the most comprehensive keyword database available`);
    } else if (dataSource === 'ONET_API') {
      recommendations.push(`💡 Consider adding more role-specific keywords for better ATS optimization`);
    }

    return recommendations;
  }

  // Get role data for a specific industry and role
  private static getRoleData(industry: string, role: string): any {
    // This method is no longer needed since we're using the real keyword database
    return null;
  }

  // Calculate keyword score
  private static calculateKeywordScore(resumeText: string, keywords: string[]): number {
    if (!keywords || keywords.length === 0) return 0;
    
    const foundKeywords = this.findKeywordsInResume(resumeText, keywords);
    let matchPercentage = (foundKeywords.length / keywords.length) * 100;
    
    // Bonus for having a good number of keywords
    if (foundKeywords.length >= 10) matchPercentage += 10;
    if (foundKeywords.length >= 20) matchPercentage += 10;
    
    return Math.min(100, Math.round(matchPercentage));
  }

  // Calculate action verb score
  private static calculateActionVerbScore(resumeText: string, actionVerbs: string[]): number {
    if (!actionVerbs || actionVerbs.length === 0) return 0;
    
    const foundVerbs = this.findActionVerbsInResume(resumeText, actionVerbs);
    let matchPercentage = (foundVerbs.length / actionVerbs.length) * 100;
    
    // Bonus for having multiple action verbs
    if (foundVerbs.length >= 3) matchPercentage += 10;
    if (foundVerbs.length >= 5) matchPercentage += 10;
    
    return Math.min(100, Math.round(matchPercentage));
  }

  /**
   * Calculate structure score
   */
  private static calculateStructureScore(resumeText: string): number {
    const sections = ['contact', 'summary', 'experience', 'education', 'skills'];
    const lowerText = resumeText.toLowerCase();
    
    let foundSections = 0;
    sections.forEach(section => {
      if (lowerText.includes(section)) {
        foundSections++;
      }
    });
    
    return Math.round((foundSections / sections.length) * 100);
  }

  /**
   * Calculate content score
   */
  private static calculateContentScore(resumeText: string): number {
    let score = 0;
    
    // Check for quantifiable achievements
    const quantifiablePatterns = [
      /\d+%/g,  // Percentages
      /\d+x/g,  // Multipliers
      /\$\d+/g, // Dollar amounts
      /\d+%/g,  // Percentages
      /\d+ users/g, // User counts
      /\d+ team members/g, // Team sizes
    ];
    
    const hasQuantifiableAchievements = quantifiablePatterns.some(pattern => pattern.test(resumeText));
    if (hasQuantifiableAchievements) score += 40;
    
    // Check resume length (not too short, not too long)
    const wordCount = resumeText.split(/\s+/).length;
    if (wordCount >= 200 && wordCount <= 800) score += 30;
    else if (wordCount >= 150 && wordCount <= 1000) score += 20;
    
    // Check for professional language
    const professionalTerms = ['developed', 'implemented', 'managed', 'led', 'achieved', 'improved'];
    const hasProfessionalLanguage = professionalTerms.some(term => 
      resumeText.toLowerCase().includes(term)
    );
    if (hasProfessionalLanguage) score += 30;
    
    return Math.min(100, score);
  }

  private static generateDetailedFeedback(
    resumeText: string,
    content: ResumeContent,
    roleData: any, // Changed from ATSRole to any
    keywordScore: number,
    actionVerbScore: number,
    structureScore: number,
    contentScore: number
  ) {
    const text = resumeText.toLowerCase();
    const feedback = {
      keywordMatches: [] as string[],
      missingKeywords: [] as string[],
      actionVerbMatches: [] as string[],
      missingActionVerbs: [] as string[],
      structureIssues: [] as string[],
      contentIssues: [] as string[],
      recommendations: [] as string[]
    };

    // Analyze keywords
    if (roleData) {
      const keywords = roleData.atsKeywords.map((k: string) => k.toLowerCase());
      const actionVerbs = roleData.actionVerbs.map((v: string) => v.toLowerCase());
      
      keywords.forEach((keyword: string) => {
        if (text.includes(keyword)) {
          feedback.keywordMatches.push(keyword);
        } else {
          feedback.missingKeywords.push(keyword);
        }
      });
      
      actionVerbs.forEach((verb: string) => {
        if (text.includes(verb)) {
          feedback.actionVerbMatches.push(verb);
        } else {
          feedback.missingActionVerbs.push(verb);
        }
      });
    }

    // Structure issues
    if (!content.hasContactInfo) {
      feedback.structureIssues.push("Missing contact information");
    }
    if (!content.hasExperience) {
      feedback.structureIssues.push("Missing experience section");
    }
    if (!content.hasEducation) {
      feedback.structureIssues.push("Missing education section");
    }
    if (!content.hasSkills) {
      feedback.structureIssues.push("Missing skills section");
    }
    if (!content.hasSummary) {
      feedback.structureIssues.push("Missing professional summary");
    }

    // Content issues
    if (!content.hasQuantifiableResults) {
      feedback.contentIssues.push("Lack of quantifiable achievements");
    }
    if (content.wordCount < 200) {
      feedback.contentIssues.push("Resume too short - may lack detail");
    } else if (content.wordCount > 800) {
      feedback.contentIssues.push("Resume too long - may lose ATS focus");
    }

    // Generate recommendations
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
    if (content.wordCount < 300) {
      feedback.recommendations.push("Expand resume content to provide more detail");
    }

    return feedback;
  }

  private static hasContactInfo(text: string): boolean {
    const emailRegex = /[\w\.-]+@[\w\.-]+\.\w+/;
    const phoneRegex = /\d{3}[-.]?\d{3}[-.]?\d{4}/;
    return emailRegex.test(text) || phoneRegex.test(text);
  }

  private static hasExperience(text: string): boolean {
    const experienceKeywords = ['experience', 'work', 'employment', 'career', 'professional', 'job'];
    return experienceKeywords.some(keyword => text.includes(keyword));
  }

  private static hasEducation(text: string): boolean {
    const educationKeywords = ['education', 'degree', 'university', 'college', 'school', 'bachelor', 'master', 'phd'];
    return educationKeywords.some(keyword => text.includes(keyword));
  }

  private static hasSkills(text: string): boolean {
    const skillsKeywords = ['skills', 'technologies', 'tools', 'languages', 'competencies', 'expertise'];
    return skillsKeywords.some(keyword => text.includes(keyword));
  }

  private static hasSummary(text: string): boolean {
    const summaryKeywords = ['summary', 'profile', 'objective', 'overview'];
    return summaryKeywords.some(keyword => text.includes(keyword));
  }

  private static hasQuantifiableResults(text: string): boolean {
    const quantifiablePatterns = [
      /\d+%/g,           // Percentages
      /\$\d+/g,          // Dollar amounts
      /\d+\s*(?:users?|customers?|clients?)/gi,  // User counts
      /\d+\s*(?:days?|weeks?|months?|years?)/gi, // Time periods
      /\d+\s*(?:increase|decrease|improvement|reduction)/gi  // Quantified improvements
    ];
    
    return quantifiablePatterns.some(pattern => pattern.test(text));
  }

  /**
   * Get keywords from local database (existing functionality)
   */
  private static getKeywordsFromLocalDatabase(industry: string, role: string): string[] {
    // This would integrate with your existing atsKeywords.ts
    // For now, return empty to trigger O*NET fallback
    return [];
  }

  /**
   * Get action verbs from local database (existing functionality)
   */
  private static getActionVerbsFromLocalDatabase(industry: string, role: string): string[] {
    // This would integrate with your existing atsKeywords.ts
    // For now, return empty to trigger O*NET fallback
    return [];
  }

  /**
   * Get generic industry keywords as last resort
   */
  private static getGenericIndustryKeywords(industry: string): string[] {
    const genericKeywords: { [key: string]: string[] } = {
      'Tech': [
        'technology', 'software', 'development', 'programming', 'coding',
        'database', 'network', 'security', 'cloud', 'ai', 'machine learning',
        'data analysis', 'testing', 'deployment', 'agile', 'scrum'
      ],
      'Healthcare': [
        'patient care', 'medical', 'healthcare', 'clinical', 'treatment',
        'diagnosis', 'patient safety', 'medical records', 'healthcare technology',
        'patient experience', 'quality improvement', 'compliance'
      ],
      'Finance': [
        'financial', 'investment', 'banking', 'risk management', 'compliance',
        'financial analysis', 'portfolio management', 'trading', 'audit',
        'financial planning', 'regulatory', 'market analysis'
      ],
      'Management': [
        'leadership', 'management', 'strategy', 'planning', 'organization',
        'team building', 'project management', 'decision making', 'communication',
        'performance management', 'change management', 'stakeholder management'
      ]
    };

    return genericKeywords[industry] || genericKeywords['Tech'];
  }

  /**
   * Get generic action verbs as last resort
   */
  private static getGenericActionVerbs(): string[] {
    return [
      'developed', 'implemented', 'designed', 'built', 'created',
      'managed', 'led', 'coordinated', 'analyzed', 'researched',
      'improved', 'streamlined', 'automated', 'monitored', 'tested'
    ];
  }

  /**
   * Generate enhanced feedback with O*NET data context
   */
  private static generateEnhancedFeedback(
    analysis: { overallScore: number; keywordScore: number; actionVerbScore: number; structureScore: number; contentScore: number },
    role: string,
    dataSource: 'REAL_KEYWORD_DATABASE' | 'ONET_API' | 'GENERIC' | 'BASIC_FALLBACK'
  ): string[] {
    const feedback: string[] = [];

    // Keyword feedback
    if (analysis.keywordScore < 70) {
      feedback.push(`🔑 Add more role-specific keywords for ${role}`);
    } else {
      feedback.push(`✅ Great keyword optimization for ${role}`);
    }

    // Action verb feedback
    if (analysis.actionVerbScore < 70) {
      feedback.push(`🚀 Include more action verbs to demonstrate impact`);
    } else {
      feedback.push(`✅ Strong action verb usage`);
    }

    // Structure feedback
    if (analysis.structureScore < 70) {
      feedback.push(`📋 Ensure resume has clear sections: Contact, Summary, Experience, Education, Skills`);
    } else {
      feedback.push(`✅ Well-structured resume format`);
    }

    // Content feedback
    if (analysis.contentScore < 70) {
      feedback.push(`📊 Add quantifiable achievements and specific metrics to strengthen impact`);
    } else {
      feedback.push(`✅ Strong content with measurable achievements`);
    }

    // Data source specific feedback
    if (dataSource === 'REAL_KEYWORD_DATABASE') {
      feedback.push(`🎯 Using your comprehensive keyword database for ${role}`);
    } else if (dataSource === 'ONET_API') {
      feedback.push(`🌐 Using O*NET API data for ${role}`);
    } else if (dataSource === 'GENERIC') {
      feedback.push(`⚠️ Using generic industry keywords for ${role}`);
    }

    return feedback;
  }

  // Find missing action verbs
  private static findMissingActionVerbs(actionVerbs: string[], resumeText: string): string[] {
    const foundVerbs = this.findActionVerbsInResume(resumeText, actionVerbs);
    return actionVerbs.filter(verb => !foundVerbs.includes(verb));
  }

  /**
   * Perform basic analysis as fallback
   */
  private static performBasicAnalysis(
    resumeText: string,
    industry: string,
    role: string,
    experienceLevel: string
  ): ATSAnalysisResult {
    // Basic scoring without external APIs
    const genericKeywords = this.getGenericIndustryKeywords(industry);
    const genericActionVerbs = this.getGenericActionVerbs();
    
    const keywordScore = this.calculateKeywordScore(resumeText, genericKeywords);
    const actionVerbScore = this.calculateActionVerbScore(resumeText, genericActionVerbs);
    const structureScore = this.calculateStructureScore(resumeText);
    const contentScore = this.calculateContentScore(resumeText);

    const overallScore = Math.round(
      keywordScore * this.KEYWORD_WEIGHT +
      actionVerbScore * this.ACTION_VERB_WEIGHT +
      structureScore * this.STRUCTURE_WEIGHT +
      contentScore * this.CONTENT_WEIGHT
    );

    return {
      overallScore,
      keywordScore,
      actionVerbScore,
      structureScore,
      contentScore,
      feedback: [
        '⚠️ Using basic analysis due to API unavailability',
        '🔑 Consider adding more industry-specific keywords',
        '🚀 Include action verbs to demonstrate impact',
        '📋 Ensure proper resume structure'
      ],
      keywordsFound: this.findKeywordsInResume(resumeText, genericKeywords),
      keywordsMissing: this.findMissingKeywords(genericKeywords, this.findKeywordsInResume(resumeText, genericKeywords)),
      actionVerbsFound: this.findActionVerbsInResume(resumeText, genericActionVerbs),
      recommendations: this.generateRecommendations(
        this.findMissingKeywords(genericKeywords, this.findKeywordsInResume(resumeText, genericKeywords)),
        this.findActionVerbsInResume(resumeText, genericActionVerbs),
        { overallScore, keywordScore, actionVerbScore, structureScore, contentScore },
        'BASIC_FALLBACK'
      ),
      dataSource: 'BASIC_FALLBACK'
    };
  }

  // Perform the actual ATS analysis
  private static performATSAnalysis(resumeText: string, keywords: string[], actionVerbs: string[]) {
    const keywordScore = this.calculateKeywordScore(resumeText, keywords);
    const actionVerbScore = this.calculateActionVerbScore(resumeText, actionVerbs);
    const structureScore = this.calculateStructureScore(resumeText);
    const contentScore = this.calculateContentScore(resumeText);

    const overallScore = Math.round(
      keywordScore * this.KEYWORD_WEIGHT +
      actionVerbScore * this.ACTION_VERB_WEIGHT +
      structureScore * this.STRUCTURE_WEIGHT +
      contentScore * this.CONTENT_WEIGHT
    );

    return {
      overallScore,
      keywordScore,
      actionVerbScore,
      structureScore,
      contentScore
    };
  }
}
