export interface ExternalRoleMatch {
  role: string;
  confidence: number;
  suggestedKeywords: string[];
  industry: string;
  source: 'linkedin' | 'indeed' | 'onet' | 'github' | 'google';
  lastUpdated: Date;
}

export interface FallbackKeywordData {
  role: string;
  keywords: string[];
  actionVerbs: string[];
  technicalSkills: string[];
  softSkills: string[];
  industryTerms: string[];
  confidence: number;
}

export class ExternalRoleMatcher {
  private static readonly API_ENDPOINTS = {
    linkedin: 'https://api.linkedin.com/v2/skills',
    indeed: 'https://api.indeed.com/v2/jobs',
    onet: 'https://api.onetcenter.org/ws/online/occupations',
    github: 'https://jobs.github.com/positions.json',
    google: 'https://jobs.googleapis.com/v4/jobs'
  };

  private static readonly API_KEYS = {
    linkedin: process.env.LINKEDIN_API_KEY || '',
    indeed: process.env.INDEED_API_KEY || '',
    onet: process.env.ONET_API_KEY || '',
    github: '', // No API key required
    google: process.env.GOOGLE_JOBS_API_KEY || ''
  };

  /**
   * Main method to find role matches from external sources
   */
  static async findRoleMatch(
    customRole: string,
    industry: string = 'Tech'
  ): Promise<FallbackKeywordData | null> {
    try {
      // Try multiple APIs in parallel for best results
      const [linkedinData, indeedData, onetData, githubData] = await Promise.allSettled([
        this.queryLinkedInSkills(customRole),
        this.queryIndeedJobs(customRole),
        this.queryONET(customRole),
        this.queryGitHubJobs(customRole)
      ]);

      // Combine and rank results
      const allResults = this.combineAPIResults([
        { source: 'linkedin', data: linkedinData },
        { source: 'indeed', data: indeedData },
        { source: 'onet', data: onetData },
        { source: 'github', data: githubData }
      ]);

      if (allResults.length === 0) {
        return null;
      }

      // Generate fallback keyword data
      return this.generateFallbackKeywords(customRole, industry, allResults);
    } catch (error) {
      console.error('External role matching failed:', error);
      return null;
    }
  }

  /**
   * Query LinkedIn Skills API
   */
  private static async queryLinkedInSkills(role: string): Promise<any> {
    if (!this.API_KEYS.linkedin) return null;

    try {
      const response = await fetch(
        `${this.API_ENDPOINTS.linkedin}?q=role&keywords=${encodeURIComponent(role)}`,
        {
          headers: {
            'Authorization': `Bearer ${this.API_KEYS.linkedin}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      console.error('LinkedIn API error:', error);
      return null;
    }
  }

  /**
   * Query Indeed Jobs API
   */
  private static async queryIndeedJobs(role: string): Promise<any> {
    if (!this.API_KEYS.indeed) return null;

    try {
      const response = await fetch(
        `${this.API_ENDPOINTS.indeed}?query=${encodeURIComponent(role)}&limit=10`,
        {
          headers: {
            'Authorization': `Bearer ${this.API_KEYS.indeed}`,
            'Content-Type': 'application/json'
          }
        }
      );

      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      console.error('Indeed API error:', error);
      return null;
    }
  }

  /**
   * Query O*NET API (completely free, no API key needed)
   */
  private static async queryONET(role: string): Promise<any> {
    try {
      // O*NET has a simple REST API
      const response = await fetch(
        `${this.API_ENDPOINTS.onet}?keyword=${encodeURIComponent(role)}&start=1&end=10`
      );

      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      console.error('O*NET API error:', error);
      return null;
    }
  }

  /**
   * Query GitHub Jobs API (completely free)
   */
  private static async queryGitHubJobs(role: string): Promise<any> {
    try {
      const response = await fetch(
        `${this.API_ENDPOINTS.github}?search=${encodeURIComponent(role)}&page=1`
      );

      if (!response.ok) return null;
      return await response.json();
    } catch (error) {
      console.error('GitHub Jobs API error:', error);
      return null;
    }
  }

  /**
   * Combine results from multiple APIs
   */
  private static combineAPIResults(results: Array<{ source: string; data: PromiseSettledResult<any> }>): any[] {
    const combined: any[] = [];

    results.forEach(({ source, data }) => {
      if (data.status === 'fulfilled' && data.value) {
        combined.push({
          source,
          data: data.value,
          timestamp: new Date()
        });
      }
    });

    return combined;
  }

  /**
   * Generate fallback keywords from external data
   */
  private static generateFallbackKeywords(
    role: string,
    industry: string,
    apiResults: any[]
  ): FallbackKeywordData {
    // Extract keywords from different sources
    const allKeywords = new Set<string>();
    const allActionVerbs = new Set<string>();
    const allTechnicalSkills = new Set<string>();
    const allSoftSkills = new Set<string>();
    const allIndustryTerms = new Set<string>();

    apiResults.forEach(result => {
      this.extractKeywordsFromSource(result.source, result.data, {
        allKeywords,
        allActionVerbs,
        allTechnicalSkills,
        allSoftSkills,
        allIndustryTerms
      });
    });

    // Calculate confidence based on data quality
    const confidence = this.calculateConfidence(apiResults);

    return {
      role,
      keywords: Array.from(allKeywords),
      actionVerbs: Array.from(allActionVerbs),
      technicalSkills: Array.from(allTechnicalSkills),
      softSkills: Array.from(allSoftSkills),
      industryTerms: Array.from(allIndustryTerms),
      confidence
    };
  }

  /**
   * Extract keywords from different API sources
   */
  private static extractKeywordsFromSource(
    source: string,
    data: any,
    keywordSets: {
      allKeywords: Set<string>;
      allActionVerbs: Set<string>;
      allTechnicalSkills: Set<string>;
      allSoftSkills: Set<string>;
      allIndustryTerms: Set<string>;
    }
  ) {
    switch (source) {
      case 'linkedin':
        this.extractLinkedInKeywords(data, keywordSets);
        break;
      case 'indeed':
        this.extractIndeedKeywords(data, keywordSets);
        break;
      case 'onet':
        this.extractONETKeywords(data, keywordSets);
        break;
      case 'github':
        this.extractGitHubKeywords(data, keywordSets);
        break;
    }
  }

  /**
   * Extract keywords from LinkedIn data
   */
  private static extractLinkedInKeywords(data: any, keywordSets: any) {
    if (data.elements) {
      data.elements.forEach((element: any) => {
        if (element.skillName) {
          keywordSets.allKeywords.add(element.skillName);
          if (this.isTechnicalSkill(element.skillName)) {
            keywordSets.allTechnicalSkills.add(element.skillName);
          }
        }
      });
    }
  }

  /**
   * Extract keywords from Indeed data
   */
  private static extractIndeedKeywords(data: any, keywordSets: any) {
    if (data.results) {
      data.results.forEach((job: any) => {
        if (job.skills) {
          job.skills.forEach((skill: string) => {
            keywordSets.allKeywords.add(skill);
            if (this.isTechnicalSkill(skill)) {
              keywordSets.allTechnicalSkills.add(skill);
            }
          });
        }
        if (job.description) {
          this.extractActionVerbsFromText(job.description, keywordSets.allActionVerbs);
        }
      });
    }
  }

  /**
   * Extract keywords from O*NET data
   */
  private static extractONETKeywords(data: any, keywordSets: any) {
    if (data.occupation) {
      data.occupation.forEach((occ: any) => {
        if (occ.tasks) {
          occ.tasks.forEach((task: any) => {
            this.extractActionVerbsFromText(task.task, keywordSets.allActionVerbs);
          });
        }
        if (occ.knowledge) {
          occ.knowledge.forEach((k: any) => {
            keywordSets.allKeywords.add(k.element);
            if (this.isTechnicalSkill(k.element)) {
              keywordSets.allTechnicalSkills.add(k.element);
            }
          });
        }
      });
    }
  }

  /**
   * Extract keywords from GitHub Jobs data
   */
  private static extractGitHubKeywords(data: any, keywordSets: any) {
    if (Array.isArray(data)) {
      data.forEach((job: any) => {
        if (job.description) {
          this.extractActionVerbsFromText(job.description, keywordSets.allActionVerbs);
          // Extract technical terms from description
          const techTerms = this.extractTechnicalTermsFromText(job.description);
          techTerms.forEach(term => {
            keywordSets.allKeywords.add(term);
            keywordSets.allTechnicalSkills.add(term);
          });
        }
      });
    }
  }

  /**
   * Extract action verbs from text
   */
  private static extractActionVerbsFromText(text: string, actionVerbsSet: Set<string>) {
    const actionVerbPatterns = [
      /\b(?:developed|implemented|designed|built|created|engineered|optimized|deployed|managed|led|coordinated|analyzed|researched|improved|streamlined|automated|monitored|debugged|tested|documented|collaborated)\b/gi
    ];

    actionVerbPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => actionVerbsSet.add(match.toLowerCase()));
      }
    });
  }

  /**
   * Extract technical terms from text
   */
  private static extractTechnicalTermsFromText(text: string): string[] {
    const techPatterns = [
      /\b(?:python|javascript|java|react|node|sql|aws|docker|kubernetes|git|agile|scrum|api|rest|graphql|microservices|ci\/cd|devops|ml|ai|data|cloud|security)\b/gi
    ];

    const techTerms = new Set<string>();
    techPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => techTerms.add(match.toLowerCase()));
      }
    });

    return Array.from(techTerms);
  }

  /**
   * Determine if a skill is technical
   */
  private static isTechnicalSkill(skill: string): boolean {
    const technicalKeywords = [
      'programming', 'coding', 'development', 'engineering', 'technology',
      'software', 'hardware', 'database', 'network', 'security', 'cloud',
      'algorithm', 'data', 'analysis', 'testing', 'deployment'
    ];

    return technicalKeywords.some(keyword => 
      skill.toLowerCase().includes(keyword)
    );
  }

  /**
   * Calculate confidence score based on data quality
   */
  private static calculateConfidence(apiResults: any[]): number {
    if (apiResults.length === 0) return 0;

    let totalConfidence = 0;
    let validResults = 0;

    apiResults.forEach(result => {
      if (result.data && Object.keys(result.data).length > 0) {
        validResults++;
        // Higher confidence for more recent data
        const timeDiff = Date.now() - result.timestamp.getTime();
        const recencyBonus = Math.max(0, 1 - (timeDiff / (30 * 24 * 60 * 60 * 1000))); // 30 days
        totalConfidence += 0.7 + (recencyBonus * 0.3);
      }
    });

    return validResults > 0 ? totalConfidence / validResults : 0;
  }

  /**
   * Get cached fallback data or generate new
   */
  static async getFallbackKeywords(
    customRole: string,
    industry: string = 'Tech'
  ): Promise<FallbackKeywordData | null> {
    // Check cache first
    const cacheKey = `fallback_${industry}_${customRole.toLowerCase()}`;
    const cached = this.getFromCache(cacheKey);
    
    if (cached && this.isCacheValid(cached.timestamp)) {
      return cached.data;
    }

    // Generate new data
    const newData = await this.findRoleMatch(customRole, industry);
    
    if (newData) {
      // Cache the new data
      this.saveToCache(cacheKey, newData);
    }

    return newData;
  }

  /**
   * Simple cache implementation
   */
  private static cache = new Map<string, { data: FallbackKeywordData; timestamp: Date }>();

  private static getFromCache(key: string): { data: FallbackKeywordData; timestamp: Date } | null {
    return this.cache.get(key) || null;
  }

  private static saveToCache(key: string, data: FallbackKeywordData): void {
    this.cache.set(key, { data, timestamp: new Date() });
  }

  private static isCacheValid(timestamp: Date): boolean {
    const cacheAge = Date.now() - timestamp.getTime();
    const maxAge = 7 * 24 * 60 * 60 * 1000; // 7 days
    return cacheAge < maxAge;
  }
}
