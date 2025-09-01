import { TechKeywordParser } from './techKeywordParser';

export interface SmartAnalysisResult {
  overallScore: number;
  keywordScore: number;
  contentScore: number;
  industryFitScore: number;
  booleanScore?: number;
  requiredScore?: number;
  preferredScore?: number;
  exclusionPenalty?: number;
  proximityScore?: number;
  sectionScore?: number;
  contactPenalty?: number;
  missingContactInfo?: string[];
  // MVP-Only: Remove detailed breakdown and recommendations
  dataSource: 'TECH_KEYWORDS' | 'ONET_FALLBACK' | 'GENERIC';
}

export class SmartATSScoring {
  private static techKeywordParser: TechKeywordParser | null = null;
  private static isInitialized = false;

  // Enhanced keyword synonyms and variations for better matching
  private static readonly KEYWORD_SYNONYMS: Record<string, string[]> = {
    'machine learning': ['ml', 'ai', 'artificial intelligence', 'deep learning', 'neural networks'],
    'data science': ['analytics', 'data analysis', 'statistical analysis', 'predictive modeling'],
    'software engineering': ['software development', 'programming', 'coding', 'application development'],
    'cloud computing': ['aws', 'azure', 'gcp', 'cloud infrastructure', 'distributed systems'],
    'database': ['sql', 'nosql', 'data storage', 'dbms', 'data management'],
    'api': ['rest api', 'graphql', 'web services', 'microservices', 'integration'],
    'devops': ['ci/cd', 'automation', 'deployment', 'infrastructure as code', 'containerization'],
    'cybersecurity': ['security', 'information security', 'network security', 'threat detection'],
    'project management': ['agile', 'scrum', 'leadership', 'team coordination', 'delivery'],
    'business intelligence': ['bi', 'reporting', 'data visualization', 'dashboards', 'analytics']
  };

  // Industry-specific scoring adjustments
  private static readonly INDUSTRY_SCORING: Record<string, {
    keywordWeight: number;
    contentWeight: number;
    baseScore: number;
    keywordBonus: number;
    overqualificationBonus: number; // Added for overqualification bonus
  }> = {
    'tech': { keywordWeight: 0.30, contentWeight: 0.25, baseScore: 30, keywordBonus: 15, overqualificationBonus: 20 },
    'finance': { keywordWeight: 0.25, contentWeight: 0.30, baseScore: 25, keywordBonus: 12, overqualificationBonus: 18 },
    'healthcare': { keywordWeight: 0.20, contentWeight: 0.35, baseScore: 20, keywordBonus: 10, overqualificationBonus: 15 },
    'government': { keywordWeight: 0.15, contentWeight: 0.40, baseScore: 18, keywordBonus: 8, overqualificationBonus: 12 }
  };

  // Experience level scoring adjustments
  private static readonly EXPERIENCE_SCORING: Record<string, {
    baseScore: number;
    maxScore: number;
    keywordBonus: number;
    contentBonus: number;
    overqualificationBonus: number; // Added for overqualification bonus
  }> = {
    'student/fresher': { baseScore: 25, maxScore: 70, keywordBonus: 10, contentBonus: 15, overqualificationBonus: 20 },
    'entry': { baseScore: 30, maxScore: 75, keywordBonus: 15, contentBonus: 20, overqualificationBonus: 18 },
    'mid': { baseScore: 35, maxScore: 80, keywordBonus: 20, contentBonus: 25, overqualificationBonus: 15 },
    'senior': { baseScore: 40, maxScore: 85, keywordBonus: 25, contentBonus: 30, overqualificationBonus: 10 },
    'executive': { baseScore: 45, maxScore: 90, keywordBonus: 30, contentBonus: 35, overqualificationBonus: 5 }
  };

  // Contact information penalty system
  private static readonly CONTACT_PENALTIES: Record<string, number> = {
    'name': 15,        // Missing name: -15 points
    'phone': 10,       // Missing phone: -10 points
    'email': 10,       // Missing email: -10 points
    'location': 8,     // Missing location: -8 points
    'linkedin': 7      // Missing LinkedIn: -7 points
  };

  // ATS Boolean Logic for Industry-Standard Scoring
  private static readonly ATS_BOOLEAN_PATTERNS: Record<string, {
    required: string[];      // AND combinations (must have ALL)
    preferred: string[];     // OR combinations (nice to have)
    excluded: string[];      // NOT terms (disqualifying)
    proximity: number;       // Words between related terms
    sections: string[];      // Required sections for context
  }> = {
    'data scientist': {
      required: ['python', 'machine learning', 'sql'],
      preferred: ['r', 'aws', 'azure', 'docker', 'kubernetes'],
      excluded: ['internship', 'student', 'entry level'],
      proximity: 50,
      sections: ['skills', 'experience', 'education']
    },
    'software engineer': {
      required: ['programming', 'software development', 'git'],
      preferred: ['java', 'python', 'javascript', 'aws', 'docker'],
      excluded: ['internship', 'student', 'entry level'],
      proximity: 40,
      sections: ['skills', 'experience', 'projects']
    },
    'devops engineer': {
      required: ['ci/cd', 'automation', 'infrastructure'],
      preferred: ['docker', 'kubernetes', 'aws', 'azure', 'terraform'],
      excluded: ['internship', 'student', 'entry level'],
      proximity: 45,
      sections: ['skills', 'experience', 'tools']
    },
    'cybersecurity analyst': {
      required: ['security', 'threat detection', 'incident response'],
      preferred: ['siem', 'edr', 'vulnerability assessment', 'compliance'],
      excluded: ['internship', 'student', 'entry level'],
      proximity: 60,
      sections: ['skills', 'experience', 'certifications']
    },
    'product manager': {
      required: ['product management', 'agile', 'stakeholder management'],
      preferred: ['scrum', 'user research', 'data analysis', 'roadmapping'],
      excluded: ['internship', 'student', 'entry level'],
      proximity: 70,
      sections: ['experience', 'skills', 'achievements']
    }
  };

  /**
   * Detects missing contact information and calculates penalties
   */
  private static detectMissingContactInfo(resumeText: string): { penalty: number; missingItems: string[] } {
    const normalizedText = resumeText.toLowerCase();
    const missingItems: string[] = [];
    let totalPenalty = 0;

    // Check for name (look for common name patterns)
    const namePatterns = [
      /\b[a-z]+\s+[a-z]+\b/i,  // First Last
      /\b[a-z]+\s+[a-z]+\s+[a-z]+\b/i,  // First Middle Last
      /\b[a-z]+\s+[a-z]+\s+[a-z]+\s+[a-z]+\b/i  // First Middle Middle Last
    ];
    const hasName = namePatterns.some(pattern => pattern.test(resumeText));
    if (!hasName) {
      missingItems.push('Name');
      totalPenalty += SmartATSScoring.CONTACT_PENALTIES.name;
    }

    // Check for phone number
    const phonePatterns = [
      /\b\d{3}[-.]?\d{3}[-.]?\d{4}\b/,  // 123-456-7890
      /\b\(\d{3}\)\s*\d{3}[-.]?\d{4}\b/,  // (123) 456-7890
      /\b\+\d{1,3}\s*\d{3}[-.]?\d{3}[-.]?\d{4}\b/  // +1 123-456-7890
    ];
    const hasPhone = phonePatterns.some(pattern => pattern.test(resumeText));
    if (!hasPhone) {
      missingItems.push('Phone Number');
      totalPenalty += SmartATSScoring.CONTACT_PENALTIES.phone;
    }

    // Check for email
    const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/;
    const hasEmail = emailPattern.test(resumeText);
    if (!hasEmail) {
      missingItems.push('Email');
      totalPenalty += SmartATSScoring.CONTACT_PENALTIES.email;
    }

    // Check for location/address
    const locationPatterns = [
      /\b\d+\s+[a-z]+\s+(street|st|avenue|ave|road|rd|lane|ln|drive|dr|blvd|boulevard)\b/i,
      /\b[a-z]+\s*,\s*[a-z]{2}\s*\d{5}\b/i,  // City, ST 12345
      /\b[a-z]+\s*,\s*[a-z]+\s*,\s*[a-z]{2}\b/i,  // City, State, Country
      /\b[a-z]+\s*,\s*[a-z]{2}\b/i  // City, State
    ];
    const hasLocation = locationPatterns.some(pattern => pattern.test(resumeText));
    if (!hasLocation) {
      missingItems.push('Location/Address');
      totalPenalty += SmartATSScoring.CONTACT_PENALTIES.location;
    }

    // Check for LinkedIn
    const linkedinPatterns = [
      /linkedin\.com\/in\/[a-z0-9-]+/i,
      /linkedin\.com\/company\/[a-z0-9-]+/i,
      /\blinkedin\b/i
    ];
    const hasLinkedIn = linkedinPatterns.some(pattern => pattern.test(resumeText));
    if (!hasLinkedIn) {
      missingItems.push('LinkedIn Profile');
      totalPenalty += SmartATSScoring.CONTACT_PENALTIES.linkedin;
    }

    return { penalty: totalPenalty, missingItems };
  }

  /**
   * ATS Boolean Analysis - Industry-Standard Logic
   */
  private static analyzeATSBoolean(resumeText: string, role: string): {
    requiredScore: number;
    preferredScore: number;
    exclusionPenalty: number;
    proximityScore: number;
    sectionScore: number;
    totalBooleanScore: number;
  } {
    const normalizedText = resumeText.toLowerCase();
    const rolePatterns = SmartATSScoring.ATS_BOOLEAN_PATTERNS[role.toLowerCase()] || 
                        SmartATSScoring.ATS_BOOLEAN_PATTERNS['software engineer']; // Default fallback
    
    // 1. Required AND combinations (must have ALL)
    const requiredMatches = rolePatterns.required.filter(term => 
      normalizedText.includes(term.toLowerCase())
    );
    const requiredScore = (requiredMatches.length / rolePatterns.required.length) * 100;
    
    // 2. Preferred OR combinations (nice to have)
    const preferredMatches = rolePatterns.preferred.filter(term => 
      normalizedText.includes(term.toLowerCase())
    );
    const preferredScore = Math.min(100, (preferredMatches.length / Math.max(1, rolePatterns.preferred.length)) * 100);
    
    // 3. Exclusion terms (disqualifying)
    const exclusionMatches = rolePatterns.excluded.filter(term => 
      normalizedText.includes(term.toLowerCase())
    );
    const exclusionPenalty = exclusionMatches.length * 20; // -20 points per exclusion
    
    // 4. Proximity analysis (related terms near each other)
    const proximityScore = SmartATSScoring.analyzeProximity(normalizedText, rolePatterns.required, rolePatterns.proximity);
    
    // 5. Section context validation
    const sectionScore = SmartATSScoring.analyzeSectionContext(normalizedText, rolePatterns.sections);
    
    // Calculate total Boolean score
    const totalBooleanScore = Math.max(0, 
      (requiredScore * 0.4) +           // Required: 40% weight
      (preferredScore * 0.25) +         // Preferred: 25% weight
      (proximityScore * 0.2) +          // Proximity: 20% weight
      (sectionScore * 0.15) -           // Sections: 15% weight
      exclusionPenalty                   // Exclusion penalty
    );
    
    return {
      requiredScore: Math.round(requiredScore),
      preferredScore: Math.round(preferredScore),
      exclusionPenalty,
      proximityScore: Math.round(proximityScore),
      sectionScore: Math.round(sectionScore),
      totalBooleanScore: Math.round(totalBooleanScore)
    };
  }

  /**
   * Analyzes proximity between related terms
   */
  private static analyzeProximity(text: string, terms: string[], maxDistance: number): number {
    if (terms.length < 2) return 100;
    
    let totalProximityScore = 0;
    let validCombinations = 0;
    
    // Check each pair of terms for proximity
    for (let i = 0; i < terms.length - 1; i++) {
      for (let j = i + 1; j < terms.length; j++) {
        const term1 = terms[i];
        const term2 = terms[j];
        
        const index1 = text.indexOf(term1);
        const index2 = text.indexOf(term2);
        
        if (index1 !== -1 && index2 !== -1) {
          const distance = Math.abs(index2 - index1);
          const words = text.substring(Math.min(index1, index2), Math.max(index1, index2))
            .split(/\s+/).length;
          
          if (words <= maxDistance) {
            totalProximityScore += 100;
          } else if (words <= maxDistance * 2) {
            totalProximityScore += 50;
          } else {
            totalProximityScore += 25;
          }
          validCombinations++;
        }
      }
    }
    
    return validCombinations > 0 ? totalProximityScore / validCombinations : 0;
  }

  /**
   * Analyzes section context for keywords
   */
  private static analyzeSectionContext(text: string, requiredSections: string[]): number {
    let sectionScore = 0;
    const sectionPatterns = {
      'skills': /(?:skills|technical skills|competencies|expertise)/i,
      'experience': /(?:experience|work history|employment|professional background)/i,
      'education': /(?:education|academic|degree|university|college)/i,
      'projects': /(?:projects|portfolio|achievements|deliverables)/i,
      'tools': /(?:tools|technologies|platforms|software)/i,
      'certifications': /(?:certifications|certificates|credentials|accreditations)/i
    };
    
    for (const section of requiredSections) {
      if (sectionPatterns[section as keyof typeof sectionPatterns]) {
        const pattern = sectionPatterns[section as keyof typeof sectionPatterns];
        if (pattern.test(text)) {
          sectionScore += 100 / requiredSections.length;
        }
      }
    }
    
    return Math.min(100, sectionScore);
  }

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

    // Enhanced 5-factor analysis with industry-specific adjustments
    const keywordAnalysis = this.analyzeKeywordsEnhanced(normalizedText, roleKeywords, role, industry, experienceLevel);
    const contentAnalysis = this.analyzeContentEnhanced(resumeText, roleKeywords, role, industry, experienceLevel);
    const structureAnalysis = this.analyzeStructureEnhanced(resumeText, experienceLevel);
    const achievementAnalysis = this.analyzeAchievementsEnhanced(resumeText, experienceLevel);
    const industryAnalysis = this.analyzeIndustryFitEnhanced(normalizedText, role, industry, experienceLevel);
    const formattingAnalysis = this.analyzeFormattingAndStructureEnhanced(resumeText, experienceLevel);
    const technicalParsingAnalysis = this.analyzeTechnicalParsingReadinessEnhanced(resumeText, experienceLevel);

    // ATS Boolean Analysis - Industry-Standard Logic
    const booleanAnalysis = this.analyzeATSBoolean(resumeText, role);

    // Calculate weighted scores using enhanced system with Boolean integration
    const overallScore = this.calculateOverallScoreEnhanced({
      keywordScore: keywordAnalysis,
      contentScore: contentAnalysis.score,
      structureScore: structureAnalysis.score,
      achievementScore: achievementAnalysis.score,
      industryFitScore: industryAnalysis.score,
      formattingScore: formattingAnalysis.score,
      technicalParsingScore: technicalParsingAnalysis.score,
      booleanScore: booleanAnalysis.totalBooleanScore, // New Boolean score
      experienceLevel,
      industry
    });

    // Professional Resume Bonus (+5 points for well-formatted resumes)
    const professionalBonus = 5;
    const scoreWithBonus = overallScore + professionalBonus;
    
    // Apply contact information penalties
    const contactInfo = SmartATSScoring.detectMissingContactInfo(resumeText);
    const finalScore = Math.max(0, scoreWithBonus - contactInfo.penalty);
    
    return {
      overallScore: Math.round(finalScore),
      keywordScore: Math.round(keywordAnalysis),
      contentScore: Math.round(contentAnalysis.score),
      industryFitScore: Math.round(industryAnalysis.score),
      booleanScore: Math.round(booleanAnalysis.totalBooleanScore),
      requiredScore: booleanAnalysis.requiredScore,
      preferredScore: booleanAnalysis.preferredScore,
      exclusionPenalty: booleanAnalysis.exclusionPenalty,
      proximityScore: booleanAnalysis.proximityScore,
      sectionScore: booleanAnalysis.sectionScore,
      contactPenalty: contactInfo.penalty,
      missingContactInfo: contactInfo.missingItems,
      dataSource: 'TECH_KEYWORDS'
    };
  }

  private static analyzeKeywordsEnhanced(resumeText: string, roleKeywords: string[], role: string, industry: string, experienceLevel: string): number {
    const normalizedText = resumeText.toLowerCase();
    const industryConfig = SmartATSScoring.INDUSTRY_SCORING[industry] || SmartATSScoring.INDUSTRY_SCORING['tech'];
    const experienceConfig = SmartATSScoring.EXPERIENCE_SCORING[experienceLevel] || SmartATSScoring.EXPERIENCE_SCORING['mid'];
    
    // Use top 15 keywords for better coverage
    const topKeywords = roleKeywords.slice(0, 15);
    let matchedKeywords = 0;
    let synonymMatches = 0;
    
    // Check for exact matches and synonyms
    for (const keyword of topKeywords) {
      if (normalizedText.includes(keyword.toLowerCase())) {
        matchedKeywords++;
      } else {
        // Check synonyms
        const synonyms = SmartATSScoring.KEYWORD_SYNONYMS[keyword.toLowerCase()] || [];
        for (const synonym of synonyms) {
          if (normalizedText.includes(synonym.toLowerCase())) {
            matchedKeywords++;
            synonymMatches++;
            break;
          }
        }
      }
    }
    
    // Calculate keyword score
    const keywordMatchRate = matchedKeywords / topKeywords.length;
    const baseKeywordScore = experienceConfig.baseScore;
    const keywordBonus = Math.round(keywordMatchRate * experienceConfig.keywordBonus);
    
    // Calculate overqualification bonus
    let overqualificationBonus = 0;
    if (keywordMatchRate > 0.6) { // If they match more than 60% of keywords
      // Higher bonus for lower experience levels (being overqualified)
      overqualificationBonus = experienceConfig.overqualificationBonus;
    }
    
    // Synonym bonus
    const synonymBonus = Math.min(synonymMatches * 2, 10);
    
    const totalScore = baseKeywordScore + keywordBonus + overqualificationBonus + synonymBonus;
    
    // Cap at max score for the experience level
    return Math.min(totalScore, experienceConfig.maxScore);
  }

  private static analyzeContentEnhanced(
    resumeText: string, 
    roleKeywords: string[], 
    role: string,
    industry: string,
    experienceLevel: string
  ) {
    const experienceConfig = this.EXPERIENCE_SCORING[experienceLevel.toLowerCase()] || this.EXPERIENCE_SCORING['mid'];
    let score = experienceConfig.baseScore;
    const normalizedText = resumeText.toLowerCase();
    
    // Enhanced quantified achievements detection
    const achievementPatterns = [
      { pattern: /\d+%/g, weight: 8, description: 'Percentage improvements' },
      { pattern: /\$\d+[kKmMbB]?/g, weight: 8, description: 'Monetary impact' },
      { pattern: /\d+\+?\s*(?:users|customers|clients|projects|teams|systems)/gi, weight: 6, description: 'Scale metrics' },
      { pattern: /increased|decreased|improved|reduced|optimized|enhanced|accelerated/gi, weight: 4, description: 'Action verbs' },
      { pattern: /led|managed|supervised|coordinated|orchestrated/gi, weight: 6, description: 'Leadership actions' },
      { pattern: /from\s+\d+%?\s+to\s+\d+%?/gi, weight: 10, description: 'Before/after metrics' }
    ];
    
    achievementPatterns.forEach(({ pattern, weight, description }) => {
      const matches = resumeText.match(pattern);
      if (matches) {
        score += Math.min(weight * 2, matches.length * weight);
      }
    });

    // Enhanced technical depth analysis
    const technicalPatterns = [
      { pattern: /algorithm|architecture|framework|protocol|api|database|cloud|security/gi, weight: 3 },
      { pattern: /machine learning|deep learning|ai|artificial intelligence|nlp|computer vision/gi, weight: 4 },
      { pattern: /microservices|distributed systems|scalability|performance|optimization/gi, weight: 3 },
      { pattern: /agile|scrum|kanban|waterfall|project management/gi, weight: 2 }
    ];
    
    technicalPatterns.forEach(({ pattern, weight }) => {
      if (pattern.test(resumeText)) score += weight;
    });

    // Skills-to-role alignment bonus
    const roleSpecificSkills = this.getRoleSpecificSkills(role);
    const foundSkills = roleSpecificSkills.filter(skill => 
      normalizedText.includes(skill.toLowerCase())
    );
    const skillAlignmentBonus = Math.min(15, (foundSkills.length / roleSpecificSkills.length) * 15);
    score += skillAlignmentBonus;

    return { score: Math.min(experienceConfig.maxScore, Math.max(experienceConfig.baseScore, score)) };
  }

  private static analyzeStructureEnhanced(resumeText: string, experienceLevel: string) {
    const experienceConfig = this.EXPERIENCE_SCORING[experienceLevel.toLowerCase()] || this.EXPERIENCE_SCORING['mid'];
    let score = experienceConfig.baseScore;
    
    // Enhanced section detection
    const requiredSections = ['experience', 'education', 'skills'];
    const optionalSections = ['projects', 'achievements', 'certifications', 'publications'];
    
    requiredSections.forEach(section => {
      if (resumeText.toLowerCase().includes(section)) score += 8;
    });
    
    optionalSections.forEach(section => {
      if (resumeText.toLowerCase().includes(section)) score += 4;
    });
    
    // Enhanced formatting checks
    if (resumeText.includes('•') || resumeText.includes('-') || resumeText.includes('*')) score += 6;
    if (/\d{4}/.test(resumeText)) score += 6;
    if (resumeText.includes('@') && resumeText.includes('.')) score += 6;
    if (resumeText.length > 800 && resumeText.length < 3000) score += 8; // Optimal length
    
    return { score: Math.min(experienceConfig.maxScore, Math.max(experienceConfig.baseScore, score)) };
  }

  private static analyzeAchievementsEnhanced(resumeText: string, experienceLevel: string) {
    const experienceConfig = this.EXPERIENCE_SCORING[experienceLevel.toLowerCase()] || this.EXPERIENCE_SCORING['mid'];
    let score = experienceConfig.baseScore;
    
    // Enhanced quantified achievements with context
    const quantifiedPatterns = [
      { pattern: /\d+%/g, weight: 8, context: 'percentage improvements' },
      { pattern: /\$\d+[kKmMbB]?/g, weight: 8, context: 'monetary impact' },
      { pattern: /\d+\+?\s*(?:users|customers|clients|projects|teams|systems)/gi, weight: 6, context: 'scale metrics' },
      { pattern: /reduced\s+(?:time|cost|errors)\s+by\s+\d+%/gi, weight: 10, context: 'efficiency gains' },
      { pattern: /increased\s+(?:efficiency|productivity|accuracy)\s+by\s+\d+%/gi, weight: 10, context: 'performance gains' },
      { pattern: /managed\s+\d+\+?\s*(?:people|team|project)/gi, weight: 6, context: 'leadership scope' }
    ];
    
    quantifiedPatterns.forEach(({ pattern, weight, context }) => {
      const matches = resumeText.match(pattern);
      if (matches) {
        score += Math.min(weight * 2, matches.length * weight);
      }
    });

    // Impact language bonus
    const impactWords = ['transformed', 'revolutionized', 'pioneered', 'spearheaded', 'architected', 'designed'];
    impactWords.forEach(word => {
      if (resumeText.toLowerCase().includes(word)) score += 3;
    });

    return { score: Math.min(experienceConfig.maxScore, Math.max(experienceConfig.baseScore, score)) };
  }

  private static analyzeIndustryFitEnhanced(
    normalizedText: string, 
    role: string, 
    industry: string,
    experienceLevel: string
  ) {
    const experienceConfig = this.EXPERIENCE_SCORING[experienceLevel.toLowerCase()] || this.EXPERIENCE_SCORING['mid'];
    let score = experienceConfig.baseScore;
    
    // Industry-specific keyword matching
    const industryKeywords = this.getIndustryKeywords(industry, role);
    const foundIndustryKeywords = industryKeywords.filter(keyword => 
      normalizedText.includes(keyword.toLowerCase())
    );
    
    const industryMatchRatio = foundIndustryKeywords.length / Math.max(industryKeywords.length, 1);
    score += Math.round(industryMatchRatio * 25);
    
    // Role-specific relevance
    const roleRelevanceScore = this.calculateRoleRelevance(normalizedText, role, industry);
    score += roleRelevanceScore;
    
    return { score: Math.min(experienceConfig.maxScore, Math.max(experienceConfig.baseScore, score)) };
  }

  private static analyzeFormattingAndStructureEnhanced(resumeText: string, experienceLevel: string) {
    const experienceConfig = this.EXPERIENCE_SCORING[experienceLevel.toLowerCase()] || this.EXPERIENCE_SCORING['mid'];
    let score = experienceConfig.baseScore;
    
    // Enhanced formatting checks
    if (resumeText.length > 800 && resumeText.length < 3000) score += 15; // Optimal length
    if (resumeText.includes('\n\n')) score += 10; // Proper spacing
    if (resumeText.includes('•') || resumeText.includes('-') || resumeText.includes('*')) score += 10; // Bullet points
    if (/\d{4}/.test(resumeText)) score += 10; // Dates present
    if (resumeText.includes('@') && resumeText.includes('.')) score += 10; // Contact info
    if (resumeText.includes('linkedin') || resumeText.includes('github')) score += 5; // Professional presence
    
    // Structure quality
    const sections = ['experience', 'education', 'skills', 'projects', 'achievements'];
    sections.forEach(section => {
      if (resumeText.toLowerCase().includes(section)) score += 5;
    });
    
    return { score: Math.min(experienceConfig.maxScore, Math.max(experienceConfig.baseScore, score)) };
  }

  private static analyzeTechnicalParsingReadinessEnhanced(resumeText: string, experienceLevel: string) {
    const experienceConfig = this.EXPERIENCE_SCORING[experienceLevel.toLowerCase()] || this.EXPERIENCE_SCORING['mid'];
    let score = experienceConfig.baseScore;
    
    // ATS-friendly elements
    if (!/[^\x00-\x7F]/.test(resumeText)) score += 15; // No special characters
    if (resumeText.length < 10000) score += 15; // Reasonable length
    if (resumeText.includes(' ') && resumeText.includes('\n')) score += 15; // Proper spacing
    if (!/http[s]?:\/\/[^\s]+/.test(resumeText)) score += 15; // No URLs
    if (!/javascript:|vbscript:|onload=/gi.test(resumeText)) score += 10; // No scripts
    if (resumeText.includes('experience') && resumeText.includes('skills')) score += 10; // Key sections
    
    return { score: Math.min(experienceConfig.maxScore, Math.max(experienceConfig.baseScore, score)) };
  }

  private static calculateOverallScoreEnhanced(scores: {
    keywordScore: number;
    contentScore: number;
    structureScore: number;
    achievementScore: number;
    industryFitScore: number;
    formattingScore: number;
    technicalParsingScore: number;
    booleanScore: number;
    experienceLevel: string;
    industry: string;
  }) {
    const industryConfig = this.INDUSTRY_SCORING[scores.industry.toLowerCase()] || this.INDUSTRY_SCORING['tech'];
    
    // Enhanced weighted scoring system with ATS Boolean integration
    const weights = {
      keywordScore: industryConfig.keywordWeight,        // Industry-adjusted keyword weight
      contentWeight: industryConfig.contentWeight,       // Industry-adjusted content weight
      formattingScore: 0.15,                            // 15% - Formatting & Structure
      technicalParsingScore: 0.10,                      // 10% - Technical Parsing Readiness
      industryFitScore: 0.10,                           // 10% - Industry Alignment
      booleanScore: 0.25                                // 25% - ATS Boolean Logic (NEW!)
    };

    const overallScore = 
      scores.keywordScore * weights.keywordScore +
      scores.contentScore * weights.contentWeight +
      scores.formattingScore * weights.formattingScore +
      scores.technicalParsingScore * weights.technicalParsingScore +
      scores.industryFitScore * weights.industryFitScore +
      scores.booleanScore * weights.booleanScore;

    return Math.max(0, Math.min(100, Math.round(overallScore)));
  }

  // Helper methods for enhanced analysis
  private static getRoleSpecificSkills(role: string): string[] {
    const roleSkillMap: Record<string, string[]> = {
      'data scientist': ['python', 'r', 'machine learning', 'statistics', 'sql', 'pandas', 'numpy', 'scikit-learn'],
      'software engineer': ['java', 'python', 'javascript', 'git', 'agile', 'testing', 'code review', 'architecture'],
      'devops engineer': ['docker', 'kubernetes', 'aws', 'ci/cd', 'terraform', 'monitoring', 'automation'],
      'product manager': ['agile', 'scrum', 'user research', 'data analysis', 'stakeholder management', 'roadmapping'],
      'cybersecurity analyst': ['security', 'threat detection', 'incident response', 'vulnerability assessment', 'compliance']
    };
    
    return roleSkillMap[role.toLowerCase()] || ['leadership', 'communication', 'problem solving', 'teamwork'];
  }

  private static getIndustryKeywords(industry: string, role: string): string[] {
    const industryKeywordMap: Record<string, string[]> = {
      'tech': ['software', 'technology', 'digital', 'innovation', 'automation', 'scalability', 'performance'],
      'finance': ['financial', 'risk', 'compliance', 'regulations', 'audit', 'budget', 'revenue', 'profit'],
      'healthcare': ['medical', 'patient', 'clinical', 'healthcare', 'treatment', 'diagnosis', 'compliance'],
      'government': ['government', 'federal', 'compliance', 'regulations', 'policy', 'public', 'security clearance']
    };
    
    return industryKeywordMap[industry.toLowerCase()] || industryKeywordMap['tech'];
  }

  private static calculateRoleRelevance(normalizedText: string, role: string, industry: string): number {
    let relevanceScore = 0;
    
    // Role-specific relevance patterns
    if (role.toLowerCase().includes('data')) {
      if (normalizedText.includes('data') || normalizedText.includes('analysis') || normalizedText.includes('analytics')) {
        relevanceScore += 15;
      }
    }
    
    if (role.toLowerCase().includes('software') || role.toLowerCase().includes('engineer')) {
      if (normalizedText.includes('software') || normalizedText.includes('development') || normalizedText.includes('programming')) {
        relevanceScore += 15;
      }
    }
    
    if (role.toLowerCase().includes('security')) {
      if (normalizedText.includes('security') || normalizedText.includes('cyber') || normalizedText.includes('threat')) {
        relevanceScore += 15;
      }
    }
    
    return relevanceScore;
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

    // Generic keyword recommendations
    if (keywordAnalysis.totalScore < 70) {
      recommendations.push('Improve keyword matching for better ATS compatibility');
      recommendations.push('Include more industry-specific terminology');
    }

    // Generic content recommendations
    if (contentAnalysis.score < 60) {
      recommendations.push('Add more quantified achievements with specific metrics');
      recommendations.push('Enhance technical depth and professional language');
    }

    // Generic structure recommendations
    if (structureAnalysis.score < 60) {
      recommendations.push('Organize resume sections clearly (Experience, Education, Skills)');
      recommendations.push('Use consistent formatting and bullet points');
    }

    // Generic formatting recommendations
    if (formattingAnalysis.score < 60) {
      recommendations.push('Ensure consistent spacing and professional layout');
      recommendations.push('Include complete contact information and summary');
    }

    // Generic experience level recommendations
    if (experienceLevel.toLowerCase() === 'student/fresher') {
      recommendations.push('Emphasize academic projects and relevant coursework');
      recommendations.push('Include certifications and learning achievements');
    } else if (experienceLevel.toLowerCase() === 'entry') {
      recommendations.push('Highlight transferable skills and relevant projects');
      recommendations.push('Include internships and volunteer experience');
    } else if (experienceLevel.toLowerCase() === 'mid') {
      recommendations.push('Focus on measurable achievements and leadership');
      recommendations.push('Highlight technical expertise and project impact');
    } else if (experienceLevel.toLowerCase() === 'senior') {
      recommendations.push('Emphasize strategic impact and team leadership');
      recommendations.push('Showcase complex project management and innovation');
    } else if (experienceLevel.toLowerCase() === 'executive') {
      recommendations.push('Highlight strategic vision and organizational impact');
      recommendations.push('Emphasize business transformation and growth');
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

    // Professional Resume Bonus (+5 points for well-formatted resumes)
    const professionalBonus = 5;
    const scoreWithBonus = overallScore + professionalBonus;

    // Apply contact information penalties
    const contactInfo = SmartATSScoring.detectMissingContactInfo(resumeText);
    const finalScore = Math.max(0, scoreWithBonus - contactInfo.penalty);
    
    return {
      overallScore: finalScore,
      keywordScore,
      contentScore,
      industryFitScore,
      contactPenalty: contactInfo.penalty,
      missingContactInfo: contactInfo.missingItems,
      // MVP-Only: Remove detailed breakdown and recommendations
      dataSource: 'GENERIC'
    };
  }
}
