// Scoring Configurations for Different Industries and Job Levels
import { ScoringConfig } from '../utils/atsScoring';

// Base configuration for student/fresher positions
export const STUDENT_FRESHER_CONFIG: ScoringConfig = {
  weights: {
    primary: 0.60,
    secondary: 0.30,
    tertiary: 0.10,
  },
  keywordWeight: 0.20,
  skillsWeight: 0.25,
  experienceWeight: 0.15,
  educationWeight: 0.20,
  locationWeight: 0.05,
  certificationWeight: 0.05,
  formattingWeight: 0.05,
  recencyWeight: 0.03,
  quantifiedWeight: 0.02,
  // Students/freshers don't require summary section
  requiresSummary: false,
};

// Base configuration for entry-level positions
export const ENTRY_LEVEL_CONFIG: ScoringConfig = {
  weights: {
    primary: 0.65,
    secondary: 0.25,
    tertiary: 0.10,
  },
  keywordWeight: 0.25,
  skillsWeight: 0.25,
  experienceWeight: 0.15,
  educationWeight: 0.15,
  locationWeight: 0.05,
  certificationWeight: 0.05,
  formattingWeight: 0.05,
  recencyWeight: 0.03,
  quantifiedWeight: 0.02,
  // Entry level doesn't require summary section
  requiresSummary: false,
};

// Configuration for mid-level positions
export const MID_LEVEL_CONFIG: ScoringConfig = {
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
  // Mid level requires summary section
  requiresSummary: true,
};

// Configuration for senior-level positions
export const SENIOR_LEVEL_CONFIG: ScoringConfig = {
  weights: {
    primary: 0.75,
    secondary: 0.20,
    tertiary: 0.05,
  },
  keywordWeight: 0.25,
  skillsWeight: 0.20,
  experienceWeight: 0.30,
  educationWeight: 0.10,
  locationWeight: 0.05,
  certificationWeight: 0.05,
  formattingWeight: 0.03,
  recencyWeight: 0.01,
  quantifiedWeight: 0.01,
  // Senior level requires summary section
  requiresSummary: true,
};

// Industry-specific configurations
export const TECH_INDUSTRY_CONFIG: ScoringConfig = {
  weights: {
    primary: 0.75,
    secondary: 0.20,
    tertiary: 0.05,
  },
  keywordWeight: 0.35,
  skillsWeight: 0.30,
  experienceWeight: 0.10,
  educationWeight: 0.10,
  locationWeight: 0.05,
  certificationWeight: 0.05,
  formattingWeight: 0.03,
  recencyWeight: 0.01,
  quantifiedWeight: 0.01,
  // Tech industry typically requires summary for mid+ levels
  requiresSummary: true,
};

export const FINANCE_INDUSTRY_CONFIG: ScoringConfig = {
  weights: {
    primary: 0.70,
    secondary: 0.25,
    tertiary: 0.05,
  },
  keywordWeight: 0.25,
  skillsWeight: 0.20,
  experienceWeight: 0.25,
  educationWeight: 0.15,
  locationWeight: 0.05,
  certificationWeight: 0.10,
  formattingWeight: 0.05,
  recencyWeight: 0.02,
  quantifiedWeight: 0.03,
  // Finance industry requires summary for mid+ levels
  requiresSummary: true,
};

export const HEALTHCARE_INDUSTRY_CONFIG: ScoringConfig = {
  weights: {
    primary: 0.65,
    secondary: 0.30,
    tertiary: 0.05,
  },
  keywordWeight: 0.20,
  skillsWeight: 0.20,
  experienceWeight: 0.25,
  educationWeight: 0.20,
  locationWeight: 0.05,
  certificationWeight: 0.10,
  formattingWeight: 0.05,
  recencyWeight: 0.02,
  quantifiedWeight: 0.03,
  // Healthcare industry requires summary for mid+ levels
  requiresSummary: true,
};

export const EDUCATION_INDUSTRY_CONFIG: ScoringConfig = {
  weights: {
    primary: 0.60,
    secondary: 0.35,
    tertiary: 0.05,
  },
  keywordWeight: 0.20,
  skillsWeight: 0.20,
  experienceWeight: 0.20,
  educationWeight: 0.25,
  locationWeight: 0.05,
  certificationWeight: 0.10,
  formattingWeight: 0.05,
  recencyWeight: 0.02,
  quantifiedWeight: 0.03,
  // Education industry requires summary for mid+ levels
  requiresSummary: true,
};

// Function to get appropriate config based on industry and experience level
export function getScoringConfig(industry: string, experienceLevel: string): ScoringConfig {
  // First, determine experience level config
  let baseConfig: ScoringConfig;
  
  switch (experienceLevel.toLowerCase()) {
    case 'student':
    case 'fresher':
    case 'intern':
      baseConfig = STUDENT_FRESHER_CONFIG;
      break;
    case 'entry':
    case 'entry-level':
      baseConfig = ENTRY_LEVEL_CONFIG;
      break;
    case 'mid':
    case 'mid-level':
      baseConfig = MID_LEVEL_CONFIG;
      break;
    case 'senior':
    case 'senior-level':
      baseConfig = SENIOR_LEVEL_CONFIG;
      break;
    case 'executive':
    case 'lead':
      baseConfig = SENIOR_LEVEL_CONFIG; // Use senior config for executives
      break;
    default:
      baseConfig = MID_LEVEL_CONFIG;
  }
  
  // Then, apply industry-specific adjustments
  switch (industry.toLowerCase()) {
    case 'technology':
    case 'tech':
      return TECH_INDUSTRY_CONFIG;
    case 'finance':
    case 'financial services':
      return FINANCE_INDUSTRY_CONFIG;
    case 'healthcare':
    case 'health':
      return HEALTHCARE_INDUSTRY_CONFIG;
    case 'education':
    case 'academic':
      return EDUCATION_INDUSTRY_CONFIG;
    default:
      return baseConfig;
  }
}

// Custom configuration builder for fine-tuning
export class ScoringConfigBuilder {
  private config: Partial<ScoringConfig> = {};
  
  setPrimaryWeight(weight: number): ScoringConfigBuilder {
    this.config.weights = { 
      primary: weight, 
      secondary: this.config.weights?.secondary ?? 0.20, 
      tertiary: this.config.weights?.tertiary ?? 0.10 
    };
    return this;
  }
  
  setSecondaryWeight(weight: number): ScoringConfigBuilder {
    this.config.weights = { 
      primary: this.config.weights?.primary ?? 0.70, 
      secondary: weight, 
      tertiary: this.config.weights?.tertiary ?? 0.10 
    };
    return this;
  }
  
  setTertiaryWeight(weight: number): ScoringConfigBuilder {
    this.config.weights = { 
      primary: this.config.weights?.primary ?? 0.70, 
      secondary: this.config.weights?.secondary ?? 0.20, 
      tertiary: weight 
    };
    return this;
  }
  
  setKeywordWeight(weight: number): ScoringConfigBuilder {
    this.config.keywordWeight = weight;
    return this;
  }
  
  setSkillsWeight(weight: number): ScoringConfigBuilder {
    this.config.skillsWeight = weight;
    return this;
  }
  
  setExperienceWeight(weight: number): ScoringConfigBuilder {
    this.config.experienceWeight = weight;
    return this;
  }
  
  setEducationWeight(weight: number): ScoringConfigBuilder {
    this.config.educationWeight = weight;
    return this;
  }
  
  setLocationWeight(weight: number): ScoringConfigBuilder {
    this.config.locationWeight = weight;
    return this;
  }
  
  setCertificationWeight(weight: number): ScoringConfigBuilder {
    this.config.certificationWeight = weight;
    return this;
  }
  
  setFormattingWeight(weight: number): ScoringConfigBuilder {
    this.config.formattingWeight = weight;
    return this;
  }
  
  setRecencyWeight(weight: number): ScoringConfigBuilder {
    this.config.recencyWeight = weight;
    return this;
  }
  
  setQuantifiedWeight(weight: number): ScoringConfigBuilder {
    this.config.quantifiedWeight = weight;
    return this;
  }
  
  setRequiresSummary(requires: boolean): ScoringConfigBuilder {
    this.config.requiresSummary = requires;
    return this;
  }
  
  build(): ScoringConfig {
    return {
      weights: {
        primary: this.config.weights?.primary ?? 0.70,
        secondary: this.config.weights?.secondary ?? 0.20,
        tertiary: this.config.weights?.tertiary ?? 0.10,
      },
      keywordWeight: this.config.keywordWeight ?? 0.30,
      skillsWeight: this.config.skillsWeight ?? 0.25,
      experienceWeight: this.config.experienceWeight ?? 0.15,
      educationWeight: this.config.educationWeight ?? 0.10,
      locationWeight: this.config.locationWeight ?? 0.05,
      certificationWeight: this.config.certificationWeight ?? 0.05,
      formattingWeight: this.config.formattingWeight ?? 0.05,
      recencyWeight: this.config.recencyWeight ?? 0.03,
      quantifiedWeight: this.config.quantifiedWeight ?? 0.02,
      requiresSummary: this.config.requiresSummary ?? true, // Default to requiring summary
    };
  }
}

// Example usage of custom configurations
export const CUSTOM_TECH_SENIOR_CONFIG = new ScoringConfigBuilder()
  .setPrimaryWeight(0.80)
  .setSecondaryWeight(0.15)
  .setTertiaryWeight(0.05)
  .setKeywordWeight(0.40)
  .setSkillsWeight(0.25)
  .setExperienceWeight(0.35)
  .setRequiresSummary(true) // Senior positions require summary
  .build();

export const CUSTOM_FINANCE_ENTRY_CONFIG = new ScoringConfigBuilder()
  .setPrimaryWeight(0.60)
  .setSecondaryWeight(0.35)
  .setTertiaryWeight(0.05)
  .setEducationWeight(0.20)
  .setCertificationWeight(0.15)
  .setRequiresSummary(false) // Entry level doesn't require summary
  .build();
