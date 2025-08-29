export interface ONETOccupation {
  code: string;
  title: string;
  description: string;
  tasks: string[];
  knowledge: Array<{ element: string; importance: number }>;
  skills: Array<{ element: string; importance: number }>;
  abilities: Array<{ element: string; importance: number }>;
  workActivities: Array<{ element: string; importance: number }>;
  workContext: Array<{ element: string; importance: number }>;
  jobZone: number; // 1-5 scale
  education: string[];
  interests: string[];
  workStyles: string[];
  workValues: string[];
}

export interface ONETSearchResult {
  occupations: ONETOccupation[];
  totalResults: number;
  searchTerm: string;
}

export interface ONETKeywordData {
  role: string;
  keywords: string[];
  actionVerbs: string[];
  technicalSkills: string[];
  softSkills: string[];
  industryTerms: string[];
  confidence: number;
  source: 'ONET';
  lastUpdated: Date;
}

export class ONETAPIIntegration {
  private static readonly BASE_URL = 'https://api.onetcenter.org/ws/online';
  private static readonly CACHE_DURATION = 30 * 24 * 60 * 60 * 1000; // 30 days
  
  // O*NET API endpoints
  private static readonly ENDPOINTS = {
    search: '/occupations',
    details: '/occupations/{code}',
    skills: '/occupations/{code}/skills',
    knowledge: '/occupations/{code}/knowledge',
    tasks: '/occupations/{code}/tasks',
    abilities: '/occupations/{code}/abilities',
    workActivities: '/occupations/{code}/work_activities',
    workContext: '/occupations/{code}/work_context',
    interests: '/occupations/{code}/interests',
    workStyles: '/occupations/{code}/work_styles',
    workValues: '/occupations/{code}/work_values'
  };

  /**
   * Main method to search for occupations by role name
   */
  static async searchOccupations(roleName: string): Promise<ONETSearchResult> {
    try {
      const cacheKey = `onet_search_${roleName.toLowerCase().replace(/\s+/g, '_')}`;
      const cached = this.getFromCache(cacheKey);
      
      if (cached && this.isCacheValid(cached.timestamp)) {
        return cached.data;
      }

      // Search O*NET for matching occupations
      const searchUrl = `${this.BASE_URL}${this.ENDPOINTS.search}?keyword=${encodeURIComponent(roleName)}&start=1&end=10`;
      
      const response = await fetch(searchUrl, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'DebX-ATS-Optimizer/1.0'
        }
      });

      if (!response.ok) {
        throw new Error(`O*NET API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const result = this.parseSearchResults(data, roleName);
      
      // Cache the results
      this.saveToCache(cacheKey, result);
      
      return result;
    } catch (error) {
      console.error('O*NET search failed:', error);
      return {
        occupations: [],
        totalResults: 0,
        searchTerm: roleName
      };
    }
  }

  /**
   * Get detailed occupation data by O*NET code
   */
  static async getOccupationDetails(code: string): Promise<ONETOccupation | null> {
    try {
      const cacheKey = `onet_details_${code}`;
      const cached = this.getFromCache(cacheKey);
      
      if (cached && this.isCacheValid(cached.timestamp)) {
        return cached.data;
      }

      // Get comprehensive occupation data
      const [occupationData, skillsData, knowledgeData, tasksData, abilitiesData, 
             workActivitiesData, workContextData, interestsData, workStylesData, workValuesData] = 
        await Promise.allSettled([
          this.fetchEndpoint(this.ENDPOINTS.details.replace('{code}', code)),
          this.fetchEndpoint(this.ENDPOINTS.skills.replace('{code}', code)),
          this.fetchEndpoint(this.ENDPOINTS.knowledge.replace('{code}', code)),
          this.fetchEndpoint(this.ENDPOINTS.tasks.replace('{code}', code)),
          this.fetchEndpoint(this.ENDPOINTS.abilities.replace('{code}', code)),
          this.fetchEndpoint(this.ENDPOINTS.workActivities.replace('{code}', code)),
          this.fetchEndpoint(this.ENDPOINTS.workContext.replace('{code}', code)),
          this.fetchEndpoint(this.ENDPOINTS.interests.replace('{code}', code)),
          this.fetchEndpoint(this.ENDPOINTS.workStyles.replace('{code}', code)),
          this.fetchEndpoint(this.ENDPOINTS.workValues.replace('{code}', code))
        ]);

      const occupation = this.combineOccupationData(
        code,
        occupationData,
        skillsData,
        knowledgeData,
        tasksData,
        abilitiesData,
        workActivitiesData,
        workContextData,
        interestsData,
        workStylesData,
        workValuesData
      );

      if (occupation) {
        this.saveToCache(cacheKey, occupation);
      }

      return occupation;
    } catch (error) {
      console.error('Failed to get occupation details:', error);
      return null;
    }
  }

  /**
   * Generate comprehensive keyword data from O*NET occupation
   */
  static async generateKeywordData(roleName: string): Promise<ONETKeywordData | null> {
    try {
      // Search for the role
      const searchResults = await this.searchOccupations(roleName);
      
      if (searchResults.occupations.length === 0) {
        return null;
      }

      // Get detailed data for the best match
      const bestMatch = searchResults.occupations[0];
      const detailedOccupation = await this.getOccupationDetails(bestMatch.code);
      
      if (!detailedOccupation) {
        return null;
      }

      // Extract and categorize keywords
      const keywords = this.extractKeywords(detailedOccupation);
      const actionVerbs = this.extractActionVerbs(detailedOccupation);
      const technicalSkills = this.extractTechnicalSkills(detailedOccupation);
      const softSkills = this.extractSoftSkills(detailedOccupation);
      const industryTerms = this.extractIndustryTerms(detailedOccupation);

      // Calculate confidence based on data completeness
      const confidence = this.calculateConfidence(detailedOccupation);

      return {
        role: roleName,
        keywords,
        actionVerbs,
        technicalSkills,
        softSkills,
        industryTerms,
        confidence,
        source: 'ONET',
        lastUpdated: new Date()
      };
    } catch (error) {
      console.error('Failed to generate keyword data:', error);
      return null;
    }
  }

  /**
   * Smart role matching with fuzzy search
   */
  static async smartRoleMatch(userInput: string, industry: string = 'Tech'): Promise<ONETKeywordData | null> {
    try {
      // Try exact match first
      let keywordData = await this.generateKeywordData(userInput);
      
      if (keywordData && keywordData.confidence > 0.7) {
        return keywordData;
      }

      // Try industry-specific variations
      const industryVariations = this.generateIndustryVariations(userInput, industry);
      
      for (const variation of industryVariations) {
        keywordData = await this.generateKeywordData(variation);
        if (keywordData && keywordData.confidence > 0.6) {
          return keywordData;
        }
      }

      // Try broader search terms
      const broaderTerms = this.generateBroaderTerms(userInput);
      
      for (const term of broaderTerms) {
        keywordData = await this.generateKeywordData(term);
        if (keywordData && keywordData.confidence > 0.5) {
          return keywordData;
        }
      }

      return null;
    } catch (error) {
      console.error('Smart role matching failed:', error);
      return null;
    }
  }

  // Private helper methods

  private static async fetchEndpoint(endpoint: string): Promise<any> {
    try {
      const response = await fetch(`${this.BASE_URL}${endpoint}`, {
        method: 'GET',
        headers: {
          'Accept': 'application/json',
          'User-Agent': 'DebX-ATS-Optimizer/1.0'
        }
      });

      if (!response.ok) {
        return null;
      }

      return await response.json();
    } catch (error) {
      return null;
    }
  }

  private static parseSearchResults(data: any, searchTerm: string): ONETSearchResult {
    const occupations: ONETOccupation[] = [];
    
    if (data.occupation && Array.isArray(data.occupation)) {
      data.occupation.forEach((occ: any) => {
        occupations.push({
          code: occ.code || '',
          title: occ.title || '',
          description: occ.description || '',
          tasks: [],
          knowledge: [],
          skills: [],
          abilities: [],
          workActivities: [],
          workContext: [],
          jobZone: occ.job_zone || 1,
          education: [],
          interests: [],
          workStyles: [],
          workValues: []
        });
      });
    }

    return {
      occupations,
      totalResults: occupations.length,
      searchTerm
    };
  }

  private static combineOccupationData(
    code: string,
    occupationData: PromiseSettledResult<any>,
    skillsData: PromiseSettledResult<any>,
    knowledgeData: PromiseSettledResult<any>,
    tasksData: PromiseSettledResult<any>,
    abilitiesData: PromiseSettledResult<any>,
    workActivitiesData: PromiseSettledResult<any>,
    workContextData: PromiseSettledResult<any>,
    interestsData: PromiseSettledResult<any>,
    workStylesData: PromiseSettledResult<any>,
    workValuesData: PromiseSettledResult<any>
  ): ONETOccupation | null {
    try {
      const baseData = occupationData.status === 'fulfilled' ? occupationData.value : {};
      
      return {
        code,
        title: baseData.title || '',
        description: baseData.description || '',
        tasks: this.extractArrayData(tasksData, 'task'),
        knowledge: this.extractWeightedData(knowledgeData, 'element'),
        skills: this.extractWeightedData(skillsData, 'element'),
        abilities: this.extractWeightedData(abilitiesData, 'element'),
        workActivities: this.extractWeightedData(workActivitiesData, 'element'),
        workContext: this.extractWeightedData(workContextData, 'element'),
        jobZone: baseData.job_zone || 1,
        education: this.extractArrayData(occupationData, 'education'),
        interests: this.extractArrayData(interestsData, 'element'),
        workStyles: this.extractArrayData(workStylesData, 'element'),
        workValues: this.extractArrayData(workValuesData, 'element')
      };
    } catch (error) {
      console.error('Failed to combine occupation data:', error);
      return null;
    }
  }

  private static extractArrayData(result: PromiseSettledResult<any>, key: string): string[] {
    if (result.status === 'fulfilled' && result.value && result.value[key]) {
      return Array.isArray(result.value[key]) ? result.value[key] : [result.value[key]];
    }
    return [];
  }

  private static extractWeightedData(result: PromiseSettledResult<any>, key: string): Array<{ element: string; importance: number }> {
    if (result.status === 'fulfilled' && result.value && result.value[key]) {
      const data = result.value[key];
      if (Array.isArray(data)) {
        return data.map((item: any) => ({
          element: item[key] || item.element || '',
          importance: item.importance || item.scale || 1
        }));
      }
    }
    return [];
  }

  private static extractKeywords(occupation: ONETOccupation): string[] {
    const keywords = new Set<string>();
    
    // Add from knowledge
    occupation.knowledge.forEach(k => keywords.add(k.element));
    
    // Add from skills
    occupation.skills.forEach(s => keywords.add(s.element));
    
    // Add from abilities
    occupation.abilities.forEach(a => keywords.add(a.element));
    
    // Add from work activities
    occupation.workActivities.forEach(w => keywords.add(w.element));
    
    // Add from work context
    occupation.workContext.forEach(w => keywords.add(w.element));
    
    // Add from interests
    occupation.interests.forEach(i => keywords.add(i));
    
    // Add from work styles
    occupation.workStyles.forEach(w => keywords.add(w));
    
    // Add from work values
    occupation.workValues.forEach(w => keywords.add(w));

    return Array.from(keywords).filter(k => k.length > 0);
  }

  private static extractActionVerbs(occupation: ONETOccupation): string[] {
    const actionVerbs = new Set<string>();
    
    // Extract from tasks
    occupation.tasks.forEach(task => {
      const verbs = this.extractVerbsFromText(task);
      verbs.forEach(verb => actionVerbs.add(verb));
    });
    
    // Extract from work activities
    occupation.workActivities.forEach(activity => {
      const verbs = this.extractVerbsFromText(activity.element);
      verbs.forEach(verb => actionVerbs.add(verb));
    });

    return Array.from(actionVerbs);
  }

  private static extractTechnicalSkills(occupation: ONETOccupation): string[] {
    const technicalSkills = new Set<string>();
    
    // Filter knowledge and skills for technical terms
    [...occupation.knowledge, ...occupation.skills].forEach(item => {
      if (this.isTechnicalTerm(item.element)) {
        technicalSkills.add(item.element);
      }
    });

    return Array.from(technicalSkills);
  }

  private static extractSoftSkills(occupation: ONETOccupation): string[] {
    const softSkills = new Set<string>();
    
    // Filter for soft skills
    [...occupation.skills, ...occupation.workStyles, ...occupation.workValues].forEach(item => {
      let element: string;
      if (typeof item === 'string') {
        element = item;
      } else if (typeof item === 'object' && item !== null && 'element' in item) {
        element = item.element;
      } else {
        return; // Skip invalid items
      }
      
      if (this.isSoftSkill(element)) {
        softSkills.add(element);
      }
    });

    return Array.from(softSkills);
  }

  private static extractIndustryTerms(occupation: ONETOccupation): string[] {
    const industryTerms = new Set<string>();
    
    // Extract industry-specific terms from description and context
    const text = `${occupation.description} ${occupation.workContext.map(w => w.element).join(' ')}`;
    const terms = this.extractIndustryTermsFromText(text);
    terms.forEach(term => industryTerms.add(term));

    return Array.from(industryTerms);
  }

  private static extractVerbsFromText(text: string): string[] {
    const actionVerbPatterns = [
      /\b(?:develop|implement|design|build|create|engineer|optimize|deploy|manage|lead|coordinate|analyze|research|improve|streamline|automate|monitor|debug|test|document|collaborate|plan|execute|evaluate|maintain|support|train|mentor|review|assess|strategize|innovate)\b/gi
    ];

    const verbs = new Set<string>();
    actionVerbPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => verbs.add(match.toLowerCase()));
      }
    });

    return Array.from(verbs);
  }

  private static isTechnicalTerm(term: string): boolean {
    const technicalKeywords = [
      'programming', 'coding', 'development', 'engineering', 'technology',
      'software', 'hardware', 'database', 'network', 'security', 'cloud',
      'algorithm', 'data', 'analysis', 'testing', 'deployment', 'system',
      'architecture', 'framework', 'protocol', 'interface', 'api', 'sdk',
      'machine learning', 'artificial intelligence', 'automation', 'optimization'
    ];

    return technicalKeywords.some(keyword => 
      term.toLowerCase().includes(keyword)
    );
  }

  private static isSoftSkill(term: string): boolean {
    const softSkillKeywords = [
      'communication', 'leadership', 'teamwork', 'problem solving', 'creativity',
      'adaptability', 'time management', 'organization', 'attention to detail',
      'critical thinking', 'decision making', 'interpersonal', 'collaboration',
      'mentoring', 'training', 'presentation', 'negotiation', 'conflict resolution'
    ];

    return softSkillKeywords.some(keyword => 
      term.toLowerCase().includes(keyword)
    );
  }

  private static extractIndustryTermsFromText(text: string): string[] {
    const industryPatterns = [
      /\b(?:tech|technology|software|hardware|digital|cyber|information|data|cloud|ai|ml|machine learning|artificial intelligence|blockchain|iot|internet of things|fintech|healthtech|edtech|agtech|cleantech)\b/gi
    ];

    const terms = new Set<string>();
    industryPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => terms.add(match.toLowerCase()));
      }
    });

    return Array.from(terms);
  }

  private static calculateConfidence(occupation: ONETOccupation): number {
    let score = 0;
    let maxScore = 0;

    // Check data completeness
    if (occupation.description) { score += 1; maxScore += 1; }
    if (occupation.tasks.length > 0) { score += 1; maxScore += 1; }
    if (occupation.knowledge.length > 0) { score += 1; maxScore += 1; }
    if (occupation.skills.length > 0) { score += 1; maxScore += 1; }
    if (occupation.abilities.length > 0) { score += 1; maxScore += 1; }
    if (occupation.workActivities.length > 0) { score += 1; maxScore += 1; }
    if (occupation.workContext.length > 0) { score += 1; maxScore += 1; }
    if (occupation.interests.length > 0) { score += 1; maxScore += 1; }
    if (occupation.workStyles.length > 0) { score += 1; maxScore += 1; }
    if (occupation.workValues.length > 0) { score += 1; maxScore += 1; }

    // Bonus for detailed data
    if (occupation.tasks.length > 5) score += 0.5;
    if (occupation.knowledge.length > 10) score += 0.5;
    if (occupation.skills.length > 10) score += 0.5;

    return Math.min(1, score / maxScore);
  }

  private static generateIndustryVariations(userInput: string, industry: string): string[] {
    const variations: string[] = [];
    
    if (industry === 'Tech') {
      variations.push(`${userInput} Engineer`);
      variations.push(`${userInput} Developer`);
      variations.push(`${userInput} Specialist`);
      variations.push(`${userInput} Analyst`);
      variations.push(`${userInput} Manager`);
    } else if (industry === 'Healthcare') {
      variations.push(`${userInput} Specialist`);
      variations.push(`${userInput} Practitioner`);
      variations.push(`${userInput} Coordinator`);
      variations.push(`${userInput} Manager`);
    } else if (industry === 'Finance') {
      variations.push(`${userInput} Analyst`);
      variations.push(`${userInput} Manager`);
      variations.push(`${userInput} Specialist`);
      variations.push(`${userInput} Advisor`);
    }

    return variations;
  }

  private static generateBroaderTerms(userInput: string): string[] {
    const broaderTerms: string[] = [];
    
    // Remove specific modifiers
    const baseTerms = userInput
      .replace(/\b(?:Senior|Junior|Lead|Principal|Staff|Associate)\b/gi, '')
      .replace(/\b(?:Engineer|Developer|Specialist|Analyst|Manager|Director)\b/gi, '')
      .trim();

    if (baseTerms) {
      broaderTerms.push(baseTerms);
      broaderTerms.push(`${baseTerms} Professional`);
      broaderTerms.push(`${baseTerms} Worker`);
    }

    return broaderTerms;
  }

  // Cache management
  private static cache = new Map<string, { data: any; timestamp: number }>();

  private static getFromCache(key: string): { data: any; timestamp: number } | null {
    return this.cache.get(key) || null;
  }

  private static saveToCache(key: string, data: any): void {
    this.cache.set(key, { data, timestamp: Date.now() });
  }

  private static isCacheValid(timestamp: number): boolean {
    return (Date.now() - timestamp) < this.CACHE_DURATION;
  }

  /**
   * Clear cache (useful for testing or memory management)
   */
  static clearCache(): void {
    this.cache.clear();
  }

  /**
   * Get cache statistics
   */
  static getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys())
    };
  }
}
