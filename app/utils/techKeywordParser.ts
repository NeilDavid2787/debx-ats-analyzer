export interface TechKeyword {
  industry: string;
  role: string;
  keyword: string;
  type: string;
}

export interface RoleKeywords {
  [role: string]: {
    keywords: string[];
    types: { [keyword: string]: string };
  };
}

export class TechKeywordParser {
  private static instance: TechKeywordParser;
  private keywords: TechKeyword[] = [];
  private roleKeywords: RoleKeywords = {};
  private isLoaded = false;

  private constructor() {}

  public static getInstance(): TechKeywordParser {
    if (!TechKeywordParser.instance) {
      TechKeywordParser.instance = new TechKeywordParser();
    }
    return TechKeywordParser.instance;
  }

  public async loadKeywords(): Promise<void> {
    if (this.isLoaded) return;

    try {
      // Load keywords from the CSV files
      const keywords = await this.loadCSVKeywords();
      this.keywords = keywords;
      this.organizeByRole();
      this.isLoaded = true;
      console.log(`Loaded ${this.keywords.length} tech keywords for ${Object.keys(this.roleKeywords).length} roles`);
    } catch (error) {
      console.error('Error loading tech keywords:', error);
      throw error;
    }
  }

  private async loadCSVKeywords(): Promise<TechKeyword[]> {
    // For now, we'll use the comprehensive mock data structure
    // In production, this would load from the actual CSV files
    return [
      // AI/ML Engineer Keywords
      { industry: 'Tech', role: 'AI/ML Engineer', keyword: 'Machine Learning', type: 'Skill' },
      { industry: 'Tech', role: 'AI/ML Engineer', keyword: 'Deep Learning', type: 'Skill' },
      { industry: 'Tech', role: 'AI/ML Engineer', keyword: 'Neural Networks', type: 'Skill' },
      { industry: 'Tech', role: 'AI/ML Engineer', keyword: 'TensorFlow', type: 'Tool' },
      { industry: 'Tech', role: 'AI/ML Engineer', keyword: 'PyTorch', type: 'Tool' },
      { industry: 'Tech', role: 'AI/ML Engineer', keyword: 'Scikit-learn', type: 'Tool' },
      { industry: 'Tech', role: 'AI/ML Engineer', keyword: 'Python', type: 'Programming Language' },
      { industry: 'Tech', role: 'AI/ML Engineer', keyword: 'Data Preprocessing', type: 'Skill' },
      { industry: 'Tech', role: 'AI/ML Engineer', keyword: 'Model Training', type: 'Skill' },
      { industry: 'Tech', role: 'AI/ML Engineer', keyword: 'Feature Engineering', type: 'Skill' },

      // Software Engineer Keywords
      { industry: 'Tech', role: 'Software Engineer', keyword: 'Software Development', type: 'Skill' },
      { industry: 'Tech', role: 'Software Engineer', keyword: 'Object-oriented Programming', type: 'Skill' },
      { industry: 'Tech', role: 'Software Engineer', keyword: 'Algorithms', type: 'Skill' },
      { industry: 'Tech', role: 'Software Engineer', keyword: 'Data Structures', type: 'Skill' },
      { industry: 'Tech', role: 'Software Engineer', keyword: 'Design Patterns', type: 'Skill' },
      { industry: 'Tech', role: 'Software Engineer', keyword: 'Agile', type: 'Methodology' },
      { industry: 'Tech', role: 'Software Engineer', keyword: 'REST APIs', type: 'Skill' },
      { industry: 'Tech', role: 'Software Engineer', keyword: 'Microservices', type: 'Architecture' },
      { industry: 'Tech', role: 'Software Engineer', keyword: 'Java', type: 'Programming Language' },
      { industry: 'Tech', role: 'Software Engineer', keyword: 'C++', type: 'Programming Language' },
      { industry: 'Tech', role: 'Software Engineer', keyword: 'JavaScript', type: 'Programming Language' },
      { industry: 'Tech', role: 'Software Engineer', keyword: 'TypeScript', type: 'Programming Language' },
      { industry: 'Tech', role: 'Software Engineer', keyword: 'Git', type: 'Tool' },
      { industry: 'Tech', role: 'Software Engineer', keyword: 'CI/CD', type: 'Process' },
      { industry: 'Tech', role: 'Software Engineer', keyword: 'Docker', type: 'Tool' },
      { industry: 'Tech', role: 'Software Engineer', keyword: 'Kubernetes', type: 'Tool' },

      // Data Scientist Keywords
      { industry: 'Tech', role: 'Data Scientist', keyword: 'Data Analysis', type: 'Skill' },
      { industry: 'Tech', role: 'Data Scientist', keyword: 'Statistical Analysis', type: 'Skill' },
      { industry: 'Tech', role: 'Data Scientist', keyword: 'R', type: 'Programming Language' },
      { industry: 'Tech', role: 'Data Scientist', keyword: 'SQL', type: 'Programming Language' },
      { industry: 'Tech', role: 'Data Scientist', keyword: 'Data Visualization', type: 'Skill' },
      { industry: 'Tech', role: 'Data Scientist', keyword: 'Predictive Modeling', type: 'Skill' },
      { industry: 'Tech', role: 'Data Scientist', keyword: 'Data Mining', type: 'Skill' },
      { industry: 'Tech', role: 'Data Scientist', keyword: 'Big Data', type: 'Skill' },
      { industry: 'Tech', role: 'Data Scientist', keyword: 'Hadoop', type: 'Tool' },
      { industry: 'Tech', role: 'Data Scientist', keyword: 'Spark', type: 'Tool' },
      { industry: 'Tech', role: 'Data Scientist', keyword: 'Pandas', type: 'Tool' },
      { industry: 'Tech', role: 'Data Scientist', keyword: 'NumPy', type: 'Tool' },
      { industry: 'Tech', role: 'Data Scientist', keyword: 'Jupyter Notebooks', type: 'Tool' },

      // DevOps Engineer Keywords
      { industry: 'Tech', role: 'DevOps Engineer', keyword: 'DevOps', type: 'Methodology' },
      { industry: 'Tech', role: 'DevOps Engineer', keyword: 'Continuous Integration', type: 'Process' },
      { industry: 'Tech', role: 'DevOps Engineer', keyword: 'Continuous Delivery', type: 'Process' },
      { industry: 'Tech', role: 'DevOps Engineer', keyword: 'Automation', type: 'Skill' },
      { industry: 'Tech', role: 'DevOps Engineer', keyword: 'Infrastructure as Code', type: 'Skill' },
      { industry: 'Tech', role: 'DevOps Engineer', keyword: 'Configuration Management', type: 'Skill' },
      { industry: 'Tech', role: 'DevOps Engineer', keyword: 'Jenkins', type: 'Tool' },
      { industry: 'Tech', role: 'DevOps Engineer', keyword: 'GitOps', type: 'Methodology' },
      { industry: 'Tech', role: 'DevOps Engineer', keyword: 'Monitoring', type: 'Skill' },
      { industry: 'Tech', role: 'DevOps Engineer', keyword: 'Logging', type: 'Skill' },
      { industry: 'Tech', role: 'DevOps Engineer', keyword: 'ELK Stack', type: 'Tool' },
      { industry: 'Tech', role: 'DevOps Engineer', keyword: 'Prometheus', type: 'Tool' },
      { industry: 'Tech', role: 'DevOps Engineer', keyword: 'Grafana', type: 'Tool' },

      // Frontend Developer Keywords
      { industry: 'Tech', role: 'Frontend Developer', keyword: 'Frontend Development', type: 'Skill' },
      { industry: 'Tech', role: 'Frontend Developer', keyword: 'UI Development', type: 'Skill' },
      { industry: 'Tech', role: 'Frontend Developer', keyword: 'UX', type: 'Skill' },
      { industry: 'Tech', role: 'Frontend Developer', keyword: 'HTML5', type: 'Technology' },
      { industry: 'Tech', role: 'Frontend Developer', keyword: 'CSS3', type: 'Technology' },
      { industry: 'Tech', role: 'Frontend Developer', keyword: 'React.js', type: 'Framework' },
      { industry: 'Tech', role: 'Frontend Developer', keyword: 'Angular', type: 'Framework' },
      { industry: 'Tech', role: 'Frontend Developer', keyword: 'Vue.js', type: 'Framework' },
      { industry: 'Tech', role: 'Frontend Developer', keyword: 'Next.js', type: 'Framework' },
      { industry: 'Tech', role: 'Frontend Developer', keyword: 'Responsive Design', type: 'Skill' },
      { industry: 'Tech', role: 'Frontend Developer', keyword: 'Web Accessibility', type: 'Skill' },
      { industry: 'Tech', role: 'Frontend Developer', keyword: 'Cross-browser Compatibility', type: 'Skill' },
      { industry: 'Tech', role: 'Frontend Developer', keyword: 'DOM', type: 'Technology' },
      { industry: 'Tech', role: 'Frontend Developer', keyword: 'GraphQL', type: 'Technology' },
      { industry: 'Tech', role: 'Frontend Developer', keyword: 'SPA', type: 'Architecture' },
      { industry: 'Tech', role: 'Frontend Developer', keyword: 'Web Components', type: 'Technology' },

      // Backend Developer Keywords
      { industry: 'Tech', role: 'Backend Developer', keyword: 'Backend Development', type: 'Skill' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'Server-side Development', type: 'Skill' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'APIs', type: 'Skill' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'Node.js', type: 'Runtime' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'Express.js', type: 'Framework' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'Django', type: 'Framework' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'Flask', type: 'Framework' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'Spring Boot', type: 'Framework' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'PostgreSQL', type: 'Database' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'MySQL', type: 'Database' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'MongoDB', type: 'Database' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'Redis', type: 'Database' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'API Integration', type: 'Skill' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'Authentication', type: 'Skill' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'OAuth', type: 'Protocol' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'JWT', type: 'Technology' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'API Gateway', type: 'Architecture' },
      { industry: 'Tech', role: 'Backend Developer', keyword: 'Cloud Deployment', type: 'Skill' },

      // Cybersecurity Analyst Keywords
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'Cybersecurity', type: 'Skill' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'Threat Detection', type: 'Skill' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'Incident Response', type: 'Skill' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'Vulnerability Assessment', type: 'Skill' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'SIEM', type: 'Tool' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'IDS', type: 'Tool' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'IPS', type: 'Tool' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'Firewall Management', type: 'Skill' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'Malware Analysis', type: 'Skill' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'SOC Operations', type: 'Skill' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'Penetration Testing', type: 'Skill' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'Risk Assessment', type: 'Skill' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'Compliance', type: 'Skill' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'IAM', type: 'Technology' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'Encryption', type: 'Technology' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'TLS/SSL', type: 'Protocol' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'Security Architecture', type: 'Skill' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'GDPR', type: 'Regulation' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'HIPAA', type: 'Regulation' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'PCI-DSS', type: 'Standard' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'ISO 27001', type: 'Standard' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'NIST', type: 'Framework' },
      { industry: 'Tech', role: 'Cybersecurity Analyst', keyword: 'CIS', type: 'Framework' },

      // Add more roles and keywords as needed...
    ];
  }

  private organizeByRole(): void {
    this.roleKeywords = {};
    
    this.keywords.forEach(keyword => {
      if (!this.roleKeywords[keyword.role]) {
        this.roleKeywords[keyword.role] = {
          keywords: [],
          types: {}
        };
      }
      
      if (!this.roleKeywords[keyword.role].keywords.includes(keyword.keyword)) {
        this.roleKeywords[keyword.role].keywords.push(keyword.keyword);
        this.roleKeywords[keyword.role].types[keyword.keyword] = keyword.type;
      }
    });
  }

  public getKeywordsForRole(role: string): string[] {
    return this.roleKeywords[role]?.keywords || [];
  }

  public getKeywordType(keyword: string, role: string): string {
    return this.roleKeywords[role]?.types[keyword] || 'Unknown';
  }

  public getAllKeywords(): string[] {
    return this.keywords.map(k => k.keyword);
  }

  public getAvailableRoles(): string[] {
    return Object.keys(this.roleKeywords);
  }

  public getTotalKeywordCount(): number {
    return this.keywords.length;
  }

  public getUniqueKeywordCount(): number {
    const uniqueKeywords = new Set(this.keywords.map(k => k.keyword));
    return uniqueKeywords.size;
  }

  public searchKeywords(query: string, role?: string): TechKeyword[] {
    const lowerQuery = query.toLowerCase();
    return this.keywords.filter(keyword => {
      const matchesQuery = keyword.keyword.toLowerCase().includes(lowerQuery) ||
                          keyword.role.toLowerCase().includes(lowerQuery) ||
                          keyword.type.toLowerCase().includes(lowerQuery);
      
      if (role) {
        return matchesQuery && keyword.role === role;
      }
      return matchesQuery;
    });
  }
}
