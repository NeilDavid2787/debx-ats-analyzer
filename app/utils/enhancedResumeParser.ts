// Enhanced Resume Parser - Comprehensive Data Extraction
import { ParsedResume, ContactInfo, WorkExperience, Education, Skill, Certification, Project, ResumeMetadata } from './atsScoring';

// Enhanced interfaces for more detailed parsing
export interface EnhancedContactInfo extends ContactInfo {
  // Social Media & Professional Networks
  github?: string;
  portfolio?: string;
  twitter?: string;
  instagram?: string;
  facebook?: string;
  behance?: string;
  dribbble?: string;
  
  // Address Details
  fullAddress?: string;
  city?: string;
  state?: string;
  country?: string;
  zipCode?: string;
  
  // Additional Contact Methods
  skype?: string;
  telegram?: string;
  whatsapp?: string;
  secondaryEmail?: string;
  
  // Professional Details
  title?: string; // Current job title
  tagline?: string; // Professional tagline/headline
}

export interface EnhancedWorkExperience extends WorkExperience {
  // Detailed Employment Info
  employmentType?: 'full-time' | 'part-time' | 'contract' | 'freelance' | 'internship' | 'volunteer';
  location?: string;
  companySize?: string;
  companySector?: string;
  reportingTo?: string;
  teamSize?: number;
  
  // Compensation & Growth
  salaryRange?: string;
  promotions?: string[];
  
  // Detailed Responsibilities
  keyResponsibilities?: string[];
  majorProjects?: string[];
  toolsUsed?: string[];
  methodologies?: string[];
  
  // Performance Metrics
  kpis?: string[];
  metrics?: {
    type: string;
    value: string;
    improvement?: string;
  }[];
  
  // Recognition
  awards?: string[];
  recommendations?: string[];
}

export interface EnhancedEducation extends Education {
  // Academic Details
  major?: string;
  minor?: string;
  concentration?: string;
  thesis?: string;
  advisor?: string;
  
  // Performance
  honors?: string[];
  achievements?: string[];
  relevantCoursework?: string[];
  
  // Activities
  extracurriculars?: string[];
  societies?: string[];
  leadership?: string[];
  
  // Location & Type
  location?: string;
  educationType?: 'in-person' | 'online' | 'hybrid';
  accreditation?: string;
}

export interface EnhancedSkill extends Skill {
  // Skill Details
  yearsOfExperience?: number;
  lastUsed?: string;
  proficiencyScore?: number; // 1-10
  
  // Context
  learnedAt?: string; // Where/how learned
  appliedIn?: string[]; // Projects/jobs where used
  certifiedIn?: boolean;
  
  // Skill Grouping
  subcategory?: string;
  relatedSkills?: string[];
}

export interface EnhancedProject extends Project {
  // Project Details
  role?: string;
  duration?: string;
  teamSize?: number;
  budget?: string;
  
  // Project Context
  client?: string;
  industry?: string;
  projectType?: 'personal' | 'professional' | 'academic' | 'open-source';
  
  // Links & Media
  githubUrl?: string;
  liveUrl?: string;
  demoUrl?: string;
  images?: string[];
  
  // Impact & Results
  impact?: string[];
  challenges?: string[];
  learnings?: string[];
}

export interface EnhancedCertification extends Certification {
  verificationUrl?: string;
  credentialId?: string;
  skills?: string[];
  level?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  renewalRequired?: boolean;
  renewalDate?: string;
  cost?: string;
  studyHours?: number;
}

export interface Language {
  name: string;
  proficiency: 'native' | 'fluent' | 'advanced' | 'intermediate' | 'basic';
  certifications?: string[];
  spokenLevel?: string;
  writtenLevel?: string;
}

export interface Patent {
  title: string;
  patentNumber?: string;
  filingDate?: string;
  grantDate?: string;
  inventors?: string[];
  description?: string;
  status?: 'filed' | 'granted' | 'pending';
}

export interface Publication {
  title: string;
  journal?: string;
  conference?: string;
  publicationDate?: string;
  authors?: string[];
  doi?: string;
  url?: string;
  citations?: number;
  type?: 'journal' | 'conference' | 'book' | 'article' | 'blog';
}

export interface Volunteer {
  organization: string;
  role: string;
  startDate: string;
  endDate?: string;
  description: string;
  location?: string;
  hoursPerWeek?: number;
  impact?: string[];
}

export interface Award {
  title: string;
  issuer: string;
  date: string;
  description?: string;
  level?: 'international' | 'national' | 'regional' | 'local' | 'organizational';
  category?: string;
}

export interface Interest {
  category: string;
  items: string[];
  level?: 'casual' | 'serious' | 'professional';
}

export interface Reference {
  name: string;
  title?: string;
  company?: string;
  email?: string;
  phone?: string;
  relationship: string;
}

// Enhanced Resume Structure
export interface EnhancedParsedResume {
  // Core Information
  contact: EnhancedContactInfo;
  summary: string;
  
  // Professional Experience
  experience: EnhancedWorkExperience[];
  education: EnhancedEducation[];
  skills: EnhancedSkill[];
  certifications: Certification[];
  projects: EnhancedProject[];
  
  // Additional Sections
  languages?: Language[];
  patents?: Patent[];
  publications?: Publication[];
  volunteer?: Volunteer[];
  awards?: Award[];
  interests?: Interest[];
  references?: Reference[];
  
  // Resume Quality Metrics
  metadata: EnhancedResumeMetadata;
}

export interface EnhancedResumeMetadata extends ResumeMetadata {
  // File Information
  fileName?: string;
  fileSize?: number;
  createdDate?: string;
  modifiedDate?: string;
  
  // Content Analysis
  readabilityScore?: number;
  grammarScore?: number;
  uniqueWords?: number;
  sentenceCount?: number;
  paragraphCount?: number;
  
  // Structure Analysis
  sectionsFound: string[];
  sectionsOrder: string[];
  hasSummary: boolean;
  hasObjective: boolean;
  
  // Formatting Analysis
  bulletPointsUsed?: number;
  numberedListsUsed?: number;
  boldText?: number;
  italicText?: number;
  
  // Content Quality
  actionVerbsCount?: number;
  quantifiedAchievements?: number;
  keywordDensity?: number;
  
  // ATS Compatibility
  atsCompatibilityScore?: number;
  potentialParsingIssues?: string[];
  
  // Professional Assessment
  experienceYears?: number;
  careerLevel?: 'entry' | 'mid' | 'senior' | 'executive';
  industryFocus?: string[];
}

export class EnhancedResumeParser {
  
  // Main enhanced parsing method
  public parseResume(text: string, format: 'txt' | 'pdf' | 'docx' | 'html' = 'txt'): EnhancedParsedResume {
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    
    return {
      contact: this.extractEnhancedContactInfo(text, lines),
      summary: this.extractSummary(text, lines),
      experience: this.extractEnhancedWorkExperience(text, lines),
      education: this.extractEnhancedEducation(text, lines),
      skills: this.extractEnhancedSkills(text, lines),
      certifications: this.extractCertifications(text, lines),
      projects: this.extractEnhancedProjects(text, lines),
      languages: this.extractLanguages(text, lines),
      patents: this.extractPatents(text, lines),
      publications: this.extractPublications(text, lines),
      volunteer: this.extractVolunteerWork(text, lines),
      awards: this.extractAwards(text, lines),
      interests: this.extractInterests(text, lines),
      references: this.extractReferences(text, lines),
      metadata: this.extractEnhancedMetadata(text, lines, format),
    };
  }

  // Enhanced Contact Information Extraction
  private extractSummary(text: string, lines: string[]): string {
    // Look for summary/profile/objective sections
    const summaryPatterns = [
      /(?:summary|profile|objective|overview|executive\s+summary)[\s:]*\n?([^\n]+(?:\n[^\n]+)*)/i,
      /(?:professional\s+summary|career\s+objective)[\s:]*\n?([^\n]+(?:\n[^\n]+)*)/i
    ];
    
    for (const pattern of summaryPatterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
    
    // If no explicit summary section, try to extract first meaningful paragraph
    const paragraphs = text.split(/\n\s*\n/);
    for (const paragraph of paragraphs) {
      const trimmed = paragraph.trim();
      if (trimmed.length > 50 && trimmed.length < 300 && 
          !trimmed.match(/^(name|email|phone|address|linkedin|github)/i)) {
        return trimmed;
      }
    }
    
    return '';
  }

  private extractEnhancedContactInfo(text: string, lines: string[]): EnhancedContactInfo {
    const contact: EnhancedContactInfo = { name: '', email: '' };

    // Basic contact info
    if (lines.length > 0) {
      const firstLine = lines[0].trim();
      if (firstLine.length > 0 && !firstLine.includes('@') && !firstLine.includes('http')) {
        contact.name = firstLine.split(' ').slice(0, 2).join(' ');
      }
    }

    // Email extraction
    const emailMatch = text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g);
    if (emailMatch) {
      contact.email = emailMatch[0];
      if (emailMatch.length > 1) contact.secondaryEmail = emailMatch[1];
    }

    // Phone extraction (multiple formats)
    const phonePatterns = [
      /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g,
      /\(\d{3}\)\s?\d{3}[-.\s]?\d{4}/g,
      /\+\d{1,3}[-.\s]?\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/g
    ];
    
    phonePatterns.forEach(pattern => {
      const phoneMatch = text.match(pattern);
      if (phoneMatch && !contact.phone) {
        contact.phone = phoneMatch[0];
      }
    });

    // Social Media & Professional Networks
    contact.linkedin = this.extractUrl(text, /linkedin\.com\/in\/[a-zA-Z0-9-]+/i);
    contact.github = this.extractUrl(text, /github\.com\/[a-zA-Z0-9-]+/i);
    contact.portfolio = this.extractUrl(text, /portfolio|personal.*site/i);
    contact.twitter = this.extractUrl(text, /twitter\.com\/[a-zA-Z0-9_]+/i);
    contact.behance = this.extractUrl(text, /behance\.net\/[a-zA-Z0-9_]+/i);
    contact.dribbble = this.extractUrl(text, /dribbble\.com\/[a-zA-Z0-9_]+/i);

    // Address components
    const addressMatch = text.match(/\d+\s+[A-Za-z\s]+,\s*[A-Z][a-z]+,?\s*[A-Z]{2}\s*\d{5}/);
    if (addressMatch) {
      contact.fullAddress = addressMatch[0];
    }

    // City, State extraction
    const locationMatch = text.match(/\b([A-Z][a-z]+),\s*([A-Z]{2})\b/);
    if (locationMatch) {
      contact.city = locationMatch[1];
      contact.state = locationMatch[2];
      contact.location = `${locationMatch[1]}, ${locationMatch[2]}`;
    }

    // ZIP code
    const zipMatch = text.match(/\b\d{5}(-\d{4})?\b/);
    if (zipMatch) contact.zipCode = zipMatch[0];

    // Professional title/tagline
    const titlePatterns = [
      /^(senior|junior|lead|principal|chief)\s+[a-z\s]+/i,
      /software engineer|data scientist|product manager|designer/i,
      /developer|analyst|consultant|specialist/i
    ];
    
    titlePatterns.forEach(pattern => {
      const titleMatch = text.match(pattern);
      if (titleMatch && !contact.title) {
        contact.title = titleMatch[0];
      }
    });

    return contact;
  }

  // Enhanced Work Experience Extraction
  private extractEnhancedWorkExperience(text: string, lines: string[]): EnhancedWorkExperience[] {
    const experiences: EnhancedWorkExperience[] = [];
    // Enhanced parsing logic here...
    
    // For now, return basic structure
    return [];
  }

  // Enhanced Skills Extraction
  private extractEnhancedEducation(text: string, lines: string[]): EnhancedEducation[] {
    const education: EnhancedEducation[] = [];
    
    // Look for education section
    const educationSection = this.extractSection(text, 'education');
    if (!educationSection) return education;
    
    // Split into individual education entries
    const entries = educationSection.split(/\n\s*\n/);
    
    for (const entry of entries) {
      const lines = entry.split('\n').map(line => line.trim()).filter(line => line);
      if (lines.length < 2) continue;
      
      const edu: EnhancedEducation = {
        degree: '',
        institution: '',
        graduationDate: '',
        field: '',
        gpa: undefined
      };
      
      // First line usually contains degree and institution
      const firstLine = lines[0];
      const degreeMatch = firstLine.match(/([^,]+)(?:,\s*([^,]+))?/);
      if (degreeMatch) {
        edu.degree = degreeMatch[1].trim();
        if (degreeMatch[2]) {
          edu.institution = degreeMatch[2].trim();
        }
      }
      
      // Look for dates (graduation year)
      const dateMatch = entry.match(/(?:19|20)\d{2}/);
      if (dateMatch) {
        edu.graduationDate = dateMatch[0];
      }
      
      // Look for field of study
      const fieldMatch = entry.match(/(?:in|of|majoring\s+in)\s+([^,\n]+)/i);
      if (fieldMatch) {
        edu.field = fieldMatch[1].trim();
      }
      
      // Look for GPA
      const gpaMatch = entry.match(/GPA[:\s]*([0-4]\.[0-9]{1,2})/i);
      if (gpaMatch) {
        edu.gpa = parseFloat(gpaMatch[1]);
      }
      
      if (edu.degree || edu.institution) {
        education.push(edu);
      }
    }
    
    return education;
  }

  private extractCertifications(text: string, lines: string[]): EnhancedCertification[] {
    const certifications: EnhancedCertification[] = [];
    
    // Look for certifications section
    const certSection = this.extractSection(text, 'certifications') || this.extractSection(text, 'certificates');
    if (!certSection) return certifications;
    
    // Split into individual certification entries
    const entries = certSection.split(/\n\s*\n/);
    
    for (const entry of entries) {
      const lines = entry.split('\n').map(line => line.trim()).filter(line => line);
      if (lines.length < 1) continue;
      
      const cert: EnhancedCertification = {
        name: '',
        issuer: '',
        date: '',
        expiryDate: undefined
      };
      
      // First line usually contains certification name
      cert.name = lines[0];
      
      // Look for issuer
      const issuerMatch = entry.match(/(?:by|from|issued\s+by)\s+([^,\n]+)/i);
      if (issuerMatch) {
        cert.issuer = issuerMatch[1].trim();
      }
      
      // Look for dates
      const dateMatch = entry.match(/(?:19|20)\d{2}/g);
      if (dateMatch && dateMatch.length > 0) {
        cert.date = dateMatch[0];
        if (dateMatch.length > 1) {
          cert.expiryDate = dateMatch[1];
        }
      }
      
      if (cert.name) {
        certifications.push(cert);
      }
    }
    
    return certifications;
  }

  private extractEnhancedProjects(text: string, lines: string[]): EnhancedProject[] {
    const projects: EnhancedProject[] = [];
    
    // Look for projects section
    const projectSection = this.extractSection(text, 'projects') || this.extractSection(text, 'portfolio');
    if (!projectSection) return projects;
    
    // Split into individual project entries
    const entries = projectSection.split(/\n\s*\n/);
    
    for (const entry of entries) {
      const lines = entry.split('\n').map(line => line.trim()).filter(line => line);
      if (lines.length < 1) continue;
      
      const project: EnhancedProject = {
        name: '',
        description: '',
        technologies: [],
        outcomes: []
      };
      
      // First line usually contains project name
      project.name = lines[0];
      
      // Look for description in subsequent lines
      const descLines = lines.slice(1).filter(line => 
        !line.match(/^(technologies?|tools?|languages?|frameworks?|outcomes?|results?)/i)
      );
      if (descLines.length > 0) {
        project.description = descLines.join(' ');
      }
      
      // Look for technologies
      const techMatch = entry.match(/(?:technologies?|tools?|languages?|frameworks?)[\s:]*([^,\n]+(?:,\s*[^,\n]+)*)/i);
      if (techMatch) {
        project.technologies = techMatch[1].split(',').map(tech => tech.trim());
      }
      
      // Look for outcomes/results
      const outcomeMatch = entry.match(/(?:outcomes?|results?|achievements?)[\s:]*([^,\n]+(?:,\s*[^,\n]+)*)/i);
      if (outcomeMatch) {
        project.outcomes = outcomeMatch[1].split(',').map(outcome => outcome.trim());
      }
      
      // Look for URL
      const urlMatch = entry.match(/https?:\/\/[^\s\n]+/);
      if (urlMatch) {
        project.liveUrl = urlMatch[0];
      }
      
      if (project.name) {
        projects.push(project);
      }
    }
    
    return projects;
  }

  private extractEnhancedSkills(text: string, lines: string[]): EnhancedSkill[] {
    const skills: EnhancedSkill[] = [];
    
    // Technical skills with experience levels
    const technicalSkills = [
      // Programming Languages
      'JavaScript', 'Python', 'Java', 'C++', 'C#', 'PHP', 'Ruby', 'Go', 'Rust', 'Swift', 'Kotlin',
      'TypeScript', 'Scala', 'R', 'MATLAB', 'Perl', 'Shell Scripting', 'PowerShell',
      
      // Web Technologies
      'React', 'Angular', 'Vue.js', 'Node.js', 'Express.js', 'Django', 'Flask', 'Spring Boot',
      'Laravel', 'Ruby on Rails', 'ASP.NET', 'GraphQL', 'REST APIs', 'WebSockets',
      
      // Databases
      'MySQL', 'PostgreSQL', 'MongoDB', 'Redis', 'Elasticsearch', 'Cassandra', 'DynamoDB',
      'Oracle', 'SQL Server', 'SQLite', 'Neo4j', 'InfluxDB',
      
      // Cloud & DevOps
      'AWS', 'Azure', 'Google Cloud', 'Docker', 'Kubernetes', 'Jenkins', 'GitLab CI/CD',
      'Terraform', 'Ansible', 'Chef', 'Puppet', 'Prometheus', 'Grafana',
      
      // Data & Analytics
      'Pandas', 'NumPy', 'Scikit-learn', 'TensorFlow', 'PyTorch', 'Spark', 'Hadoop',
      'Tableau', 'Power BI', 'D3.js', 'Apache Kafka', 'Apache Airflow'
    ];

    // Extract skills with context
    technicalSkills.forEach(skillName => {
      if (text.toLowerCase().includes(skillName.toLowerCase())) {
        const skill: EnhancedSkill = {
          name: skillName,
          category: this.categorizeSkill(skillName),
          level: this.extractSkillLevel(text, skillName),
          yearsOfExperience: this.extractYearsOfExperience(text, skillName),
          lastUsed: this.extractLastUsed(text, skillName),
          proficiencyScore: this.calculateProficiencyScore(text, skillName)
        };
        skills.push(skill);
      }
    });

    return skills;
  }

  // Language Skills Extraction
  private extractLanguages(text: string, lines: string[]): Language[] {
    const languages: Language[] = [];
    const languageKeywords = ['languages', 'language skills', 'linguistic'];
    
    // Common languages
    const commonLanguages = [
      'English', 'Spanish', 'French', 'German', 'Italian', 'Portuguese', 'Russian',
      'Chinese', 'Mandarin', 'Japanese', 'Korean', 'Arabic', 'Hindi', 'Dutch'
    ];

    // Proficiency indicators
    const proficiencyMap = {
      'native': /native|mother tongue|first language/i,
      'fluent': /fluent|fluency|professional working/i,
      'advanced': /advanced|proficient|professional/i,
      'intermediate': /intermediate|conversational|working knowledge/i,
      'basic': /basic|elementary|beginner/i
    };

    commonLanguages.forEach(lang => {
      if (text.toLowerCase().includes(lang.toLowerCase())) {
        let proficiency: Language['proficiency'] = 'intermediate'; // default
        
        // Determine proficiency level
        for (const [level, pattern] of Object.entries(proficiencyMap)) {
          if (pattern.test(text)) {
            proficiency = level as Language['proficiency'];
            break;
          }
        }

        languages.push({
          name: lang,
          proficiency,
          spokenLevel: this.extractLanguageLevel(text, lang, 'spoken'),
          writtenLevel: this.extractLanguageLevel(text, lang, 'written')
        });
      }
    });

    return languages;
  }

  // Patents Extraction
  private extractPatents(text: string, lines: string[]): Patent[] {
    const patents: Patent[] = [];
    const patentKeywords = ['patent', 'invention', 'intellectual property'];
    
    // Patent number patterns
    const patentPatterns = [
      /US\s?\d{7,8}/gi,
      /EP\s?\d{7}/gi,
      /WO\s?\d{4}\/\d{6}/gi
    ];

    patentPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => {
          patents.push({
            title: this.extractPatentTitle(text, match),
            patentNumber: match,
            status: 'granted' // default assumption
          });
        });
      }
    });

    return patents;
  }

  // Publications Extraction
  private extractPublications(text: string, lines: string[]): Publication[] {
    const publications: Publication[] = [];
    
    // DOI pattern
    const doiPattern = /10\.\d{4,}\/[^\s]+/g;
    const doiMatches = text.match(doiPattern);
    
    if (doiMatches) {
      doiMatches.forEach(doi => {
        publications.push({
          title: this.extractPublicationTitle(text, doi),
          doi: doi,
          type: 'journal' // default
        });
      });
    }

    // Conference papers
    const conferencePattern = /proceedings|conference|symposium|workshop/gi;
    if (conferencePattern.test(text)) {
      // Extract conference publications
    }

    return publications;
  }

  // Awards & Recognition Extraction
  private extractAwards(text: string, lines: string[]): Award[] {
    const awards: Award[] = [];
    const awardKeywords = [
      'award', 'recognition', 'honor', 'achievement', 'winner', 'recipient',
      'scholarship', 'fellowship', 'grant', 'prize'
    ];

    awardKeywords.forEach(keyword => {
      const pattern = new RegExp(`${keyword}[^.]*`, 'gi');
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => {
          awards.push({
            title: match.trim(),
            issuer: this.extractAwardIssuer(text, match),
            date: this.extractDate(match),
            level: this.classifyAwardLevel(match)
          });
        });
      }
    });

    return awards;
  }

  // Volunteer Work Extraction
  private extractVolunteerWork(text: string, lines: string[]): Volunteer[] {
    const volunteer: Volunteer[] = [];
    const volunteerKeywords = ['volunteer', 'community service', 'pro bono', 'charity'];
    
    // Implementation for volunteer work extraction
    return volunteer;
  }

  // Interests Extraction
  private extractInterests(text: string, lines: string[]): Interest[] {
    const interests: Interest[] = [];
    const interestCategories = {
      'Sports': ['football', 'basketball', 'tennis', 'golf', 'running', 'cycling', 'swimming'],
      'Technology': ['coding', 'programming', 'gaming', 'robotics', 'AI', 'blockchain'],
      'Arts': ['painting', 'drawing', 'photography', 'music', 'theater', 'dance'],
      'Travel': ['travel', 'backpacking', 'hiking', 'camping', 'exploring'],
      'Reading': ['reading', 'books', 'literature', 'journalism', 'writing']
    };

    Object.entries(interestCategories).forEach(([category, items]) => {
      const foundItems = items.filter(item => 
        text.toLowerCase().includes(item.toLowerCase())
      );
      
      if (foundItems.length > 0) {
        interests.push({
          category,
          items: foundItems,
          level: 'casual' // default
        });
      }
    });

    return interests;
  }

  // References Extraction
  private extractReferences(text: string, lines: string[]): Reference[] {
    const references: Reference[] = [];
    
    if (text.toLowerCase().includes('references available upon request')) {
      // Standard reference line
      return references;
    }

    // Extract actual reference details if provided
    const referenceSection = this.extractSection(text, 'references');
    if (referenceSection) {
      // Parse individual references
    }

    return references;
  }

  // Enhanced Metadata Extraction
  private extractEnhancedMetadata(text: string, lines: string[], format: string): EnhancedResumeMetadata {
    const basicMetadata = {
      wordCount: text.split(/\s+/).filter(word => word.length > 0).length,
      lineCount: lines.length,
      characterCount: text.length,
      format: format as 'txt' | 'pdf' | 'docx' | 'html',
    };

    return {
      ...basicMetadata,
      sectionsFound: this.identifyAllSections(text),
      sectionsOrder: this.getSectionOrder(lines),
      hasSummary: /summary|profile|objective|overview/i.test(text),
      hasObjective: /objective|career goal/i.test(text),
      readabilityScore: this.calculateReadabilityScore(text),
      grammarScore: this.calculateGrammarScore(text),
      uniqueWords: new Set(text.toLowerCase().split(/\s+/)).size,
      sentenceCount: text.split(/[.!?]+/).filter(s => s.trim().length > 0).length,
      actionVerbsCount: this.countActionVerbs(text),
      quantifiedAchievements: this.countQuantifiedAchievements(text),
      atsCompatibilityScore: this.calculateATSCompatibility(text),
      experienceYears: this.calculateTotalExperience(text),
      careerLevel: this.determineCareerLevel(text),
      industryFocus: this.identifyIndustries(text)
    };
  }

  // Helper Methods
  private extractUrl(text: string, pattern: RegExp): string | undefined {
    const match = text.match(pattern);
    return match ? `https://${match[0]}` : undefined;
  }

  private categorizeSkill(skill: string): 'technical' | 'soft' | 'industry' {
    const technicalSkills = ['javascript', 'python', 'react', 'sql', 'aws'];
    const softSkills = ['leadership', 'communication', 'teamwork'];
    
    if (technicalSkills.some(tech => skill.toLowerCase().includes(tech))) return 'technical';
    if (softSkills.some(soft => skill.toLowerCase().includes(soft))) return 'soft';
    return 'industry';
  }

  private extractSkillLevel(text: string, skill: string): 'beginner' | 'intermediate' | 'advanced' | 'expert' | undefined {
    const context = this.getContextAroundSkill(text, skill);
    
    if (/expert|master|senior|lead/i.test(context)) return 'expert';
    if (/advanced|proficient|experienced/i.test(context)) return 'advanced';
    if (/intermediate|familiar/i.test(context)) return 'intermediate';
    if (/beginner|basic|learning/i.test(context)) return 'beginner';
    
    return undefined;
  }

  private extractYearsOfExperience(text: string, skill: string): number | undefined {
    const context = this.getContextAroundSkill(text, skill);
    const yearsMatch = context.match(/(\d+)\+?\s*years?/i);
    return yearsMatch ? parseInt(yearsMatch[1]) : undefined;
  }

  private getContextAroundSkill(text: string, skill: string): string {
    const index = text.toLowerCase().indexOf(skill.toLowerCase());
    if (index === -1) return '';
    
    const start = Math.max(0, index - 50);
    const end = Math.min(text.length, index + skill.length + 50);
    return text.substring(start, end);
  }

  private calculateProficiencyScore(text: string, skill: string): number {
    // Implementation for proficiency scoring
    return 5; // default
  }

  private extractLastUsed(text: string, skill: string): string | undefined {
    // Implementation for last used extraction
    return undefined;
  }

  private extractLanguageLevel(text: string, language: string, type: 'spoken' | 'written'): string | undefined {
    // Implementation for language level extraction
    return undefined;
  }

  private identifyAllSections(text: string): string[] {
    const sections = [
      'summary', 'objective', 'experience', 'education', 'skills', 
      'projects', 'certifications', 'languages', 'awards', 'publications',
      'patents', 'volunteer', 'interests', 'references'
    ];
    
    return sections.filter(section => {
      const pattern = new RegExp(section, 'i');
      return pattern.test(text);
    });
  }

  private getSectionOrder(lines: string[]): string[] {
    // Implementation for section order detection
    return [];
  }

  private calculateReadabilityScore(text: string): number {
    // Flesch Reading Ease implementation
    return 0;
  }

  private calculateGrammarScore(text: string): number {
    // Basic grammar scoring implementation
    return 0;
  }

  private countActionVerbs(text: string): number {
    const actionVerbs = [
      'achieved', 'analyzed', 'built', 'created', 'designed', 'developed',
      'implemented', 'improved', 'increased', 'led', 'managed', 'optimized'
    ];
    
    return actionVerbs.filter(verb => 
      text.toLowerCase().includes(verb)
    ).length;
  }

  private countQuantifiedAchievements(text: string): number {
    const quantifiedPatterns = [
      /\d+%/g,
      /\$\d+/g,
      /\d+\s*(million|thousand|k|m)/gi,
      /\d+\s*(users|customers|clients)/gi
    ];
    
    let count = 0;
    quantifiedPatterns.forEach(pattern => {
      const matches = text.match(pattern);
      if (matches) count += matches.length;
    });
    
    return count;
  }

  private calculateATSCompatibility(text: string): number {
    let score = 100;
    
    // Deduct points for ATS unfriendly elements
    if (/[^\w\s.,!?;:-]/.test(text)) score -= 10; // Special characters
    if (text.includes('\t')) score -= 5; // Tabs
    if (/\s{3,}/.test(text)) score -= 5; // Multiple spaces
    
    return Math.max(0, score);
  }

  private calculateTotalExperience(text: string): number {
    const yearMatches = text.match(/(\d{4})\s*[-–]\s*(\d{4}|present)/gi);
    if (!yearMatches) return 0;
    
    let totalYears = 0;
    yearMatches.forEach(match => {
      const years = match.match(/\d{4}/g);
      if (years && years.length >= 2) {
        const start = parseInt(years[0]);
        const end = years[1] === 'present' ? new Date().getFullYear() : parseInt(years[1]);
        totalYears += (end - start);
      }
    });
    
    return totalYears;
  }

  private determineCareerLevel(text: string): 'entry' | 'mid' | 'senior' | 'executive' {
    if (/ceo|cto|cfo|president|director|vp|vice president/i.test(text)) return 'executive';
    if (/senior|lead|principal|manager/i.test(text)) return 'senior';
    if (/junior|associate|entry|intern/i.test(text)) return 'entry';
    return 'mid';
  }

  private identifyIndustries(text: string): string[] {
    const industries = {
      'Technology': ['software', 'tech', 'IT', 'computer', 'digital'],
      'Finance': ['banking', 'finance', 'investment', 'trading', 'insurance'],
      'Healthcare': ['healthcare', 'medical', 'hospital', 'clinical', 'pharmaceutical'],
      'Education': ['education', 'teaching', 'academic', 'university', 'school'],
      'Manufacturing': ['manufacturing', 'production', 'industrial', 'factory'],
      'Retail': ['retail', 'sales', 'customer service', 'merchandising']
    };
    
    const foundIndustries: string[] = [];
    Object.entries(industries).forEach(([industry, keywords]) => {
      if (keywords.some(keyword => text.toLowerCase().includes(keyword))) {
        foundIndustries.push(industry);
      }
    });
    
    return foundIndustries;
  }

  private extractSection(text: string, sectionName: string): string | null {
    const pattern = new RegExp(`${sectionName}[^a-z]*`, 'i');
    const match = text.match(pattern);
    return match ? match[0] : null;
  }

  private extractPatentTitle(text: string, patentNumber: string): string {
    // Implementation for patent title extraction
    return `Patent ${patentNumber}`;
  }

  private extractPublicationTitle(text: string, doi: string): string {
    // Implementation for publication title extraction
    return `Publication with DOI: ${doi}`;
  }

  private extractAwardIssuer(text: string, award: string): string {
    // Implementation for award issuer extraction
    return 'Unknown';
  }

  private extractDate(text: string): string {
    const dateMatch = text.match(/\d{4}/);
    return dateMatch ? dateMatch[0] : new Date().getFullYear().toString();
  }

  private classifyAwardLevel(award: string): Award['level'] {
    if (/international|global|world/i.test(award)) return 'international';
    if (/national|country/i.test(award)) return 'national';
    if (/regional|state/i.test(award)) return 'regional';
    if (/local|city/i.test(award)) return 'local';
    return 'organizational';
  }
}
