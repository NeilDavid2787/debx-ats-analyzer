import { analyzeResume } from './claudeATSScoring';
import { analyzeResumeBenchmark } from './benchmarkATSScoring';
import { analyzeResumeProfessional } from './professionalATSScoring';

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
  // Enhanced ATS Analysis Results
  keywordDensity?: number;
  semanticVariations?: number;
  quantifiedAchievements?: {
    highValue: number;
    mediumValue: number;
    lowValue: number;
    totalScore: number;
  };
  actionVerbStrength?: number;
  careerProgression?: number;
  atsCompatibility?: number;
  parsingIssues?: string[];
  dataSource: 'TECH_KEYWORDS' | 'ONET_FALLBACK' | 'GENERIC';
}

export class SmartATSScoring {
  private static isInitialized = true; // Claude's system doesn't need initialization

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

  // SIMPLE RESUME EVALUATION WEIGHTS (Like a human recruiter)
  private static readonly SIMPLE_EVALUATION_WEIGHTS = {
    contactInfo: 0.20,             // 20% - Name, phone, email, LinkedIn (basic requirements)
    skillsAchievements: 0.30,      // 30% - Skills, quantifiable achievements, certifications
    contentQuality: 0.25,          // 25% - Action verbs, career progression, honors
    structureFormat: 0.15,         // 15% - Proper sections, formatting, length
    keywordMatch: 0.10             // 10% - Role-specific keywords
  };

  // Industry-specific scoring adjustments
  private static readonly INDUSTRY_SCORING: Record<string, {
    keywordWeight: number;
    contentWeight: number;
    baseScore: number;
    keywordBonus: number;
    overqualificationBonus: number;
  }> = {
    'tech': { keywordWeight: 0.40, contentWeight: 0.20, baseScore: 15, keywordBonus: 15, overqualificationBonus: 20 },
    'finance': { keywordWeight: 0.35, contentWeight: 0.25, baseScore: 15, keywordBonus: 12, overqualificationBonus: 18 },
    'healthcare': { keywordWeight: 0.30, contentWeight: 0.30, baseScore: 15, keywordBonus: 10, overqualificationBonus: 15 },
    'government': { keywordWeight: 0.25, contentWeight: 0.35, baseScore: 15, keywordBonus: 8, overqualificationBonus: 12 }
  };

  // Experience level scoring adjustments (BALANCED BASE SCORES)
  private static readonly EXPERIENCE_SCORING: Record<string, {
    baseScore: number;
    maxScore: number;
    keywordBonus: number;
    contentBonus: number;
    overqualificationBonus: number; // Added for overqualification bonus
  }> = {
    'student/fresher': { baseScore: 15, maxScore: 70, keywordBonus: 10, contentBonus: 15, overqualificationBonus: 20 },
    'entry': { baseScore: 20, maxScore: 75, keywordBonus: 15, contentBonus: 20, overqualificationBonus: 18 },
    'mid': { baseScore: 25, maxScore: 80, keywordBonus: 20, contentBonus: 25, overqualificationBonus: 15 },
    'senior': { baseScore: 30, maxScore: 85, keywordBonus: 25, contentBonus: 30, overqualificationBonus: 10 },
    'executive': { baseScore: 35, maxScore: 90, keywordBonus: 30, contentBonus: 35, overqualificationBonus: 5 }
  };

  // Contact information penalty system
  private static readonly CONTACT_PENALTIES: Record<string, number> = {
    'name': 25,        // Missing name: -25 points
    'phone': 20,       // Missing phone: -20 points
    'email': 20,       // Missing email: -20 points
    'location': 15,    // Missing location: -15 points
    'linkedin': 10     // Missing LinkedIn: -10 points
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
      /\b\+\d{1,3}\s*\d{3}[-.]?\d{3}[-.]?\d{4}\b/,  // +1 123-456-7890
      /\b\(\+\d{1,3}\)\s*\d{6,15}\b/,  // (+61) 422827856
      /\b\+\d{1,3}\s*\d{6,15}\b/,  // +61 422827856
      /\b\d{6,15}\b/  // 422827856 (fallback for international numbers)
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
      /\b[a-z]+\s*,\s*[a-z]{2}\b/i,  // City, State
      /\b(australia|canada|united states|usa|uk|united kingdom|germany|france|india|china|japan|singapore|malaysia|thailand|philippines|indonesia|vietnam|brazil|mexico|spain|italy|netherlands|sweden|norway|denmark|finland|switzerland|austria|belgium|poland|czech republic|hungary|romania|bulgaria|croatia|slovenia|slovakia|estonia|latvia|lithuania|portugal|greece|cyprus|malta|ireland|iceland|luxembourg|monaco|liechtenstein|andorra|san marino|vatican|malta|cyprus)\b/i  // Country names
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
    // Claude's system doesn't need initialization
    console.log('✅ Claude ATS Scoring system ready');
  }

  static async analyzeResume(
    resumeText: string,
    role: string,
    industry: string = 'Tech',
    experienceLevel: string = 'Mid'
  ): Promise<SmartAnalysisResult> {
    console.log('🚀 Professional ATS Analysis Starting...');
    console.log('Role:', role, 'Industry:', industry, 'Level:', experienceLevel);
    
    try {
      // Use the new professional scoring system with keyword database
      console.log('🔄 Calling professional scoring system...');
      const professionalResult = await analyzeResumeProfessional(resumeText, role, industry, experienceLevel);
      console.log('✅ Professional scoring completed successfully');
      
      console.log('✅ Professional Analysis Complete:', {
        overall: professionalResult.overall,
        keywords: professionalResult.breakdown.keywords.score,
        impact: professionalResult.breakdown.impact.score,
        skills: professionalResult.breakdown.skills.score
      });
      
      return {
        overallScore: professionalResult.overall,
        keywordScore: professionalResult.breakdown.keywords.score,
        contentScore: professionalResult.breakdown.impact.score,
        industryFitScore: professionalResult.breakdown.relevance.score,
        contactPenalty: 0,
        missingContactInfo: [],
        // Enhanced fields from professional system
        keywordDensity: professionalResult.breakdown.keywords.percentage,
        quantifiedAchievements: {
          highValue: professionalResult.breakdown.impact.score,
          mediumValue: 0,
          lowValue: 0,
          totalScore: professionalResult.breakdown.impact.score
        },
        actionVerbStrength: professionalResult.breakdown.skills.score,
        atsCompatibility: professionalResult.breakdown.format.score,
        dataSource: 'TECH_KEYWORDS'
      };
    } catch (error) {
      console.error('❌ Professional analysis failed, falling back to benchmark:', error);
      console.error('❌ Error details:', error instanceof Error ? error.message : String(error));
      console.error('❌ Error stack:', error instanceof Error ? error.stack : 'No stack trace');
      
      // Fallback to benchmark system if professional system fails
      const benchmarkResult = analyzeResumeBenchmark(resumeText);
      
      return {
        overallScore: benchmarkResult.overallScore,
        keywordScore: benchmarkResult.breakdown.keywords,
        contentScore: benchmarkResult.breakdown.metrics,
        industryFitScore: benchmarkResult.breakdown.structure,
        contactPenalty: 0,
        missingContactInfo: [],
        dataSource: 'GENERIC'
      };
    }
  }

  private static analyzeKeywordsEnhanced(resumeText: string, roleKeywords: string[], role: string, industry: string, experienceLevel: string): {
    score: number;
    density: number;
    semanticVariations: number;
    exactMatches: number;
    totalKeywords: number;
  } {
    const normalizedText = resumeText.toLowerCase();
    const industryConfig = SmartATSScoring.INDUSTRY_SCORING[industry] || SmartATSScoring.INDUSTRY_SCORING['tech'];
    const experienceConfig = SmartATSScoring.EXPERIENCE_SCORING[experienceLevel] || SmartATSScoring.EXPERIENCE_SCORING['mid'];
    
    // Use top 20 keywords for better coverage
    const topKeywords = roleKeywords.slice(0, 20);
    let exactMatches = 0;
    let semanticMatches = 0;
    let totalKeywordCount = 0;
    
    // 1. EXACT MATCHES (High Priority)
    for (const keyword of topKeywords) {
      if (normalizedText.includes(keyword.toLowerCase())) {
        exactMatches++;
        totalKeywordCount++;
      }
    }
    
    // 2. SEMANTIC VARIATIONS (Medium Priority)
    for (const keyword of topKeywords) {
      if (!normalizedText.includes(keyword.toLowerCase())) {
        const synonyms = SmartATSScoring.KEYWORD_SYNONYMS[keyword.toLowerCase()] || [];
        for (const synonym of synonyms) {
          if (normalizedText.includes(synonym.toLowerCase())) {
            semanticMatches++;
            totalKeywordCount++;
            break;
          }
        }
      }
    }
    
    // 3. KEYWORD DENSITY CALCULATION (Professional ATS Standard: 2-3%)
    const totalWords = resumeText.split(/\s+/).length;
    const keywordDensity = totalKeywordCount > 0 ? (totalKeywordCount / totalWords) * 100 : 0;
    
    // 4. DENSITY SCORING (2-3% is optimal - CALIBRATED STANDARDS)
    let densityScore = 0;
    if (keywordDensity >= 2 && keywordDensity <= 3) {
      densityScore = 100; // Perfect density
    } else if (keywordDensity >= 1.5 && keywordDensity < 2) {
      densityScore = 90; // Good density
    } else if (keywordDensity > 3 && keywordDensity <= 4) {
      densityScore = 80; // Slightly high but acceptable
    } else if (keywordDensity >= 1 && keywordDensity < 1.5) {
      densityScore = 75; // Low density
    } else if (keywordDensity > 4) {
      densityScore = 60; // Too high (keyword stuffing)
    } else if (keywordDensity >= 0.5 && keywordDensity < 1) {
      densityScore = 65; // Very low density
    } else if (keywordDensity >= 0.1 && keywordDensity < 0.5) {
      densityScore = 50; // Extremely low density
    } else {
      densityScore = 30; // No keywords
    }
    
    // 5. EXACT MATCH SCORING (Higher weight for exact matches)
    const exactMatchRate = exactMatches / topKeywords.length;
    const exactMatchScore = exactMatchRate * 100;
    
    // 6. SEMANTIC VARIATION SCORING (Bonus for semantic understanding)
    const semanticVariationScore = Math.min(100, (semanticMatches / Math.max(1, topKeywords.length)) * 100);
    
    // 7. COMBINED KEYWORD SCORE
    const combinedScore = (
      exactMatchScore * 0.5 +           // 50% - Exact matches
      densityScore * 0.3 +              // 30% - Keyword density
      semanticVariationScore * 0.2      // 20% - Semantic variations
    );
    
    // 8. CALCULATE FINAL KEYWORD SCORE (0-100 scale)
    const keywordScore = Math.min(100, Math.max(20, combinedScore + 20)); // Base score of 20
    
    return {
      score: keywordScore,
      density: Math.round(keywordDensity * 100) / 100,
      semanticVariations: semanticMatches,
      exactMatches,
      totalKeywords: totalKeywordCount
    };
  }

  private static analyzeContentEnhanced(
    resumeText: string, 
    roleKeywords: string[], 
    role: string,
    industry: string,
    experienceLevel: string
  ): {
    score: number;
    actionVerbStrength: number;
    careerProgression: number;
  } {
    let score = 20; // Base score for content
    const normalizedText = resumeText.toLowerCase();
    
    // 1. ACTION VERB STRENGTH ANALYSIS
    const actionVerbCategories = {
      // High Impact Verbs (Weight: 8-10 points each)
      highImpact: ['transformed', 'revolutionized', 'pioneered', 'spearheaded', 'architected', 'designed', 'innovated', 'created'],
      // Leadership Verbs (Weight: 6-8 points each)
      leadership: ['led', 'managed', 'supervised', 'coordinated', 'orchestrated', 'directed', 'guided', 'mentored'],
      // Achievement Verbs (Weight: 4-6 points each)
      achievement: ['increased', 'decreased', 'improved', 'reduced', 'optimized', 'enhanced', 'accelerated', 'streamlined'],
      // Technical Verbs (Weight: 3-5 points each)
      technical: ['developed', 'implemented', 'integrated', 'configured', 'deployed', 'maintained', 'troubleshot', 'debugged'],
      // Generic Verbs (Weight: 1-3 points each)
      generic: ['worked', 'assisted', 'helped', 'supported', 'participated', 'involved', 'contributed', 'collaborated']
    };
    
    let actionVerbScore = 0;
    let totalActionVerbs = 0;
    
    Object.entries(actionVerbCategories).forEach(([category, verbs]) => {
      const weight = category === 'highImpact' ? 10 : 
                    category === 'leadership' ? 8 : 
                    category === 'achievement' ? 6 : 
                    category === 'technical' ? 4 : 2;
      
      verbs.forEach(verb => {
        const regex = new RegExp(`\\b${verb}\\b`, 'gi');
        const matches = resumeText.match(regex);
        if (matches) {
          actionVerbScore += matches.length * weight;
          totalActionVerbs += matches.length;
        }
      });
    });
    
    const actionVerbStrength = totalActionVerbs > 0 ? Math.min(100, (actionVerbScore / totalActionVerbs) * 10) : 0;
    
    // 2. CAREER PROGRESSION ANALYSIS
    const progressionIndicators = {
      // Seniority Keywords
      seniority: ['senior', 'lead', 'principal', 'staff', 'director', 'manager', 'head', 'chief'],
      // Responsibility Keywords
      responsibility: ['strategy', 'vision', 'roadmap', 'budget', 'team', 'department', 'division', 'organization'],
      // Impact Keywords
      impact: ['revenue', 'profit', 'growth', 'efficiency', 'cost savings', 'market share', 'customer satisfaction'],
      // Technical Depth Keywords
      technicalDepth: ['architecture', 'system design', 'scalability', 'performance', 'security', 'compliance', 'governance']
    };
    
    let progressionScore = 0;
    let totalProgressionIndicators = 0;
    
    Object.entries(progressionIndicators).forEach(([category, keywords]) => {
      const weight = category === 'seniority' ? 8 : 
                    category === 'responsibility' ? 6 : 
                    category === 'impact' ? 10 : 4;
      
      keywords.forEach(keyword => {
        const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
        const matches = resumeText.match(regex);
        if (matches) {
          progressionScore += matches.length * weight;
          totalProgressionIndicators += matches.length;
        }
      });
    });
    
    const careerProgression = totalProgressionIndicators > 0 ? Math.min(100, (progressionScore / totalProgressionIndicators) * 10) : 0;
    
    // 3. ENHANCED TECHNICAL DEPTH ANALYSIS
    const technicalPatterns = [
      { pattern: /algorithm|architecture|framework|protocol|api|database|cloud|security/gi, weight: 3 },
      { pattern: /machine learning|deep learning|ai|artificial intelligence|nlp|computer vision/gi, weight: 4 },
      { pattern: /microservices|distributed systems|scalability|performance|optimization/gi, weight: 3 },
      { pattern: /agile|scrum|kanban|waterfall|project management/gi, weight: 2 }
    ];
    
    technicalPatterns.forEach(({ pattern, weight }) => {
      if (pattern.test(resumeText)) score += weight;
    });

    // 4. SKILLS-TO-ROLE ALIGNMENT BONUS
    const roleSpecificSkills = this.getRoleSpecificSkills(role);
    const foundSkills = roleSpecificSkills.filter(skill => 
      normalizedText.includes(skill.toLowerCase())
    );
    const skillAlignmentBonus = Math.min(15, (foundSkills.length / roleSpecificSkills.length) * 15);
    score += skillAlignmentBonus;
    
    // 5. COMBINE ACTION VERB AND PROGRESSION SCORES
    const combinedContentScore = score + (actionVerbStrength * 0.3) + (careerProgression * 0.2);
    const finalContentScore = Math.min(100, Math.max(0, combinedContentScore));

    return { 
      score: finalContentScore,
      actionVerbStrength: Math.round(actionVerbStrength),
      careerProgression: Math.round(careerProgression)
    };
  }

  private static analyzeStructureEnhanced(resumeText: string, experienceLevel: string) {
    let score = 20; // Base score for structure
    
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
    
    return { score: Math.min(100, Math.max(0, score)) };
  }

  private static analyzeAchievementsEnhanced(resumeText: string, experienceLevel: string): {
    score: number;
    highValue: number;
    mediumValue: number;
    lowValue: number;
    totalScore: number;
  } {
    let score = 15; // Base score for achievements
    
    // HIGH VALUE ACHIEVEMENTS (Weight: 10-15 points each)
    const highValuePatterns = [
      { pattern: /\$\d+[kKmMbB]?\s*(?:project|budget|revenue|savings|cost)/gi, weight: 15, description: 'Monetary impact' },
      { pattern: /(?:increased|decreased|improved|reduced|optimized)\s+.*?\s+by\s+\d+%/gi, weight: 12, description: 'Percentage improvements' },
      { pattern: /(?:from\s+\d+%?\s+to\s+\d+%?|before.*?after)/gi, weight: 12, description: 'Before/after metrics' },
      { pattern: /\d+\+?\s*(?:countries|regions|markets|departments)/gi, weight: 10, description: 'Geographic scope' }
    ];
    
    // MEDIUM VALUE ACHIEVEMENTS (Weight: 6-9 points each)
    const mediumValuePatterns = [
      { pattern: /\d+\+?\s*(?:users|customers|clients|projects|teams|systems)/gi, weight: 8, description: 'Scale metrics' },
      { pattern: /(?:led|managed|supervised|coordinated)\s+\d+\+?\s*(?:people|team|project)/gi, weight: 8, description: 'Leadership scope' },
      { pattern: /\d+\+?\s*(?:years|months|weeks)\s+(?:of|in)/gi, weight: 6, description: 'Time-based achievements' },
      { pattern: /(?:reduced|increased|improved)\s+(?:time|cost|errors|efficiency)/gi, weight: 6, description: 'Efficiency gains' }
    ];
    
    // LOW VALUE ACHIEVEMENTS (Weight: 2-5 points each)
    const lowValuePatterns = [
      { pattern: /\d+\+?\s*(?:times|instances|occurrences)/gi, weight: 4, description: 'Frequency metrics' },
      { pattern: /(?:multiple|various|several)\s+(?:projects|clients|teams)/gi, weight: 3, description: 'General scope' },
      { pattern: /\d+\+?\s*(?:skills|technologies|tools)/gi, weight: 3, description: 'Skill breadth' },
      { pattern: /(?:first|top|best|leading)/gi, weight: 2, description: 'Positional achievements' }
    ];
    
    let highValueCount = 0;
    let mediumValueCount = 0;
    let lowValueCount = 0;
    
    // Count high value achievements
    highValuePatterns.forEach(({ pattern, weight }) => {
      const matches = resumeText.match(pattern);
      if (matches) {
        highValueCount += matches.length;
        score += Math.min(weight * 2, matches.length * weight);
      }
    });
    
    // Count medium value achievements
    mediumValuePatterns.forEach(({ pattern, weight }) => {
      const matches = resumeText.match(pattern);
      if (matches) {
        mediumValueCount += matches.length;
        score += Math.min(weight * 1.5, matches.length * weight);
      }
    });
    
    // Count low value achievements
    lowValuePatterns.forEach(({ pattern, weight }) => {
      const matches = resumeText.match(pattern);
      if (matches) {
        lowValueCount += matches.length;
        score += Math.min(weight, matches.length * weight);
      }
    });

    // Impact language bonus (High value action verbs)
    const impactWords = ['transformed', 'revolutionized', 'pioneered', 'spearheaded', 'architected', 'designed'];
    let impactWordCount = 0;
    impactWords.forEach(word => {
      if (resumeText.toLowerCase().includes(word)) {
        impactWordCount++;
        score += 5;
      }
    });

    const totalAchievements = highValueCount + mediumValueCount + lowValueCount;
    const totalScore = Math.min(100, (totalAchievements * 10) + (impactWordCount * 5));

    return {
      score: Math.min(100, Math.max(0, score)),
      highValue: highValueCount,
      mediumValue: mediumValueCount,
      lowValue: lowValueCount,
      totalScore
    };
  }

  private static analyzeIndustryFitEnhanced(
    normalizedText: string, 
    role: string, 
    industry: string,
    experienceLevel: string
  ) {
    let score = 15; // Base score for industry fit
    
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
    
    return { score: Math.min(100, Math.max(0, score)) };
  }

  private static analyzeFormattingAndStructureEnhanced(resumeText: string, experienceLevel: string) {
    let score = 20; // Base score for formatting
    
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
    
    return { score: Math.min(100, Math.max(0, score)) };
  }

  private static analyzeTechnicalParsingReadinessEnhanced(resumeText: string, experienceLevel: string): {
    score: number;
    atsCompatibility: number;
    parsingIssues: string[];
  } {
    let score = 20; // Base score for technical parsing
    let atsCompatibility = 0;
    const parsingIssues: string[] = [];
    
    // 1. ATS EXTRACTION SIMULATION
    const extractionTests = {
      // Character encoding compatibility
      encoding: {
        test: () => !/[^\x00-\x7F]/.test(resumeText),
        weight: 15,
        issue: 'Special characters detected - may cause parsing issues'
      },
      // File length optimization
      length: {
        test: () => resumeText.length >= 800 && resumeText.length <= 3000,
        weight: 15,
        issue: resumeText.length < 800 ? 'Resume too short - may lack detail' : 'Resume too long - may be truncated by ATS'
      },
      // Proper spacing and formatting
      spacing: {
        test: () => resumeText.includes(' ') && resumeText.includes('\n'),
        weight: 15,
        issue: 'Poor spacing - may affect text extraction'
      },
      // No problematic URLs
      urls: {
        test: () => !/http[s]?:\/\/[^\s]+/.test(resumeText),
        weight: 10,
        issue: 'URLs detected - may cause parsing errors'
      },
      // No embedded scripts
      scripts: {
        test: () => !/javascript:|vbscript:|onload=/gi.test(resumeText),
        weight: 10,
        issue: 'Scripts detected - security risk for ATS'
      },
      // Required sections present
      sections: {
        test: () => resumeText.includes('experience') && resumeText.includes('skills'),
        weight: 10,
        issue: 'Missing key sections - may reduce ATS compatibility'
      },
      // Standard font compatibility
      fonts: {
        test: () => !/font-family|font-size|color:/gi.test(resumeText),
        weight: 8,
        issue: 'Custom fonts detected - may not render properly in ATS'
      },
      // No complex tables
      tables: {
        test: () => !/<table|<tr|<td/gi.test(resumeText),
        weight: 8,
        issue: 'Complex tables detected - may not parse correctly'
      },
      // No text boxes or graphics
      graphics: {
        test: () => !/<div|<span|<img/gi.test(resumeText),
        weight: 8,
        issue: 'Graphics or text boxes detected - may not be readable by ATS'
      },
      // Proper date formats
      dates: {
        test: () => /\d{4}/.test(resumeText) && !/\d{1,2}\/\d{1,2}\/\d{2}/.test(resumeText),
        weight: 5,
        issue: 'Inconsistent date formats - may cause parsing confusion'
      }
    };
    
    // Run extraction simulation tests
    Object.entries(extractionTests).forEach(([testName, test]) => {
      if (test.test()) {
        atsCompatibility += test.weight;
        score += test.weight;
      } else {
        parsingIssues.push(test.issue);
      }
    });
    
    // 2. ATS COMPATIBILITY SCORING
    const maxCompatibility = Object.values(extractionTests).reduce((sum, test) => sum + test.weight, 0);
    atsCompatibility = Math.round((atsCompatibility / maxCompatibility) * 100);
    
    // 3. ADDITIONAL PARSING CHECKS
    // Check for common ATS parsing issues
    if (resumeText.includes('&') && !resumeText.includes('&amp;')) {
      parsingIssues.push('Unescaped ampersands detected - may cause parsing errors');
    }
    
    if (resumeText.includes('<') && !resumeText.includes('<br>')) {
      parsingIssues.push('HTML tags detected - may not parse correctly');
    }
    
    if (resumeText.includes('•') && resumeText.includes('*')) {
      parsingIssues.push('Mixed bullet point styles - use consistent formatting');
    }
    
    if (resumeText.includes('\t')) {
      parsingIssues.push('Tab characters detected - use spaces instead');
    }
    
    // 4. FINAL SCORE CALCULATION
    const finalScore = Math.min(100, Math.max(0, score));
    
    return { 
      score: finalScore,
      atsCompatibility,
      parsingIssues
    };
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
    // Use Simple Evaluation Weights
    const weights = this.SIMPLE_EVALUATION_WEIGHTS;
    
    // Calculate weighted scores using Simple Evaluation Standards
    const overallScore = 
      scores.keywordScore * weights.keywordMatch +               // 10% - Keywords
      scores.formattingScore * weights.structureFormat +        // 15% - Structure and format
      scores.contentScore * weights.contentQuality +             // 25% - Content quality
      scores.technicalParsingScore * 0;                         // 0% - Technical parsing (minimal impact)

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
    const professionalBonus = 3;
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

  // SIMPLE RESUME EVALUATION METHODS
  private static evaluateContactInfo(resumeText: string): number {
    let score = 0;
    
    // Name (required)
    if (/\b[A-Z][a-z]+\s+[A-Z][a-z]+/.test(resumeText)) score += 25;
    
    // Email (required)
    if (/@/.test(resumeText)) score += 25;
    
    // Phone (required)
    if (/\d{3}[-.]?\d{3}[-.]?\d{4}/.test(resumeText)) score += 25;
    
    // LinkedIn (preferred)
    if (/linkedin/i.test(resumeText)) score += 25;
    
    return score;
  }

  private static evaluateSkillsAndAchievements(resumeText: string): number {
    let score = 0;
    
    // Quantifiable achievements (most important)
    const achievements = (resumeText.match(/\d+%|\$\d+[kKmMbB]?|\d+\+?\s*(?:users|customers|projects|teams|years|months)/gi) || []).length;
    if (achievements >= 5) score += 40;      // Excellent: 5+ achievements
    else if (achievements >= 3) score += 30; // Good: 3-4 achievements
    else if (achievements >= 2) score += 20; // Average: 2 achievements
    else if (achievements >= 1) score += 10; // Poor: 1 achievement
    else score += 0;                         // Terrible: 0 achievements
    
    // Skills section
    if (/skills/i.test(resumeText)) score += 20;
    
    // Certifications
    const certs = (resumeText.match(/\b(certified|certification|certificate|pmp|aws|azure|google|microsoft|oracle|cisco|comptia)\b/gi) || []).length;
    if (certs >= 3) score += 20;             // Excellent: 3+ certs
    else if (certs >= 2) score += 15;        // Good: 2 certs
    else if (certs >= 1) score += 10;        // Average: 1 cert
    else score += 0;                         // Poor: 0 certs
    
    // Honors/Awards
    if (/\b(honor|award|recognition|excellence|outstanding|top|best|first|distinction)\b/gi.test(resumeText)) score += 20;
    
    return Math.min(100, score);
  }

  private static evaluateContentQuality(resumeText: string): number {
    let score = 0;
    
    // Strong action verbs
    const strongVerbs = (resumeText.match(/\b(led|managed|increased|improved|developed|implemented|created|built|designed|optimized|reduced|enhanced|delivered|achieved|accomplished|executed|coordinated|supervised|directed|transformed|revolutionized|pioneered|spearheaded)\b/gi) || []).length;
    if (strongVerbs >= 8) score += 40;       // Excellent: 8+ strong verbs
    else if (strongVerbs >= 5) score += 30;  // Good: 5-7 strong verbs
    else if (strongVerbs >= 3) score += 20;  // Average: 3-4 strong verbs
    else if (strongVerbs >= 1) score += 10;  // Poor: 1-2 strong verbs
    else score += 0;                         // Terrible: 0 strong verbs
    
    // Career progression indicators
    const progression = (resumeText.match(/\b(senior|lead|principal|staff|director|manager|head|chief|vp|vice president|executive|ceo|cto|cfo)\b/gi) || []).length;
    if (progression >= 3) score += 30;       // Excellent: 3+ progression terms
    else if (progression >= 2) score += 20;  // Good: 2 progression terms
    else if (progression >= 1) score += 10;  // Average: 1 progression term
    else score += 0;                         // Poor: 0 progression terms
    
    // Technical depth
    const techTerms = (resumeText.match(/\b(software|development|programming|coding|engineering|architecture|system|application|database|cloud|api|framework|technology|digital|automation|integration|deployment|testing|analysis|data|algorithm|machine learning|artificial intelligence|cybersecurity|devops|agile|scrum|project management)\b/gi) || []).length;
    if (techTerms >= 10) score += 30;        // Excellent: 10+ tech terms
    else if (techTerms >= 6) score += 20;    // Good: 6-9 tech terms
    else if (techTerms >= 3) score += 15;    // Average: 3-5 tech terms
    else if (techTerms >= 1) score += 8;     // Poor: 1-2 tech terms
    else score += 0;                         // Terrible: 0 tech terms
    
    return Math.min(100, score);
  }

  private static evaluateStructureAndFormat(resumeText: string): number {
    let score = 0;
    
    // Required sections
    const sections = ['experience', 'education', 'skills'];
    const foundSections = sections.filter(section => 
      resumeText.toLowerCase().includes(section)
    );
    if (foundSections.length >= 3) score += 40;      // Excellent: All 3 sections
    else if (foundSections.length >= 2) score += 25; // Good: 2 sections
    else if (foundSections.length >= 1) score += 10; // Poor: 1 section
    else score += 0;                                 // Terrible: 0 sections
    
    // Optional sections (bonus)
    const optionalSections = ['projects', 'achievements', 'certifications'];
    const foundOptional = optionalSections.filter(section => 
      resumeText.toLowerCase().includes(section)
    );
    score += foundOptional.length * 10; // 10 points per optional section
    
    // Formatting
    if (/[•\-\*]/.test(resumeText)) score += 15; // Bullet points
    if (/\n\n/.test(resumeText)) score += 10;    // Proper spacing
    if (/\d{4}/.test(resumeText)) score += 10;   // Dates
    if (resumeText.length >= 500 && resumeText.length <= 2000) score += 15; // Good length
    
    return Math.min(100, score);
  }

  private static evaluateKeywordMatch(normalizedText: string, roleKeywords: string[]): number {
    if (!roleKeywords || roleKeywords.length === 0) return 50; // Neutral if no keywords
    
    const topKeywords = roleKeywords.slice(0, 10);
    const matchedKeywords = topKeywords.filter(keyword => 
      normalizedText.includes(keyword.toLowerCase())
    );
    
    const matchRate = matchedKeywords.length / topKeywords.length;
    
    if (matchRate >= 0.8) return 90;      // Excellent: 80%+ matches
    if (matchRate >= 0.6) return 70;      // Good: 60-79% matches  
    if (matchRate >= 0.4) return 50;      // Average: 40-59% matches
    if (matchRate >= 0.2) return 30;      // Poor: 20-39% matches
    if (matchRate >= 0.1) return 15;      // Very Poor: 10-19% matches
    return 5;                             // Terrible: <10% matches
  }

  private static analyzeContentSimple(resumeText: string): number {
    let score = 0; // Start from 0
    
    // Check for quantified achievements (MUCH STRICTER)
    const achievements = (resumeText.match(/\d+%|\$\d+[kKmMbB]?|\d+\+?\s*(?:users|customers|projects|teams|years|months)/gi) || []).length;
    if (achievements >= 5) score += 40;      // Excellent: 5+ achievements
    else if (achievements >= 3) score += 30; // Good: 3-4 achievements
    else if (achievements >= 2) score += 20; // Average: 2 achievements
    else if (achievements >= 1) score += 10; // Poor: 1 achievement
    else score += 0;                         // Terrible: 0 achievements
    
    // Check for action verbs (MUCH STRICTER)
    const actionVerbs = (resumeText.match(/\b(led|managed|increased|improved|developed|implemented|created|built|designed|optimized|reduced|enhanced|delivered|achieved|accomplished|executed|coordinated|supervised|directed|transformed|revolutionized|pioneered|spearheaded)\b/gi) || []).length;
    if (actionVerbs >= 8) score += 30;       // Excellent: 8+ action verbs
    else if (actionVerbs >= 5) score += 20;  // Good: 5-7 action verbs
    else if (actionVerbs >= 3) score += 15;  // Average: 3-4 action verbs
    else if (actionVerbs >= 1) score += 8;   // Poor: 1-2 action verbs
    else score += 0;                         // Terrible: 0 action verbs
    
    // Check for technical terms (MUCH STRICTER)
    const techTerms = (resumeText.match(/\b(software|development|programming|coding|engineering|architecture|system|application|database|cloud|api|framework|technology|digital|automation|integration|deployment|testing|analysis|data|algorithm|machine learning|artificial intelligence|cybersecurity|devops|agile|scrum|project management)\b/gi) || []).length;
    if (techTerms >= 10) score += 30;        // Excellent: 10+ tech terms
    else if (techTerms >= 6) score += 20;    // Good: 6-9 tech terms
    else if (techTerms >= 3) score += 15;    // Average: 3-5 tech terms
    else if (techTerms >= 1) score += 8;     // Poor: 1-2 tech terms
    else score += 0;                         // Terrible: 0 tech terms
    
    return Math.min(100, score);
  }

  private static analyzeFormattingSimple(resumeText: string): number {
    let score = 0; // Start from 0
    
    // Check for proper sections (MUCH STRICTER)
    const sections = ['experience', 'education', 'skills', 'projects', 'achievements'];
    const foundSections = sections.filter(section => 
      resumeText.toLowerCase().includes(section)
    );
    
    if (foundSections.length >= 5) score += 50;      // Excellent: All 5 sections
    else if (foundSections.length >= 4) score += 40; // Good: 4 sections
    else if (foundSections.length >= 3) score += 30; // Average: 3 sections
    else if (foundSections.length >= 2) score += 20; // Poor: 2 sections
    else if (foundSections.length >= 1) score += 10; // Very Poor: 1 section
    else score += 0;                                 // Terrible: 0 sections
    
    // Check for bullet points
    if (/[•\-\*]/.test(resumeText)) score += 15;
    
    // Check for proper spacing
    if (/\n\n/.test(resumeText)) score += 10;
    
    // Check for dates
    if (/\d{4}/.test(resumeText)) score += 10;
    
    // Check for proper length
    if (resumeText.length >= 500 && resumeText.length <= 2000) score += 15;
    
    return Math.min(100, score);
  }

  private static analyzeContactInfoSimple(resumeText: string): number {
    let score = 0;
    
    // Check for email
    if (/@/.test(resumeText)) score += 25;
    
    // Check for phone
    if (/\d{3}[-.]?\d{3}[-.]?\d{4}/.test(resumeText)) score += 25;
    
    // Check for location
    if (/(?:city|state|country|,|\d{5})/i.test(resumeText)) score += 25;
    
    // Check for LinkedIn
    if (/linkedin/i.test(resumeText)) score += 25;
    
    return score;
  }

  private static analyzeTechnicalSimple(resumeText: string): number {
    let score = 0; // Start from 0
    
    // Check for ATS-friendly elements
    if (!/[^\x00-\x7F]/.test(resumeText)) score += 20; // No special characters
    if (resumeText.length < 5000) score += 20; // Reasonable length
    if (resumeText.includes(' ') && resumeText.includes('\n')) score += 20; // Proper spacing
    if (!/http[s]?:\/\/[^\s]+/.test(resumeText)) score += 20; // No URLs
    if (!/javascript:|vbscript:/gi.test(resumeText)) score += 20; // No scripts
    if (resumeText.includes('experience') && resumeText.includes('skills')) score += 20; // Key sections
    
    return Math.min(100, score);
  }

  private static calculateWeightedScore(scores: {
    contactScore: number;
    skillsScore: number;
    contentScore: number;
    structureScore: number;
    keywordScore: number;
  }): number {
    const weights = this.SIMPLE_EVALUATION_WEIGHTS;
    
    return Math.round(
      scores.contactScore * weights.contactInfo +
      scores.skillsScore * weights.skillsAchievements +
      scores.contentScore * weights.contentQuality +
      scores.structureScore * weights.structureFormat +
      scores.keywordScore * weights.keywordMatch
    );
  }
}
