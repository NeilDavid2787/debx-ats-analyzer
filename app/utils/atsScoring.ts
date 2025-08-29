// ATS Scoring System - Modular and Configurable
export interface ScoringConfig {
  weights: {
    primary: number;
    secondary: number;
    tertiary: number;
  };
  keywordWeight: number;
  skillsWeight: number;
  experienceWeight: number;
  educationWeight: number;
  locationWeight: number;
  certificationWeight: number;
  formattingWeight: number;
  recencyWeight: number;
  quantifiedWeight: number;
  requiresSummary: boolean; // Whether this level requires a summary section
}

export interface ParsedResume {
  contact: ContactInfo;
  summary: string;
  experience: WorkExperience[];
  education: Education[];
  skills: Skill[];
  certifications: Certification[];
  projects: Project[];
  metadata: ResumeMetadata;
}

export interface ContactInfo {
  name: string;
  email: string;
  phone?: string;
  linkedin?: string;
  location?: string;
  website?: string;
}

export interface WorkExperience {
  company: string;
  title: string;
  startDate: string;
  endDate?: string;
  description: string;
  achievements: string[];
  skills: string[];
  industry?: string;
}

export interface Education {
  degree: string;
  institution: string;
  graduationDate: string;
  gpa?: number;
  field: string;
}

export interface Skill {
  name: string;
  level?: 'beginner' | 'intermediate' | 'advanced' | 'expert';
  category: 'technical' | 'soft' | 'industry';
}

export interface Certification {
  name: string;
  issuer: string;
  date: string;
  expiryDate?: string;
}

export interface Project {
  name: string;
  description: string;
  technologies: string[];
  outcomes: string[];
}

export interface ResumeMetadata {
  wordCount: number;
  lineCount: number;
  characterCount: number;
  lastUpdated?: string;
  format: 'txt' | 'pdf' | 'docx' | 'html';
}

export interface JobDescription {
  title: string;
  company: string;
  industry: string;
  requiredSkills: string[];
  preferredSkills: string[];
  requiredExperience: number;
  requiredEducation: string;
  location: string;
  remoteWork: boolean;
  keywords: string[];
  responsibilities: string[];
}

export interface ScoringResult {
  overallScore: number;
  breakdown: {
    primary: number;
    secondary: number;
    tertiary: number;
  };
  detailedScores: {
    keywords: number;
    skills: number;
    experience: number;
    education: number;
    location: number;
    certifications: number;
    formatting: number;
    recency: number;
    quantified: number;
  };
  recommendations: string[];
  matchedKeywords: string[];
  missingKeywords: string[];
  skillGaps: string[];
}

// Default scoring configuration
export const DEFAULT_SCORING_CONFIG: ScoringConfig = {
  weights: {
    primary: 0.70,
    secondary: 0.20,
    tertiary: 0.10,
  },
  keywordWeight: 0.30,
  skillsWeight: 0.25,
  experienceWeight: 0.15,
  educationWeight: 0.10,
  locationWeight: 0.05,
  certificationWeight: 0.05,
  formattingWeight: 0.05,
  recencyWeight: 0.03,
  quantifiedWeight: 0.02,
  requiresSummary: true, // Default to requiring summary (mid-level)
};

// Main ATS Scoring Engine
export class ATSScoringEngine {
  private config: ScoringConfig;

  constructor(config: ScoringConfig = DEFAULT_SCORING_CONFIG) {
    this.config = config;
  }

  // Main scoring method
  public scoreResume(resume: ParsedResume, job: JobDescription): ScoringResult {
    const keywordScore = this.calculateKeywordScore(resume, job);
    const skillsScore = this.calculateSkillsScore(resume, job);
    const experienceScore = this.calculateExperienceScore(resume, job);
    const educationScore = this.calculateEducationScore(resume, job);
    const locationScore = this.calculateLocationScore(resume, job);
    const certificationScore = this.calculateCertificationScore(resume, job);
    const formattingScore = this.calculateFormattingScore(resume);
    const recencyScore = this.calculateRecencyScore(resume);
    const quantifiedScore = this.calculateQuantifiedScore(resume);

    // Calculate weighted scores
    const primaryScore = (
      keywordScore * this.config.keywordWeight +
      skillsScore * this.config.skillsWeight +
      experienceScore * this.config.experienceWeight
    ) / (this.config.keywordWeight + this.config.skillsWeight + this.config.experienceWeight);

    const secondaryScore = (
      educationScore * this.config.educationWeight +
      locationScore * this.config.locationWeight +
      certificationScore * this.config.certificationWeight
    ) / (this.config.educationWeight + this.config.locationWeight + this.config.certificationWeight);

    const tertiaryScore = (
      formattingScore * this.config.formattingWeight +
      recencyScore * this.config.recencyWeight +
      quantifiedScore * this.config.quantifiedWeight
    ) / (this.config.formattingWeight + this.config.recencyWeight + this.config.quantifiedWeight);

    // Calculate overall score
    const overallScore = Math.round(
      primaryScore * this.config.weights.primary +
      secondaryScore * this.config.weights.secondary +
      tertiaryScore * this.config.weights.tertiary
    );

    // Generate recommendations
    const recommendations = this.generateRecommendations({
      keywordScore,
      skillsScore,
      experienceScore,
      educationScore,
      locationScore,
      certificationScore,
      formattingScore,
      recencyScore,
      quantifiedScore,
    }, resume, job);

    return {
      overallScore,
      breakdown: {
        primary: Math.round(primaryScore),
        secondary: Math.round(secondaryScore),
        tertiary: Math.round(tertiaryScore),
      },
      detailedScores: {
        keywords: Math.round(keywordScore),
        skills: Math.round(skillsScore),
        experience: Math.round(experienceScore),
        education: Math.round(educationScore),
        location: Math.round(locationScore),
        certifications: Math.round(certificationScore),
        formatting: Math.round(formattingScore),
        recency: Math.round(recencyScore),
        quantified: Math.round(quantifiedScore),
      },
      recommendations,
      matchedKeywords: this.getMatchedKeywords(resume, job),
      missingKeywords: this.getMissingKeywords(resume, job),
      skillGaps: this.getSkillGaps(resume, job),
    };
  }

  // Keyword scoring (30% weight)
  private calculateKeywordScore(resume: ParsedResume, job: JobDescription): number {
    const resumeText = this.extractResumeText(resume).toLowerCase();
    const requiredKeywords = job.keywords.map(k => k.toLowerCase());
    const matchedKeywords = requiredKeywords.filter(keyword => 
      resumeText.includes(keyword)
    );
    
    return Math.min(100, (matchedKeywords.length / requiredKeywords.length) * 100);
  }

  // Skills scoring (25% weight)
  private calculateSkillsScore(resume: ParsedResume, job: JobDescription): number {
    const resumeSkills = resume.skills.map(s => s.name.toLowerCase());
    const requiredSkills = job.requiredSkills.map(s => s.toLowerCase());
    const preferredSkills = job.preferredSkills.map(s => s.toLowerCase());
    
    let score = 0;
    const totalRequired = requiredSkills.length;
    const totalPreferred = preferredSkills.length;
    
    // Required skills (weighted higher)
    const matchedRequired = requiredSkills.filter(skill => 
      resumeSkills.includes(skill)
    );
    score += (matchedRequired.length / totalRequired) * 70;
    
    // Preferred skills (bonus points)
    const matchedPreferred = preferredSkills.filter(skill => 
      resumeSkills.includes(skill)
    );
    score += (matchedPreferred.length / totalPreferred) * 30;
    
    return Math.min(100, score);
  }

  // Experience scoring (15% weight)
  private calculateExperienceScore(resume: ParsedResume, job: JobDescription): number {
    const totalExperience = this.calculateTotalExperience(resume);
    const requiredExperience = job.requiredExperience;
    
    if (totalExperience >= requiredExperience) {
      return 100;
    } else if (totalExperience >= requiredExperience * 0.7) {
      return 80;
    } else if (totalExperience >= requiredExperience * 0.5) {
      return 60;
    } else {
      return Math.max(20, (totalExperience / requiredExperience) * 40);
    }
  }

  // Education scoring (10% weight)
  private calculateEducationScore(resume: ParsedResume, job: JobDescription): number {
    const requiredEducation = job.requiredEducation.toLowerCase();
    const resumeEducation = resume.education.map(e => e.degree.toLowerCase());
    
    const educationLevels = {
      'high school': 1,
      'associate': 2,
      'bachelor': 3,
      'master': 4,
      'phd': 5,
      'doctorate': 5,
    };
    
    const requiredLevel = educationLevels[requiredEducation as keyof typeof educationLevels] || 3;
    const highestLevel = Math.max(...resumeEducation.map(degree => {
      for (const [level, value] of Object.entries(educationLevels)) {
        if (degree.includes(level)) return value;
      }
      return 0;
    }));
    
    if (highestLevel >= requiredLevel) return 100;
    if (highestLevel >= requiredLevel - 1) return 80;
    if (highestLevel >= requiredLevel - 2) return 60;
    return 30;
  }

  // Location scoring (5% weight)
  private calculateLocationScore(resume: ParsedResume, job: JobDescription): number {
    if (job.remoteWork) return 100;
    
    const resumeLocation = resume.contact.location?.toLowerCase() || '';
    const jobLocation = job.location.toLowerCase();
    
    if (resumeLocation.includes(jobLocation) || jobLocation.includes(resumeLocation)) {
      return 100;
    }
    
    // Check for same state/city
    const resumeParts = resumeLocation.split(',').map(p => p.trim());
    const jobParts = jobLocation.split(',').map(p => p.trim());
    
    const hasCommonPart = resumeParts.some(part => 
      jobParts.includes(part) && part.length > 2
    );
    
    return hasCommonPart ? 70 : 30;
  }

  // Certification scoring (5% weight)
  private calculateCertificationScore(resume: ParsedResume, job: JobDescription): number {
    if (resume.certifications.length === 0) return 0;
    
    const relevantCerts = resume.certifications.filter(cert => {
      const certName = cert.name.toLowerCase();
      const jobKeywords = [...job.keywords, ...job.requiredSkills].map(k => k.toLowerCase());
      return jobKeywords.some(keyword => certName.includes(keyword));
    });
    
    return Math.min(100, (relevantCerts.length / Math.max(resume.certifications.length, 1)) * 100);
  }

  // Formatting scoring (5% weight)
  private calculateFormattingScore(resume: ParsedResume): number {
    let score = 0;
    
    // Word count (optimal: 400-800 words)
    if (resume.metadata.wordCount >= 400 && resume.metadata.wordCount <= 800) {
      score += 40;
    } else if (resume.metadata.wordCount >= 300 && resume.metadata.wordCount <= 1000) {
      score += 30;
    } else {
      score += 20;
    }
    
    // Structure completeness
    const hasSummary = resume.summary.length > 0;
    const hasExperience = resume.experience.length > 0;
    const hasEducation = resume.education.length > 0;
    const hasSkills = resume.skills.length > 0;
    
    score += (hasSummary ? 15 : 0) + (hasExperience ? 15 : 0) + 
             (hasEducation ? 15 : 0) + (hasSkills ? 15 : 0);
    
    return Math.min(100, score);
  }

  // Recency scoring (3% weight)
  private calculateRecencyScore(resume: ParsedResume): number {
    const currentYear = new Date().getFullYear();
    const latestExperience = resume.experience
      .map(exp => parseInt(exp.endDate || exp.startDate))
      .filter(year => !isNaN(year))
      .sort((a, b) => b - a)[0];
    
    if (!latestExperience) return 50;
    
    const yearsAgo = currentYear - latestExperience;
    if (yearsAgo <= 1) return 100;
    if (yearsAgo <= 3) return 80;
    if (yearsAgo <= 5) return 60;
    if (yearsAgo <= 10) return 40;
    return 20;
  }

  // Quantified achievements scoring (2% weight)
  private calculateQuantifiedScore(resume: ParsedResume): number {
    const resumeText = this.extractResumeText(resume);
    const quantifiedPatterns = [
      /\b(increased|improved|boosted|enhanced|grew|expanded)\s+.*?\b\d+%\b/gi,
      /\b(reduced|decreased|lowered|cut|minimized)\s+.*?\b\d+%\b/gi,
      /\b(saved|generated|earned|produced|delivered)\s+\$\d+/gi,
      /\b(managed|led|supervised|oversaw)\s+.*?\b\d+\s+(people|team|members|employees)\b/gi,
      /\b(completed|delivered|finished)\s+.*?\b\d+\s+(projects|tasks|deliverables)\b/gi,
    ];
    
    let quantifiedCount = 0;
    quantifiedPatterns.forEach(pattern => {
      const matches = resumeText.match(pattern);
      if (matches) quantifiedCount += matches.length;
    });
    
    return Math.min(100, (quantifiedCount / 3) * 100);
  }

  // Helper methods
  private extractResumeText(resume: ParsedResume): string {
    return [
      resume.summary,
      ...resume.experience.map(exp => `${exp.title} ${exp.description} ${exp.achievements.join(' ')}`),
      ...resume.education.map(edu => `${edu.degree} ${edu.field}`),
      ...resume.skills.map(skill => skill.name),
      ...resume.certifications.map(cert => cert.name),
      ...resume.projects.map(proj => `${proj.name} ${proj.description} ${proj.technologies.join(' ')}`),
    ].join(' ');
  }

  private calculateTotalExperience(resume: ParsedResume): number {
    return resume.experience.reduce((total, exp) => {
      const start = new Date(exp.startDate).getFullYear();
      const end = exp.endDate ? new Date(exp.endDate).getFullYear() : new Date().getFullYear();
      return total + (end - start);
    }, 0);
  }

  private getMatchedKeywords(resume: ParsedResume, job: JobDescription): string[] {
    const resumeText = this.extractResumeText(resume).toLowerCase();
    return job.keywords.filter(keyword => 
      resumeText.includes(keyword.toLowerCase())
    );
  }

  private getMissingKeywords(resume: ParsedResume, job: JobDescription): string[] {
    const resumeText = this.extractResumeText(resume).toLowerCase();
    return job.keywords.filter(keyword => 
      !resumeText.includes(keyword.toLowerCase())
    );
  }

  private getSkillGaps(resume: ParsedResume, job: JobDescription): string[] {
    const resumeSkills = resume.skills.map(s => s.name.toLowerCase());
    return job.requiredSkills.filter(skill => 
      !resumeSkills.includes(skill.toLowerCase())
    );
  }

  private generateRecommendations(scores: any, resume: ParsedResume, job: JobDescription): string[] {
    const recommendations: string[] = [];
    
    if (scores.keywordScore < 70) {
      recommendations.push(`Add more industry keywords: ${this.getMissingKeywords(resume, job).slice(0, 5).join(', ')}`);
    }
    
    if (scores.skillsScore < 70) {
      recommendations.push(`Include required skills: ${this.getSkillGaps(resume, job).slice(0, 5).join(', ')}`);
    }
    
    if (scores.experienceScore < 70) {
      recommendations.push(`Highlight relevant experience for ${job.title} positions`);
    }
    
    if (scores.educationScore < 70) {
      recommendations.push(`Consider additional education or certifications in ${job.industry}`);
    }
    
    if (scores.quantifiedScore < 50) {
      recommendations.push('Add more quantified achievements with specific metrics and results');
    }
    
    if (recommendations.length === 0) {
      recommendations.push('Excellent resume! Your qualifications closely match the job requirements.');
    }
    
    return recommendations;
  }

  // Configuration management
  public updateConfig(newConfig: Partial<ScoringConfig>): void {
    this.config = { ...this.config, ...newConfig };
  }

  public getConfig(): ScoringConfig {
    return { ...this.config };
  }
}
