export interface KeywordMatch {
  keyword: string;
  relevance: number; // 0-1 score
  context: string; // Where it was found
  frequency: number; // How many times it appears
  industry: string;
  role: string;
  category: 'core' | 'secondary' | 'tertiary' | 'bonus';
}

export interface KeywordCategory {
  core: string[];        // Essential for role (weight: 1.0)
  secondary: string[];   // Important but not critical (weight: 0.7)
  tertiary: string[];    // Nice to have (weight: 0.4)
  bonus: string[];       // Industry-specific extras (weight: 0.2)
}

export interface RoleKeywordProfile {
  industry: string;
  role: string;
  keywords: KeywordCategory;
  actionVerbs: KeywordCategory;
  technicalSkills: KeywordCategory;
  softSkills: KeywordCategory;
  industryTerms: KeywordCategory;
  overlapPrevention: {
    excludeFrom: string[]; // Other roles to avoid overlap with
    uniqueIdentifiers: string[]; // Keywords that make this role unique
    industryBoundaries: string[]; // Keywords that define industry scope
  };
}

export class IntelligentKeywordMatcher {
  private static readonly RELEVANCE_THRESHOLDS = {
    core: 0.8,      // Must be highly relevant
    secondary: 0.6, // Should be relevant
    tertiary: 0.4,  // Somewhat relevant
    bonus: 0.2      // Low relevance but still valuable
  };

  private static readonly OVERLAP_PENALTY = 0.3; // Reduce score for overlapping keywords
  private static readonly CONTEXT_BONUS = 0.2;   // Bonus for keywords in relevant sections
  private static readonly FREQUENCY_CAP = 5;     // Maximum frequency bonus

  /**
   * Intelligent keyword matching with overlap prevention
   */
  static matchKeywords(
    resumeText: string,
    industry: string,
    role: string,
    keywordProfiles: Map<string, RoleKeywordProfile>
  ): KeywordMatch[] {
    const profile = keywordProfiles.get(`${industry}:${role}`);
    if (!profile) return [];

    const matches: KeywordMatch[] = [];
    const text = resumeText.toLowerCase();
    const lines = resumeText.split('\n');
    
    // Get all keywords from this role
    const allKeywords = this.getAllKeywordsFromProfile(profile);
    
    // Get keywords from other roles to prevent overlap
    const otherRoleKeywords = this.getOtherRoleKeywords(keywordProfiles, industry, role);
    
    // Match each keyword with intelligent scoring
    for (const keyword of allKeywords) {
      const match = this.analyzeKeywordMatch(
        keyword,
        text,
        lines,
        profile,
        otherRoleKeywords
      );
      
      if (match && match.relevance > 0.1) { // Only include relevant matches
        matches.push(match);
      }
    }
    
    // Sort by relevance and remove duplicates
    return this.deduplicateAndSort(matches);
  }

  /**
   * Analyze individual keyword match with context awareness
   */
  private static analyzeKeywordMatch(
    keyword: string,
    text: string,
    lines: string[],
    profile: RoleKeywordProfile,
    otherRoleKeywords: Set<string>
  ): KeywordMatch | null {
    const lowerKeyword = keyword.toLowerCase();
    
    // Check if keyword exists in text
    if (!text.includes(lowerKeyword)) return null;
    
    // Calculate base relevance
    let relevance = this.calculateBaseRelevance(keyword, profile);
    
    // Apply overlap penalty if keyword appears in other roles
    if (otherRoleKeywords.has(lowerKeyword)) {
      relevance *= (1 - this.OVERLAP_PENALTY);
    }
    
    // Apply context bonus
    const context = this.findKeywordContext(keyword, lines);
    const contextBonus = this.calculateContextBonus(context, profile);
    relevance += contextBonus;
    
    // Apply frequency analysis
    const frequency = this.countKeywordFrequency(text, lowerKeyword);
    const frequencyBonus = this.calculateFrequencyBonus(frequency);
    relevance += frequencyBonus;
    
    // Cap relevance at 1.0
    relevance = Math.min(1.0, relevance);
    
    // Determine category
    const category = this.determineKeywordCategory(keyword, profile);
    
    return {
      keyword,
      relevance,
      context,
      frequency,
      industry: profile.industry,
      role: profile.role,
      category
    };
  }

  /**
   * Calculate base relevance based on keyword category
   */
  private static calculateBaseRelevance(keyword: string, profile: RoleKeywordProfile): number {
    if (profile.keywords.core.includes(keyword)) return 1.0;
    if (profile.keywords.secondary.includes(keyword)) return 0.8;
    if (profile.keywords.tertiary.includes(keyword)) return 0.6;
    if (profile.keywords.bonus.includes(keyword)) return 0.4;
    
    // Check other categories
    if (profile.actionVerbs.core.includes(keyword)) return 0.9;
    if (profile.technicalSkills.core.includes(keyword)) return 0.9;
    if (profile.industryTerms.core.includes(keyword)) return 0.8;
    
    return 0.5; // Default relevance
  }

  /**
   * Find where the keyword appears in the resume
   */
  private static findKeywordContext(keyword: string, lines: string[]): string {
    const lowerKeyword = keyword.toLowerCase();
    
    for (let i = 0; i < lines.length; i++) {
      if (lines[i].toLowerCase().includes(lowerKeyword)) {
        // Determine section based on surrounding context
        if (i < 3) return 'header';
        if (this.isExperienceSection(lines, i)) return 'experience';
        if (this.isSkillsSection(lines, i)) return 'skills';
        if (this.isEducationSection(lines, i)) return 'education';
        if (this.isSummarySection(lines, i)) return 'summary';
        return 'other';
      }
    }
    
    return 'unknown';
  }

  /**
   * Calculate bonus based on context relevance
   */
  private static calculateContextBonus(context: string, profile: RoleKeywordProfile): number {
    const contextBonuses: { [key: string]: number } = {
      header: 1.2,
      summary: 1.1,
      experience: 1.0,
      skills: 1.3,
      education: 0.9,
      other: 0.8,
      unknown: 0.7
    };
    
    return contextBonuses[context] || 0.0;
  }

  /**
   * Calculate frequency bonus (diminishing returns)
   */
  private static calculateFrequencyBonus(frequency: number): number {
    if (frequency <= 1) return 0.0;
    if (frequency <= 3) return 0.1;
    if (frequency <= 5) return 0.05;
    return 0.0; // Cap at 5 occurrences
  }

  /**
   * Count keyword frequency in text
   */
  private static countKeywordFrequency(text: string, keyword: string): number {
    const regex = new RegExp(`\\b${keyword}\\b`, 'gi');
    const matches = text.match(regex);
    return matches ? matches.length : 0;
  }

  /**
   * Determine keyword category for scoring
   */
  private static determineKeywordCategory(keyword: string, profile: RoleKeywordProfile): 'core' | 'secondary' | 'tertiary' | 'bonus' {
    if (profile.keywords.core.includes(keyword)) return 'core';
    if (profile.keywords.secondary.includes(keyword)) return 'secondary';
    if (profile.keywords.tertiary.includes(keyword)) return 'tertiary';
    if (profile.keywords.bonus.includes(keyword)) return 'bonus';
    
    // Check other categories
    if (profile.actionVerbs.core.includes(keyword)) return 'core';
    if (profile.technicalSkills.core.includes(keyword)) return 'core';
    if (profile.industryTerms.core.includes(keyword)) return 'secondary';
    
    return 'bonus'; // Default to bonus category
  }

  /**
   * Get all keywords from a role profile
   */
  private static getAllKeywordsFromProfile(profile: RoleKeywordProfile): string[] {
    const keywords: string[] = [];
    
    // Add keywords from all categories
    keywords.push(...profile.keywords.core);
    keywords.push(...profile.keywords.secondary);
    keywords.push(...profile.keywords.tertiary);
    keywords.push(...profile.keywords.bonus);
    
    // Add action verbs
    keywords.push(...profile.actionVerbs.core);
    keywords.push(...profile.actionVerbs.secondary);
    keywords.push(...profile.actionVerbs.tertiary);
    
    // Add technical skills
    keywords.push(...profile.technicalSkills.core);
    keywords.push(...profile.technicalSkills.secondary);
    
    // Add industry terms
    keywords.push(...profile.industryTerms.core);
    keywords.push(...profile.industryTerms.secondary);
    
    return keywords;
  }

  /**
   * Get keywords from other roles to prevent overlap
   */
  private static getOtherRoleKeywords(
    keywordProfiles: Map<string, RoleKeywordProfile>,
    currentIndustry: string,
    currentRole: string
  ): Set<string> {
    const otherKeywords = new Set<string>();
    
    // Convert Map entries to array for iteration
    const profileEntries = Array.from(keywordProfiles.entries());
    for (const [key, profile] of profileEntries) {
      if (key !== `${currentIndustry}:${currentRole}`) {
        const keywords = this.getAllKeywordsFromProfile(profile);
        keywords.forEach(k => otherKeywords.add(k.toLowerCase()));
      }
    }
    
    return otherKeywords;
  }

  /**
   * Remove duplicates and sort by relevance
   */
  private static deduplicateAndSort(matches: KeywordMatch[]): KeywordMatch[] {
    const uniqueMatches = new Map<string, KeywordMatch>();
    
    for (const match of matches) {
      const key = match.keyword.toLowerCase();
      if (!uniqueMatches.has(key) || uniqueMatches.get(key)!.relevance < match.relevance) {
        uniqueMatches.set(key, match);
      }
    }
    
    return Array.from(uniqueMatches.values())
      .sort((a, b) => b.relevance - a.relevance);
  }

  /**
   * Section detection helpers
   */
  private static isExperienceSection(lines: string[], index: number): boolean {
    const sectionKeywords = ['experience', 'work', 'employment', 'career'];
    return this.isInSection(lines, index, sectionKeywords);
  }

  private static isSkillsSection(lines: string[], index: number): boolean {
    const sectionKeywords = ['skills', 'technologies', 'competencies', 'expertise'];
    return this.isInSection(lines, index, sectionKeywords);
  }

  private static isEducationSection(lines: string[], index: number): boolean {
    const sectionKeywords = ['education', 'academic', 'degree', 'university'];
    return this.isInSection(lines, index, sectionKeywords);
  }

  private static isSummarySection(lines: string[], index: number): boolean {
    const sectionKeywords = ['summary', 'profile', 'objective', 'overview'];
    return this.isInSection(lines, index, sectionKeywords);
  }

  private static isInSection(lines: string[], index: number, keywords: string[]): boolean {
    // Look backwards for section headers
    for (let i = index; i >= Math.max(0, index - 10); i--) {
      const line = lines[i].toLowerCase();
      if (keywords.some(keyword => line.includes(keyword))) {
        return true;
      }
      // Stop if we hit another major section
      if (this.isMajorSectionHeader(line)) {
        break;
      }
    }
    return false;
  }

  private static isMajorSectionHeader(line: string): boolean {
    const majorSections = ['experience', 'education', 'skills', 'projects', 'certifications'];
    return majorSections.some(section => line.includes(section));
  }
}
