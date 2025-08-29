export interface CSVKeywordData {
  role: string;
  coreKeywords: string[];
  secondaryKeywords: string[];
  tertiaryKeywords: string[];
  bonusKeywords: string[];
  actionVerbs: string[];
  technicalSkills: string[];
  certifications: string[];
  toolsPlatforms: string[];
}

export interface ParsedCSVData {
  [role: string]: CSVKeywordData;
}

export class CSVKeywordParser {
  private static parseKeywords(keywordString: string): string[] {
    if (!keywordString) return [];
    
    // Remove quotes and split by comma
    return keywordString
      .replace(/^"|"$/g, '') // Remove outer quotes
      .split(',')
      .map(keyword => keyword.trim())
      .filter(keyword => keyword.length > 0);
  }

  static parseCSVContent(csvContent: string): ParsedCSVData {
    const lines = csvContent.split('\n');
    const parsedData: ParsedCSVData = {};
    
    let currentRole = '';
    let currentSection = '';
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      if (!trimmedLine) continue;
      
      // Check if this is a role header
      if (trimmedLine.startsWith('ROLE')) {
        const roleMatch = trimmedLine.match(/ROLE \d+: (.+)/);
        if (roleMatch) {
          currentRole = roleMatch[1].trim();
          parsedData[currentRole] = {
            role: currentRole,
            coreKeywords: [],
            secondaryKeywords: [],
            tertiaryKeywords: [],
            bonusKeywords: [],
            actionVerbs: [],
            technicalSkills: [],
            certifications: [],
            toolsPlatforms: []
          };
        }
        continue;
      }
      
      // Check for section headers
      if (trimmedLine.includes('CORE KEYWORDS')) {
        currentSection = 'core';
        continue;
      } else if (trimmedLine.includes('SECONDARY KEYWORDS')) {
        currentSection = 'secondary';
        continue;
      } else if (trimmedLine.includes('TERTIARY KEYWORDS')) {
        currentSection = 'tertiary';
        continue;
      } else if (trimmedLine.includes('BONUS KEYWORDS')) {
        currentSection = 'bonus';
        continue;
      } else if (trimmedLine.includes('ACTION VERBS')) {
        currentSection = 'actionVerbs';
        continue;
      } else if (trimmedLine.includes('TECHNICAL SKILLS')) {
        currentSection = 'technicalSkills';
        continue;
      } else if (trimmedLine.includes('CERTIFICATIONS')) {
        currentSection = 'certifications';
        continue;
      } else if (trimmedLine.includes('TOOLS & PLATFORMS')) {
        currentSection = 'toolsPlatforms';
        continue;
      }
      
      // Parse keyword lines
      if (currentRole && currentSection && trimmedLine.includes('"')) {
        const keywords = this.parseKeywords(trimmedLine);
        
        switch (currentSection) {
          case 'core':
            parsedData[currentRole].coreKeywords = keywords;
            break;
          case 'secondary':
            parsedData[currentRole].secondaryKeywords = keywords;
            break;
          case 'tertiary':
            parsedData[currentRole].tertiaryKeywords = keywords;
            break;
          case 'bonus':
            parsedData[currentRole].bonusKeywords = keywords;
            break;
          case 'actionVerbs':
            parsedData[currentRole].actionVerbs = keywords;
            break;
          case 'technicalSkills':
            parsedData[currentRole].technicalSkills = keywords;
            break;
          case 'certifications':
            parsedData[currentRole].certifications = keywords;
            break;
          case 'toolsPlatforms':
            parsedData[currentRole].toolsPlatforms = keywords;
            break;
        }
      }
    }
    
    return parsedData;
  }

  static getTotalKeywordCount(parsedData: ParsedCSVData): number {
    let total = 0;
    Object.values(parsedData).forEach(roleData => {
      total += roleData.coreKeywords.length;
      total += roleData.secondaryKeywords.length;
      total += roleData.tertiaryKeywords.length;
      total += roleData.bonusKeywords.length;
    });
    return total;
  }

  static getRoleKeywordCount(role: string, parsedData: ParsedCSVData): number {
    const roleData = parsedData[role];
    if (!roleData) return 0;
    
    return (
      roleData.coreKeywords.length +
      roleData.secondaryKeywords.length +
      roleData.tertiaryKeywords.length +
      roleData.bonusKeywords.length
    );
  }

  static getAllKeywordsForRole(role: string, parsedData: ParsedCSVData): string[] {
    const roleData = parsedData[role];
    if (!roleData) return [];
    
    return [
      ...roleData.coreKeywords,
      ...roleData.secondaryKeywords,
      ...roleData.tertiaryKeywords,
      ...roleData.bonusKeywords
    ];
  }

  static getKeywordsByCategory(role: string, category: keyof CSVKeywordData, parsedData: ParsedCSVData): string[] {
    const roleData = parsedData[role];
    if (!roleData) return [];
    
    const categoryData = roleData[category];
    return Array.isArray(categoryData) ? categoryData : [];
  }
}
