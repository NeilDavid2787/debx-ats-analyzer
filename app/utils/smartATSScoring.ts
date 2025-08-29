import { CSVKeywordParser, ParsedCSVData, CSVKeywordData } from './csvKeywordParser';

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
  dataSource: 'CSV_DATABASE' | 'ONET_FALLBACK' | 'GENERIC';
}

export class SmartATSScoring {
  private static csvData: ParsedCSVData | null = null;
  private static isInitialized = false;

  static async initialize(csvContent: string): Promise<void> {
    if (this.isInitialized) return;
    
    try {
      this.csvData = CSVKeywordParser.parseCSVContent(csvContent);
      this.isInitialized = true;
      console.log(`✅ Smart ATS Scoring initialized with ${CSVKeywordParser.getTotalKeywordCount(this.csvData)} keywords across ${Object.keys(this.csvData).length} roles`);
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
    if (!this.isInitialized || !this.csvData) {
      throw new Error('Smart ATS Scoring not initialized. Call initialize() first.');
    }

    const normalizedText = resumeText.toLowerCase();
    const roleData = this.csvData[role];
    
    if (!roleData) {
      console.warn(`⚠️ Role "${role}" not found in CSV database, using generic analysis`);
      return this.performGenericAnalysis(resumeText, role, industry);
    }

    // Perform comprehensive 5-factor analysis
    const keywordAnalysis = this.analyzeKeywords(normalizedText, roleData, experienceLevel);
    const contentAnalysis = this.analyzeContent(resumeText, roleData, experienceLevel);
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
      roleData,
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
      dataSource: 'CSV_DATABASE'
    };
  }

  private static analyzeKeywords(normalizedText: string, roleData: CSVKeywordData, experienceLevel: string = 'Entry') {
    // Adjust keyword expectations based on experience level
    let coreKeywordCount = 12;
    let secondaryKeywordCount = 10;
    let tertiaryKeywordCount = 8;
    let bonusKeywordCount = 5;
    let actionVerbCount = 8;
    
    if (experienceLevel === 'Student/Fresher') {
      // Student/Fresher level: expect minimal keywords, focus on education and basic skills
      coreKeywordCount = 5;      // Top 5 instead of 12
      secondaryKeywordCount = 4; // Top 4 instead of 10
      tertiaryKeywordCount = 2;  // Top 2 instead of 8
      bonusKeywordCount = 2;     // Top 2 instead of 5
      actionVerbCount = 3;       // Top 3 instead of 8
    } else if (experienceLevel === 'Entry') {
      // Entry level: expect fewer keywords, focus on basics
      coreKeywordCount = 8;      // Top 8 instead of 12
      secondaryKeywordCount = 6; // Top 6 instead of 10
      tertiaryKeywordCount = 4;  // Top 4 instead of 8
      bonusKeywordCount = 3;     // Top 3 instead of 5
      actionVerbCount = 5;       // Top 5 instead of 8
    } else if (experienceLevel === 'Senior' || experienceLevel === 'Executive') {
      // Senior level: expect more keywords, higher standards
      coreKeywordCount = 15;     // Top 15 instead of 12
      secondaryKeywordCount = 12; // Top 12 instead of 10
      tertiaryKeywordCount = 10;  // Top 10 instead of 8
      bonusKeywordCount = 7;      // Top 7 instead of 5
      actionVerbCount = 10;       // Top 10 instead of 8
    }
    
    const topCoreKeywords = roleData.coreKeywords.slice(0, coreKeywordCount);
    const topSecondaryKeywords = roleData.secondaryKeywords.slice(0, secondaryKeywordCount);
    const topTertiaryKeywords = roleData.tertiaryKeywords.slice(0, tertiaryKeywordCount);
    const topBonusKeywords = roleData.bonusKeywords.slice(0, bonusKeywordCount);
    const topActionVerbs = roleData.actionVerbs.slice(0, actionVerbCount);

    const coreKeywords = this.findKeywordsInText(normalizedText, topCoreKeywords);
    const secondaryKeywords = this.findKeywordsInText(normalizedText, topSecondaryKeywords);
    const tertiaryKeywords = this.findKeywordsInText(normalizedText, topTertiaryKeywords);
    const bonusKeywords = this.findKeywordsInText(normalizedText, topBonusKeywords);
    const actionVerbs = this.findKeywordsInText(normalizedText, topActionVerbs);

    // Strict scoring based on top keywords - NO base score, start from 0
    let totalScore = 0;
    
    // Core keywords (top 12) - up to 40 points - MOST IMPORTANT
    const coreRatio = coreKeywords.found.length / Math.max(topCoreKeywords.length, 1);
    const coreBonus = Math.min(40, coreRatio * 40);
    
    // Secondary keywords (top 10) - up to 30 points
    const secondaryRatio = secondaryKeywords.found.length / Math.max(topSecondaryKeywords.length, 1);
    const secondaryBonus = Math.min(30, secondaryRatio * 30);
    
    // Tertiary keywords (top 8) - up to 15 points
    const tertiaryRatio = tertiaryKeywords.found.length / Math.max(topTertiaryKeywords.length, 1);
    const tertiaryBonus = Math.min(15, tertiaryRatio * 15);
    
    // Bonus keywords (top 5) - up to 10 points
    const bonusRatio = bonusKeywords.found.length / Math.max(topBonusKeywords.length, 1);
    const bonusBonus = Math.min(10, bonusRatio * 10);
    
    // Action verbs (top 8) - up to 5 points
    const actionVerbRatio = actionVerbs.found.length / Math.max(topActionVerbs.length, 1);
    const actionVerbBonus = Math.min(5, actionVerbRatio * 5);
    
    totalScore = Math.min(100, coreBonus + secondaryBonus + tertiaryBonus + bonusBonus + actionVerbBonus);

    return {
      totalScore: Math.round(totalScore),
      breakdown: {
        coreKeywords: { ...coreKeywords, score: Math.round(coreBonus), total: topCoreKeywords.length },
        secondaryKeywords: { ...secondaryKeywords, score: Math.round(secondaryBonus), total: topSecondaryKeywords.length },
        tertiaryKeywords: { ...tertiaryKeywords, score: Math.round(tertiaryBonus), total: topTertiaryKeywords.length },
        bonusKeywords: { ...bonusKeywords, score: Math.round(bonusBonus), total: topBonusKeywords.length },
        actionVerbs: { ...actionVerbs, score: Math.round(actionVerbBonus), total: topActionVerbs.length }
      }
    };
  }

  private static findKeywordsInText(text: string, keywords: string[]): { found: string[]; missing: string[] } {
    const found: string[] = [];
    const missing: string[] = [];

    keywords.forEach(keyword => {
      const normalizedKeyword = keyword.toLowerCase().trim();
      
      // Exact match
      if (text.includes(normalizedKeyword)) {
        found.push(keyword);
      }
      // Partial match (for compound terms)
      else if (normalizedKeyword.includes(' ') && 
               normalizedKeyword.split(' ').some(word => text.includes(word))) {
        found.push(keyword);
      }
      // Synonym matching (basic)
      else if (this.findSynonyms(normalizedKeyword, text)) {
        found.push(keyword);
      }
      else {
        missing.push(keyword);
      }
    });

    return { found, missing };
  }

  private static findSynonyms(keyword: string, text: string): boolean {
    const synonymMap: { [key: string]: string[] } = {
      'machine learning': ['ml', 'ai', 'artificial intelligence', 'deep learning'],
      'python': ['py', 'python3', 'python 3'],
      'javascript': ['js', 'ecmascript'],
      'react': ['reactjs', 'react.js'],
      'node.js': ['nodejs', 'node'],
      'aws': ['amazon web services', 'amazon aws'],
      'azure': ['microsoft azure'],
      'gcp': ['google cloud', 'google cloud platform'],
      'kubernetes': ['k8s', 'kube'],
      'docker': ['containerization', 'containers'],
      'ci/cd': ['continuous integration', 'continuous deployment', 'devops'],
      'api': ['apis', 'rest api', 'graphql'],
      'database': ['db', 'databases', 'sql', 'nosql'],
      'data science': ['data scientist', 'analytics', 'data analysis']
    };

    const synonyms = synonymMap[keyword] || [];
    return synonyms.some(synonym => text.includes(synonym));
  }

  private static analyzeContent(resumeText: string, roleData: CSVKeywordData, experienceLevel: string) {
    const wordCount = resumeText.split(/\s+/).filter(word => word.length > 0).length;
    
    // 1. CONTENT LENGTH ANALYSIS (Experience-level adjusted)
    let lengthScore = 100;
    if (experienceLevel === 'Student/Fresher') {
      if (wordCount < 100) lengthScore = 70;
      else if (wordCount < 200) lengthScore = 85;
      else if (wordCount < 400) lengthScore = 95;
      else lengthScore = 90; // Don't penalize for being detailed
    } else if (experienceLevel === 'Entry') {
      if (wordCount < 150) lengthScore = 75;
      else if (wordCount < 300) lengthScore = 85;
      else if (wordCount < 600) lengthScore = 95;
      else lengthScore = 90;
    } else if (experienceLevel === 'Mid') {
      if (wordCount < 200) lengthScore = 70;
      else if (wordCount < 400) lengthScore = 80;
      else if (wordCount < 800) lengthScore = 90;
      else lengthScore = 95;
    } else { // Senior/Executive
      if (wordCount < 300) lengthScore = 65;
      else if (wordCount < 600) lengthScore = 75;
      else if (wordCount < 1000) lengthScore = 85;
      else lengthScore = 95;
    }
    
    // 2. GRAMMAR & LANGUAGE QUALITY ANALYSIS
    const grammarScore = this.analyzeGrammarAndLanguage(resumeText);
    
    // 3. QUANTIFIED ACHIEVEMENTS ANALYSIS (Experience-level adjusted)
    const achievementAnalysis = this.analyzeQuantifiedAchievements(resumeText, experienceLevel);
    
    // 4. TECHNICAL DEPTH ANALYSIS
    const technicalAnalysis = this.analyzeTechnicalDepth(resumeText, roleData, experienceLevel);
    
    // 5. CERTIFICATIONS ANALYSIS
    const certificationAnalysis = this.analyzeCertifications(resumeText, roleData);
    
    // 6. CONTACT & PROFESSIONAL PRESENCE ANALYSIS
    const contactAnalysis = this.analyzeContactAndPresence(resumeText);
    
    // 7. OVERALL CONTENT SCORE (Weighted by experience level) - Strict scoring
    let contentScore;
    if (experienceLevel === 'Student/Fresher') {
      contentScore = Math.round(
        (lengthScore * 0.15) +      // Length less important for students
        (grammarScore * 0.20) +     // Grammar important but not harsh
        (achievementAnalysis.score * 0.25) + // Basic achievements
        (technicalAnalysis.score * 0.25) +   // Basic technical skills
        (certificationAnalysis.score * 0.10) + // Certifications valuable
        (contactAnalysis.score * 0.05)        // Basic contact info
      );
    } else if (experienceLevel === 'Entry') {
      contentScore = Math.round(
        (lengthScore * 0.15) +      // Length moderately important
        (grammarScore * 0.15) +     // Grammar important but forgiving
        (achievementAnalysis.score * 0.30) + // Achievements more important
        (technicalAnalysis.score * 0.25) +   // Technical skills important
        (certificationAnalysis.score * 0.10) + // Certifications valuable
        (contactAnalysis.score * 0.05)        // Professional presence
      );
    } else if (experienceLevel === 'Mid') {
      contentScore = Math.round(
        (lengthScore * 0.10) +      // Length less important
        (grammarScore * 0.10) +     // Grammar expected but not harsh
        (achievementAnalysis.score * 0.35) + // Achievements very important
        (technicalAnalysis.score * 0.30) +   // Technical depth crucial
        (certificationAnalysis.score * 0.10) + // Certifications nice to have
        (contactAnalysis.score * 0.05)        // Professional presence
      );
    } else { // Senior/Executive
      contentScore = Math.round(
        (lengthScore * 0.05) +      // Length least important
        (grammarScore * 0.05) +     // Grammar expected but not harsh
        (achievementAnalysis.score * 0.40) + // Achievements crucial
        (technicalAnalysis.score * 0.35) +   // Technical leadership
        (certificationAnalysis.score * 0.10) + // Advanced certifications
        (contactAnalysis.score * 0.05)        // Executive presence
      );
    }
    
    // NO base score - strict scoring
    contentScore = Math.max(0, Math.min(100, contentScore));
    
    return {
      score: Math.min(100, contentScore),
      wordCount,
      grammarScore,
      achievementAnalysis,
      technicalAnalysis,
      certificationAnalysis,
      contactAnalysis,
      breakdown: {
        lengthScore,
        grammarScore,
        achievementScore: achievementAnalysis.score,
        technicalScore: technicalAnalysis.score,
        certificationScore: certificationAnalysis.score,
        contactScore: contactAnalysis.score
      }
    };
  }

  private static analyzeGrammarAndLanguage(resumeText: string): number {
    // More forgiving grammar and language quality checks
    const lines = resumeText.split('\n');
    let grammarScore = 100;
    let issues = 0;
    
    // Check for common grammar issues - more lenient
    const grammarPatterns = [
      /\b(im|ur|u|r|yr|dont|cant|wont|shouldnt|couldnt|wouldnt)\b/gi, // Informal contractions
      /\b(awesome|cool|great|nice|good)\b/gi, // Vague adjectives
      /\b(etc|and so on|and more)\b/gi, // Vague endings
      /\b(very|really|extremely|super)\b/gi, // Weak intensifiers
      /\b(thing|stuff|something)\b/gi, // Vague nouns
    ];
    
    grammarPatterns.forEach(pattern => {
      const matches = resumeText.match(pattern);
      if (matches) {
        issues += matches.length * 1; // Only 1 point per issue (was 2)
      }
    });
    
    // Check for proper capitalization - more lenient
    const sentences = resumeText.split(/[.!?]+/);
    sentences.forEach(sentence => {
      const trimmed = sentence.trim();
      if (trimmed.length > 0 && !/^[A-Z]/.test(trimmed)) {
        issues += 0.5; // Only 0.5 points per issue (was 1)
      }
    });
    
    // Check for consistent bullet points - more lenient
    const bulletLines = lines.filter(line => /^[\s]*[•\-\*]/.test(line));
    if (bulletLines.length > 0) {
      const firstBullet = bulletLines[0].match(/^[\s]*([•\-\*])/);
      if (firstBullet) {
        bulletLines.forEach(line => {
          const bullet = line.match(/^[\s]*([•\-\*])/);
          if (bullet && bullet[1] !== firstBullet[1]) {
            issues += 0.5; // Only 0.5 points per issue (was 1)
          }
        });
      }
    }
    
    // Strict scoring - start from 0
    grammarScore = Math.max(0, 100 - issues);
    return grammarScore;
  }

  private static analyzeQuantifiedAchievements(resumeText: string, experienceLevel: string): any {
    // Advanced quantified achievements analysis
    const achievementPatterns = [
      // Performance improvements
      /\b(increased|improved|boosted|enhanced|grew|expanded|optimized)\s+.*?\b\d+%?\b/gi,
      /\b(reduced|decreased|lowered|cut|minimized|streamlined)\s+.*?\b\d+%?\b/gi,
      
      // Financial impact
      /\b(saved|generated|earned|produced|delivered|revenue|cost|budget)\s+.*?\$\d+/gi,
      
      // Team/Project management
      /\b(managed|led|supervised|oversaw|coordinated)\s+.*?\b\d+\s+(people|team|members|employees|developers)\b/gi,
      /\b(completed|delivered|finished|launched|deployed)\s+.*?\b\d+\s+(projects|applications|systems|websites|features)\b/gi,
      
      // Time efficiency
      /\b(reduced|decreased|improved|optimized)\s+.*?\b\d+\s+(hours|days|weeks|months)\b/gi,
      
      // Scale/Volume
      /\b(processed|handled|managed|served)\s+.*?\b\d+\s+(users|customers|requests|transactions)\b/gi,
      
      // Quality metrics
      /\b(achieved|maintained|improved)\s+.*?\b\d+%?\s+(accuracy|efficiency|uptime|performance)\b/gi
    ];
    
    let achievementCount = 0;
    let totalImpact = 0;
    const foundAchievements: string[] = [];
    
    achievementPatterns.forEach(pattern => {
      const matches = resumeText.match(pattern);
      if (matches) {
        achievementCount += matches.length;
        matches.forEach(match => {
          foundAchievements.push(match);
          // Extract numbers for impact scoring
          const numbers = match.match(/\d+/g);
          if (numbers) {
            numbers.forEach(num => totalImpact += parseInt(num));
          }
        });
      }
    });
    
    // Experience-level adjusted scoring
    let achievementScore;
    if (experienceLevel === 'Student/Fresher') {
      achievementScore = Math.min(100, (achievementCount / 1) * 100); // Expect at least 1
    } else if (experienceLevel === 'Entry') {
      achievementScore = Math.min(100, (achievementCount / 2) * 100); // Expect at least 2
    } else if (experienceLevel === 'Mid') {
      achievementScore = Math.min(100, (achievementCount / 3) * 100); // Expect at least 3
    } else { // Senior/Executive
      achievementScore = Math.min(100, (achievementCount / 5) * 100); // Expect at least 5
    }
    
    return {
      score: Math.round(achievementScore),
      count: achievementCount,
      totalImpact,
      foundAchievements,
      expected: experienceLevel === 'Student/Fresher' ? 1 : 
                experienceLevel === 'Entry' ? 2 : 
                experienceLevel === 'Mid' ? 3 : 5
    };
  }

  private static analyzeTechnicalDepth(resumeText: string, roleData: CSVKeywordData, experienceLevel: string): any {
    // Advanced technical depth analysis
    const normalizedText = resumeText.toLowerCase();
    
    // 1. Technical Skills Matching
    const technicalSkills = this.findKeywordsInText(normalizedText, roleData.technicalSkills);
    
    // 2. Programming Languages Detection
    const programmingLanguages = ['python', 'java', 'javascript', 'typescript', 'c++', 'c#', 'go', 'rust', 'php', 'ruby', 'swift', 'kotlin'];
    const foundLanguages = programmingLanguages.filter(lang => normalizedText.includes(lang));
    
    // 3. Frameworks & Libraries Detection
    const frameworks = ['react', 'angular', 'vue', 'node.js', 'django', 'flask', 'spring', 'express', 'laravel', 'asp.net'];
    const foundFrameworks = frameworks.filter(framework => normalizedText.includes(framework));
    
    // 4. Cloud & DevOps Detection
    const cloudTools = ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'gitlab', 'github actions', 'terraform'];
    const foundCloudTools = cloudTools.filter(tool => normalizedText.includes(tool));
    
    // 5. Database & Data Tools
    const dataTools = ['sql', 'mysql', 'postgresql', 'mongodb', 'redis', 'elasticsearch', 'hadoop', 'spark', 'kafka'];
    const foundDataTools = dataTools.filter(tool => normalizedText.includes(tool));
    
    // 6. Technical Concepts Detection
    const technicalConcepts = ['api', 'rest', 'graphql', 'microservices', 'serverless', 'ci/cd', 'agile', 'scrum', 'tdd', 'bdd'];
    const foundConcepts = technicalConcepts.filter(concept => normalizedText.includes(concept));
    
    // Calculate technical depth score based on experience level
    let expectedSkills, expectedLanguages, expectedFrameworks, expectedTools;
    
    if (experienceLevel === 'Student/Fresher') {
      expectedSkills = 3; expectedLanguages = 2; expectedFrameworks = 1; expectedTools = 1;
    } else if (experienceLevel === 'Entry') {
      expectedSkills = 5; expectedLanguages = 3; expectedFrameworks = 2; expectedTools = 2;
    } else if (experienceLevel === 'Mid') {
      expectedSkills = 8; expectedLanguages = 4; expectedFrameworks = 3; expectedTools = 4;
    } else { // Senior/Executive
      expectedSkills = 12; expectedLanguages = 5; expectedFrameworks = 4; expectedTools = 6;
    }
    
    const skillsScore = Math.min(100, (technicalSkills.found.length / expectedSkills) * 100);
    const languagesScore = Math.min(100, (foundLanguages.length / expectedLanguages) * 100);
    const frameworksScore = Math.min(100, (foundFrameworks.length / expectedFrameworks) * 100);
    const toolsScore = Math.min(100, (foundCloudTools.length + foundDataTools.length) / expectedTools * 100);
    const conceptsScore = Math.min(100, (foundConcepts.length / 5) * 100);
    
    const technicalScore = Math.round(
      (skillsScore * 0.30) + (languagesScore * 0.25) + (frameworksScore * 0.20) + 
      (toolsScore * 0.15) + (conceptsScore * 0.10)
    );
    
    return {
      score: technicalScore,
      technicalSkills: technicalSkills.found,
      programmingLanguages: foundLanguages,
      frameworks: foundFrameworks,
      cloudTools: foundCloudTools,
      dataTools: foundDataTools,
      technicalConcepts: foundConcepts,
      breakdown: {
        skillsScore: Math.round(skillsScore),
        languagesScore: Math.round(languagesScore),
        frameworksScore: Math.round(frameworksScore),
        toolsScore: Math.round(toolsScore),
        conceptsScore: Math.round(conceptsScore)
      }
    };
  }

  private static analyzeCertifications(resumeText: string, roleData: CSVKeywordData): any {
    // Advanced certifications analysis
    const normalizedText = resumeText.toLowerCase();
    
    // 1. Role-specific certifications
    const roleCertifications = this.findKeywordsInText(normalizedText, roleData.certifications);
    
    // 2. General tech certifications
    const generalCerts = [
      'aws certified', 'azure certified', 'google cloud certified', 'microsoft certified',
      'oracle certified', 'cisco certified', 'comptia', 'pmp', 'scrum master', 'agile',
      'itil', 'six sigma', 'lean', 'kanban', 'devops', 'security+', 'network+'
    ];
    
    const foundGeneralCerts = generalCerts.filter(cert => normalizedText.includes(cert));
    
    // 3. Academic certifications
    const academicCerts = ['bachelor', 'master', 'phd', 'degree', 'diploma', 'certificate'];
    const foundAcademicCerts = academicCerts.filter(cert => normalizedText.includes(cert));
    
    // 4. Online learning platforms
    const onlinePlatforms = ['coursera', 'udemy', 'edx', 'linkedin learning', 'pluralsight', 'udacity'];
    const foundOnlinePlatforms = onlinePlatforms.filter(platform => normalizedText.includes(platform));
    
    const totalCertifications = roleCertifications.found.length + foundGeneralCerts.length + 
                               foundAcademicCerts.length + foundOnlinePlatforms.length;
    
    // Scoring: Role-specific certs worth more, general certs moderate, academic expected
    const roleCertScore = roleCertifications.found.length * 25; // 25 points each
    const generalCertScore = foundGeneralCerts.length * 15;    // 15 points each
    const academicScore = Math.min(20, foundAcademicCerts.length * 10); // 10 points each, max 20
    const onlineScore = Math.min(15, foundOnlinePlatforms.length * 5);  // 5 points each, max 15
    
    const certificationScore = Math.min(100, roleCertScore + generalCertScore + academicScore + onlineScore);
    
    return {
      score: Math.round(certificationScore),
      totalCount: totalCertifications,
      roleSpecific: roleCertifications.found,
      general: foundGeneralCerts,
      academic: foundAcademicCerts,
      online: foundOnlinePlatforms,
      breakdown: {
        roleSpecificScore: roleCertScore,
        generalScore: generalCertScore,
        academicScore,
        onlineScore
      }
    };
  }

  private static analyzeContactAndPresence(resumeText: string): any {
    // Contact information and professional presence analysis
    const normalizedText = resumeText.toLowerCase();
    
    // 1. Contact Information Validation
    const hasEmail = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/.test(resumeText);
    const hasPhone = /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/.test(resumeText);
    const hasLinkedIn = /linkedin\.com|linkedin/i.test(resumeText);
    const hasWebsite = /\b(https?:\/\/)?(www\.)?[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(\/\S*)?\b/.test(resumeText);
    const hasLocation = /\b(city|state|country|address|location|based in)\b/i.test(resumeText);
    const hasName = /^[A-Z][a-z]+\s+[A-Z][a-z]+/m.test(resumeText);
    
    // 2. Professional Presence
    const hasPortfolio = /\b(portfolio|github|gitlab|behance|dribbble|figma)\b/i.test(resumeText);
    const hasSocialMedia = /\b(twitter|instagram|facebook|youtube|medium|dev\.to)\b/i.test(resumeText);
    
    // 3. Scoring
    let contactScore = 0;
    if (hasName) contactScore += 20;
    if (hasEmail) contactScore += 25;
    if (hasPhone) contactScore += 20;
    if (hasLinkedIn) contactScore += 15;
    if (hasWebsite) contactScore += 10;
    if (hasLocation) contactScore += 10;
    
    let presenceScore = 0;
    if (hasPortfolio) presenceScore += 20;
    if (hasSocialMedia) presenceScore += 10;
    
    const totalScore = Math.min(100, contactScore + presenceScore);
    
    return {
      score: Math.round(totalScore),
      contactScore: Math.round(contactScore),
      presenceScore: Math.round(presenceScore),
      hasName,
      hasEmail,
      hasPhone,
      hasLinkedIn,
      hasWebsite,
      hasLocation,
      hasPortfolio,
      hasSocialMedia,
      completeness: totalScore / 100
    };
  }

  private static analyzeStructure(resumeText: string) {
    const lines = resumeText.split('\n');
    const sections = ['summary', 'experience', 'education', 'skills', 'projects'];
    
    let foundSections = 0;
    sections.forEach(section => {
      if (resumeText.toLowerCase().includes(section)) {
        foundSections++;
      }
    });
    
    // More generous section scoring
    const sectionScore = Math.min(100, (foundSections / sections.length) * 100 + 15); // +15 bonus
    
    // Formatting analysis - more generous
    const hasBulletPoints = /\n\s*[•\-\*]\s/.test(resumeText);
    const hasProperSpacing = /\n\n/.test(resumeText);
    
    let formatScore = 60; // Was 50
    if (hasBulletPoints) formatScore += 20; // Was +25
    if (hasProperSpacing) formatScore += 20; // Was +25
    
    // Overall structure score - more generous
    const structureScore = Math.round((sectionScore * 0.7) + (formatScore * 0.3));
    
    return {
      score: Math.min(100, structureScore),
      foundSections,
      hasBulletPoints,
      hasProperSpacing
    };
  }

  private static analyzeAchievements(resumeText: string) {
    // Look for quantified achievements
    const quantifiedPatterns = [
      /\b\d+%\b/g, // Percentages
      /\$\d+/g,    // Dollar amounts
      /\b\d+\s+(people|team|members|employees|users|customers)\b/gi, // Team sizes
      /\b\d+\s+(projects|applications|systems|websites)\b/gi, // Project counts
      /\b\d+\s+(months|weeks|days)\b/gi // Time periods
    ];
    
    let achievementCount = 0;
    quantifiedPatterns.forEach(pattern => {
      const matches = resumeText.match(pattern);
      if (matches) {
        achievementCount += matches.length;
      }
    });
    
    return {
      score: Math.min(100, achievementCount),
      quantifiedCount: achievementCount
    };
  }

  private static analyzeIndustryFit(normalizedText: string, role: string, industry: string) {
    // Industry-specific keyword matching - much more comprehensive and forgiving
    const industryKeywords: { [key: string]: string[] } = {
      'tech': [
        'software', 'development', 'programming', 'technology', 'digital', 'innovation',
        'computer', 'system', 'application', 'web', 'mobile', 'data', 'cloud', 'ai',
        'machine learning', 'database', 'network', 'security', 'testing', 'design',
        'code', 'project', 'team', 'agile', 'scrum', 'api', 'frontend', 'backend'
      ],
      'finance': [
        'financial', 'investment', 'portfolio', 'risk', 'compliance', 'regulatory',
        'banking', 'accounting', 'budget', 'revenue', 'cost', 'profit', 'market',
        'analysis', 'reporting', 'audit', 'tax', 'insurance', 'trading', 'wealth'
      ],
      'healthcare': [
        'patient', 'clinical', 'medical', 'healthcare', 'treatment', 'diagnosis',
        'hospital', 'doctor', 'nurse', 'pharmacy', 'research', 'therapy', 'care',
        'medicine', 'surgery', 'emergency', 'rehabilitation', 'prevention', 'wellness'
      ],
      'education': [
        'curriculum', 'teaching', 'learning', 'academic', 'student', 'education',
        'school', 'university', 'college', 'course', 'lesson', 'training', 'mentor',
        'classroom', 'assessment', 'evaluation', 'research', 'scholarship', 'degree'
      ]
    };
    
    const relevantKeywords = industryKeywords[industry.toLowerCase()] || industryKeywords['tech'];
    const foundKeywords = relevantKeywords.filter(keyword => 
      normalizedText.includes(keyword.toLowerCase())
    );
    
    // Strict scoring - NO base score, start from 0
    let score = 0;
    
    // Add score based on found keywords
    const keywordBonus = Math.min(100, (foundKeywords.length / relevantKeywords.length) * 100);
    score = keywordBonus;
    
    return {
      score: Math.round(score),
      foundKeywords
    };
  }

  private static analyzeFormattingAndStructure(resumeText: string): any {
    // Formatting & Structure Analysis (20% weight) - ATS compatibility
    let score = 0;
    const issues: string[] = [];
    const strengths: string[] = [];

    // 1. Required Section Detection
    const requiredSections = ['experience', 'education', 'skills', 'summary', 'objective'];
    const foundSections = requiredSections.filter(section => 
      resumeText.toLowerCase().includes(section)
    );
    
    if (foundSections.length >= 4) {
      score += 30;
      strengths.push(`Found ${foundSections.length}/5 required sections`);
    } else if (foundSections.length >= 3) {
      score += 20;
      issues.push(`Missing ${5 - foundSections.length} required sections`);
    } else {
      score += 10;
      issues.push(`Missing ${5 - foundSections.length} required sections`);
    }

    // 2. Bullet Point Consistency
    const bulletPoints = (resumeText.match(/[•·▪▫‣⁃]/g) || []).length;
    const hasBulletPoints = bulletPoints > 0;
    
    if (hasBulletPoints && bulletPoints >= 5) {
      score += 25;
      strengths.push('Good use of bullet points for achievements');
    } else if (hasBulletPoints) {
      score += 15;
      issues.push('Consider using more bullet points for achievements');
    } else {
      score += 5;
      issues.push('Use bullet points to highlight key achievements');
    }

    // 3. Date Format Validation (MM/YYYY - Present)
    const datePattern = /\b(0[1-9]|1[0-2])\/\d{4}\s*[-–]\s*(Present|Current|Now|\d{2}\/\d{4})\b/gi;
    const dateMatches = resumeText.match(datePattern) || [];
    
    if (dateMatches.length >= 2) {
      score += 20;
      strengths.push('Proper date format used consistently');
    } else if (dateMatches.length >= 1) {
      score += 10;
      issues.push('Ensure consistent MM/YYYY format for all dates');
    } else {
      score += 5;
      issues.push('Use MM/YYYY format for dates (e.g., "01/2023 - Present")');
    }

    // 4. Font and Spacing Consistency
    const hasConsistentFormatting = !resumeText.includes('  ') && 
                                   !resumeText.includes('\t\t') &&
                                   resumeText.split('\n').filter(line => line.trim().length > 0).length > 10;
    
    if (hasConsistentFormatting) {
      score += 15;
      strengths.push('Consistent formatting and spacing');
    } else {
      score += 5;
      issues.push('Ensure consistent spacing and formatting');
    }

    // 5. Professional Layout
    const hasProfessionalLayout = !resumeText.includes('✗') && 
                                 !resumeText.includes('✓') && 
                                 !resumeText.includes('✦') &&
                                 !resumeText.includes('✨');
    
    if (hasProfessionalLayout) {
      score += 10;
      strengths.push('Professional layout without special characters');
    } else {
      score += 0;
      issues.push('Remove special characters and icons for ATS compatibility');
    }

    return {
      score: Math.min(100, score),
      foundSections: foundSections.length,
      bulletPoints,
      dateFormatScore: dateMatches.length >= 2 ? 'Good' : 'Needs Improvement',
      formattingConsistency: hasConsistentFormatting ? 'Good' : 'Needs Improvement',
      professionalLayout: hasProfessionalLayout ? 'Good' : 'Needs Improvement',
      issues,
      strengths
    };
  }

  private static analyzeTechnicalParsingReadiness(resumeText: string): any {
    // Technical Parsing Readiness (15% weight) - ATS compatibility
    let score = 0;
    const issues: string[] = [];
    const strengths: string[] = [];

    // 1. Contact Information Placement
    const hasEmail = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/.test(resumeText);
    const hasPhone = /\b(\+\d{1,3}[-.\s]?)?\(?\d{3}\)?[-.\s]?\d{3}[-.\s]?\d{4}\b/.test(resumeText);
    const hasLinkedIn = /linkedin\.com|linkedin\.in/i.test(resumeText);
    
    if (hasEmail && hasPhone) {
      score += 30;
      strengths.push('Contact information properly placed');
    } else if (hasEmail || hasPhone) {
      score += 15;
      issues.push('Include both email and phone number');
    } else {
      score += 0;
      issues.push('Add contact information (email and phone)');
    }

    if (hasLinkedIn) {
      score += 10;
      strengths.push('LinkedIn profile included');
    }

    // 2. Special Character Detection
    const specialChars = resumeText.match(/[✔✗✦✨▪▫‣⁃]/g) || [];
    if (specialChars.length === 0) {
      score += 25;
      strengths.push('No special characters that could break ATS parsing');
    } else {
      score += 0;
      issues.push(`Remove ${specialChars.length} special characters for ATS compatibility`);
    }

    // 3. Column Layout Detection
    const hasColumns = resumeText.includes('|') || 
                      resumeText.includes('\t\t') || 
                      resumeText.includes('  ') ||
                      resumeText.includes('Column') ||
                      resumeText.includes('Left') && resumeText.includes('Right');
    
    if (!hasColumns) {
      score += 20;
      strengths.push('Single-column layout for ATS compatibility');
    } else {
      score += 0;
      issues.push('Avoid multi-column layouts that can break ATS parsing');
    }

    // 4. File Format Compatibility
    const hasTables = resumeText.includes('|') || resumeText.includes('Table');
    const hasTextBoxes = resumeText.includes('Text Box') || resumeText.includes('Shape');
    const hasGraphics = resumeText.includes('Image') || resumeText.includes('Graphic');
    
    if (!hasTables && !hasTextBoxes && !hasGraphics) {
      score += 15;
      strengths.push('No tables, text boxes, or graphics detected');
    } else {
      score += 0;
      issues.push('Remove tables, text boxes, and graphics for ATS compatibility');
    }

    // 5. Text Parsing Quality
    const hasReadableText = resumeText.length > 100 && 
                           !resumeText.includes('') && 
                           !resumeText.includes('');
    
    if (hasReadableText) {
      score += 0; // Base score already covered
      strengths.push('Text is readable and parseable');
    } else {
      score += 0;
      issues.push('Ensure text is readable and properly encoded');
    }

    return {
      score: Math.min(100, score),
      hasEmail,
      hasPhone,
      hasLinkedIn,
      specialCharsCount: specialChars.length,
      hasColumns,
      hasTables,
      hasTextBoxes,
      hasGraphics,
      issues,
      strengths
    };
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
  }): number {
    // Professional 5-factor ATS scoring system - NO base score, start from 0
    let totalScore = 0;
    
    // Apply the 5-factor scoring weights (industry standard)
    const weightedScore = 
      scores.keywordScore * 0.25 +           // Keyword Optimization (25%)
      scores.contentScore * 0.25 +           // Content Quality & Relevance (25%)
      scores.formattingScore * 0.20 +        // Formatting & Structure (20%)
      scores.technicalParsingScore * 0.15 +  // Technical Parsing Readiness (15%)
      scores.industryFitScore * 0.15;        // Overall Strength & Relevance (15%)
    
    totalScore = weightedScore;
    
    // Experience level adjustments - fair for all levels
    if (scores.experienceLevel === 'Senior' || scores.experienceLevel === 'Executive') {
      totalScore = Math.min(100, totalScore * 1.05); // 5% bonus for senior roles
    } else if (scores.experienceLevel === 'Student/Fresher') {
      totalScore = Math.min(100, totalScore * 1.02); // 2% bonus for students
    } else if (scores.experienceLevel === 'Entry') {
      totalScore = Math.min(100, totalScore * 1.01); // 1% bonus for entry level
    }
    
    // Ensure realistic score range (0-100)
    return Math.max(0, Math.min(100, totalScore));
  }

  private static generateRecommendations(
    keywordAnalysis: any,
    contentAnalysis: any,
    structureAnalysis: any,
    achievementAnalysis: any,
    formattingAnalysis: any,
    technicalParsingAnalysis: any,
    roleData: CSVKeywordData,
    experienceLevel: string = 'Entry'
  ): string[] {
    const recommendations: string[] = [];
    
    // Focus on TOP priority keywords (first 3-5 missing from top 12)
    if (keywordAnalysis.breakdown.coreKeywords.missing.length > 0) {
      const missingTopCore = keywordAnalysis.breakdown.coreKeywords.missing.slice(0, 3);
      recommendations.push(`Add these TOP keywords: ${missingTopCore.join(', ')}`);
    }
    
    // Show how many top keywords were found
    const foundCore = keywordAnalysis.breakdown.coreKeywords.found.length;
    const totalCore = keywordAnalysis.breakdown.coreKeywords.total;
    if (foundCore < totalCore * 0.7) { // Less than 70% of top keywords
      recommendations.push(`You found ${foundCore}/${totalCore} top keywords - aim for at least ${Math.ceil(totalCore * 0.8)}`);
    }
    
    if (keywordAnalysis.breakdown.actionVerbs.found.length < 4) {
      recommendations.push('Include more action verbs to describe your achievements');
    }
    
    // Content recommendations - adjusted for experience level
    if (experienceLevel === 'Entry') {
      // Entry level: more lenient expectations
      if (contentAnalysis.achievementAnalysis.count < 1) {
        recommendations.push('Include at least one quantified achievement (e.g., "completed 5 projects")');
      }
      
      if (contentAnalysis.wordCount < 200) {
        recommendations.push('Add more detail about your education, projects, and skills');
      }
    } else {
      // Mid/Senior level: higher expectations
      if (contentAnalysis.achievementAnalysis.count < 2) {
        recommendations.push('Add more quantified achievements (e.g., "increased efficiency by 25%")');
      }
      
      if (contentAnalysis.wordCount < 300) {
        recommendations.push('Expand your resume content to provide more detail about your experience');
      }
    }
    
    // Structure recommendations
    if (structureAnalysis.foundSections < 4) {
      recommendations.push('Ensure your resume includes all key sections: Summary, Experience, Education, Skills');
    }
    
    if (!structureAnalysis.hasBulletPoints) {
      recommendations.push('Use bullet points to highlight key achievements and responsibilities');
    }
    
    // Formatting & Structure recommendations
    if (formattingAnalysis.foundSections < 4) {
      recommendations.push(`Add missing resume sections. Found: ${formattingAnalysis.foundSections}/5 required sections`);
    }
    
    if (formattingAnalysis.bulletPoints < 5) {
      recommendations.push('Use more bullet points to highlight achievements and responsibilities');
    }
    
    if (formattingAnalysis.dateFormatScore !== 'Good') {
      recommendations.push('Use consistent MM/YYYY format for all dates (e.g., "01/2023 - Present")');
    }
    
    // Technical Parsing recommendations
    if (technicalParsingAnalysis.specialCharsCount > 0) {
      recommendations.push(`Remove ${technicalParsingAnalysis.specialCharsCount} special characters for ATS compatibility`);
    }
    
    if (technicalParsingAnalysis.hasColumns) {
      recommendations.push('Use single-column layout for better ATS parsing');
    }
    
    if (!technicalParsingAnalysis.hasEmail || !technicalParsingAnalysis.hasPhone) {
      recommendations.push('Include both email and phone number for better contact visibility');
    }
    
    // Limit recommendations
    return recommendations.slice(0, 8);
  }

  private static performGenericAnalysis(resumeText: string, role: string, industry: string): SmartAnalysisResult {
    // Fallback analysis when role not found - dynamic scoring
    const normalizedText = resumeText.toLowerCase();
    const genericKeywords = ['experience', 'skills', 'project', 'team', 'management', 'development', 'analysis'];
    const foundKeywords = genericKeywords.filter(keyword => normalizedText.includes(keyword));
    
    // Dynamic scoring based on actual content - NO base scores
    const keywordRatio = foundKeywords.length / genericKeywords.length;
    const contentScore = Math.round(keywordRatio * 100); // 0-100 range
    const structureScore = Math.round(keywordRatio * 100); // 0-100 range
    const achievementScore = Math.round(keywordRatio * 100); // 0-100 range
    const industryFitScore = Math.round(keywordRatio * 100); // 0-100 range
    
    return {
      overallScore: Math.round((foundKeywords.length / genericKeywords.length) * 100),
      keywordScore: Math.round((foundKeywords.length / genericKeywords.length) * 100),
      contentScore: contentScore,
      structureScore: structureScore,
      achievementScore: achievementScore,
      industryFitScore: industryFitScore,
      formattingScore: 50, // Generic formatting score
      technicalParsingScore: 50, // Generic technical parsing score
      detailedBreakdown: {
        coreKeywords: { found: foundKeywords, missing: [], score: Math.round(keywordRatio * 100) },
        secondaryKeywords: { found: [], missing: [], score: 0 },
        tertiaryKeywords: { found: [], missing: [], score: 0 },
        bonusKeywords: { found: [], missing: [], score: 0 },
        actionVerbs: { found: [], missing: [], score: 0 }
      },
      recommendations: ['Consider adding more specific industry keywords', 'Include quantified achievements'],
      dataSource: 'GENERIC'
    };
  }

  static getStats(): { totalKeywords: number; totalRoles: number; isInitialized: boolean } {
    if (!this.csvData) {
      return { totalKeywords: 0, totalRoles: 0, isInitialized: false };
    }
    
    return {
      totalKeywords: CSVKeywordParser.getTotalKeywordCount(this.csvData),
      totalRoles: Object.keys(this.csvData).length,
      isInitialized: this.isInitialized
    };
  }
}
