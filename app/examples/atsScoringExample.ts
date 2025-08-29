// Example usage of the modular ATS scoring system
import { ATSScoringEngine, ParsedResume, JobDescription } from '../utils/atsScoring';
import { ResumeParser } from '../utils/resumeParser';
import { getScoringConfig, ScoringConfigBuilder } from '../config/scoringConfigs';

// Example 1: Basic usage with default configuration
export function basicScoringExample() {
  // Create scoring engine with default config
  const scoringEngine = new ATSScoringEngine();
  
  // Parse resume
  const resumeParser = new ResumeParser();
  const resumeText = `
    John Doe
    john.doe@email.com
    (555) 123-4567
    New York, NY
    
    SUMMARY
    Experienced software engineer with 5+ years in full-stack development.
    
    EXPERIENCE
    Tech Corp Inc
    Senior Software Engineer
    2020 - Present
    Developed React applications, managed team of 5 developers, increased efficiency by 25%
    
    EDUCATION
    Bachelor of Science in Computer Science
    University of Technology
    2018
    Computer Science
  `;
  
  const parsedResume = resumeParser.parseResume(resumeText, 'txt');
  
  // Create job description
  const jobDescription: JobDescription = {
    title: 'Senior Software Engineer',
    company: 'Tech Company',
    industry: 'Technology',
    requiredSkills: ['React', 'JavaScript', 'Node.js', 'Team Management'],
    preferredSkills: ['TypeScript', 'AWS', 'Docker'],
    requiredExperience: 3,
    requiredEducation: 'Bachelor',
    location: 'New York, NY',
    remoteWork: false,
    keywords: ['React', 'JavaScript', 'Software Engineer', 'Full-stack', 'Team Management'],
    responsibilities: ['Develop applications', 'Lead team', 'Code review'],
  };
  
  // Score the resume
  const result = scoringEngine.scoreResume(parsedResume, jobDescription);
  
  console.log('Overall Score:', result.overallScore);
  console.log('Breakdown:', result.breakdown);
  console.log('Detailed Scores:', result.detailedScores);
  console.log('Recommendations:', result.recommendations);
  
  return result;
}

// Example 2: Industry-specific scoring with experience level awareness
export function industrySpecificScoringExample() {
  // Get industry-specific configuration
  const techConfig = getScoringConfig('Technology', 'senior');
  const scoringEngine = new ATSScoringEngine(techConfig);
  
  // This will use TECH_INDUSTRY_CONFIG with higher weights for keywords and skills
  // and lower weights for experience and education
  // Senior level requires summary section
  
  return scoringEngine;
}

// Example 2b: Entry-level scoring (no summary required)
export function entryLevelScoringExample() {
  // Get entry-level configuration
  const entryConfig = getScoringConfig('Technology', 'entry');
  const scoringEngine = new ATSScoringEngine(entryConfig);
  
  // This will use ENTRY_LEVEL_CONFIG which doesn't require summary section
  // Students/freshers won't be penalized for missing summary
  
  return scoringEngine;
}

// Example 3: Custom configuration for specific needs
export function customConfigurationExample() {
  // Build custom configuration
  const customConfig = new ScoringConfigBuilder()
    .setPrimaryWeight(0.80)
    .setSecondaryWeight(0.15)
    .setTertiaryWeight(0.05)
    .setKeywordWeight(0.40)
    .setSkillsWeight(0.25)
    .setExperienceWeight(0.35)
    .setEducationWeight(0.05)
    .setLocationWeight(0.10)
    .setCertificationWeight(0.10)
    .build();
  
  const scoringEngine = new ATSScoringEngine(customConfig);
  
  // This configuration heavily weights keywords and experience
  // while minimizing education and formatting importance
  
  return scoringEngine;
}

// Example 4: Batch scoring multiple resumes
export function batchScoringExample() {
  const scoringEngine = new ATSScoringEngine();
  const resumeParser = new ResumeParser();
  
  const resumes = [
    'Resume 1 text...',
    'Resume 2 text...',
    'Resume 3 text...',
  ];
  
  const jobDescription: JobDescription = {
    title: 'Data Analyst',
    company: 'Finance Corp',
    industry: 'Finance',
    requiredSkills: ['SQL', 'Excel', 'Python', 'Data Analysis'],
    preferredSkills: ['Tableau', 'Power BI', 'R'],
    requiredExperience: 2,
    requiredEducation: 'Bachelor',
    location: 'Remote',
    remoteWork: true,
    keywords: ['Data Analysis', 'SQL', 'Excel', 'Python', 'Reporting'],
    responsibilities: ['Analyze data', 'Create reports', 'Present findings'],
  };
  
  const results = resumes.map((resumeText, index) => {
    const parsedResume = resumeParser.parseResume(resumeText, 'txt');
    const result = scoringEngine.scoreResume(parsedResume, jobDescription);
    
    return {
      resumeIndex: index + 1,
      candidateName: parsedResume.contact.name,
      overallScore: result.overallScore,
      topStrengths: result.matchedKeywords.slice(0, 3),
      areasForImprovement: result.missingKeywords.slice(0, 3),
    };
  });
  
  // Sort by score
  results.sort((a, b) => b.overallScore - a.overallScore);
  
  return results;
}

// Example 5: Dynamic configuration adjustment
export function dynamicConfigurationExample() {
  const scoringEngine = new ATSScoringEngine();
  
  // Start with default config
  console.log('Default config:', scoringEngine.getConfig());
  
  // Adjust weights based on job requirements
  const jobRequires = {
    hasRemoteWork: true,
    isSeniorPosition: true,
    industry: 'Technology',
  };
  
  if (jobRequires.hasRemoteWork) {
    // Increase location weight for remote positions
    scoringEngine.updateConfig({
      locationWeight: 0.10,
      // Decrease other weights proportionally
      keywordWeight: 0.28,
      skillsWeight: 0.23,
      experienceWeight: 0.14,
      educationWeight: 0.09,
      certificationWeight: 0.05,
      formattingWeight: 0.05,
      recencyWeight: 0.03,
      quantifiedWeight: 0.03,
    });
  }
  
  if (jobRequires.isSeniorPosition) {
    // Increase experience weight for senior positions
    scoringEngine.updateConfig({
      experienceWeight: 0.25,
      // Decrease education weight
      educationWeight: 0.05,
    });
  }
  
  console.log('Updated config:', scoringEngine.getConfig());
  
  return scoringEngine;
}

// Example 6: Resume quality assessment without job description
export function resumeQualityAssessment(resumeText: string) {
  const resumeParser = new ResumeParser();
  const parsedResume = resumeParser.parseResume(resumeText, 'txt');
  
  // Create a generic job description for quality assessment
  const genericJob: JobDescription = {
    title: 'Professional Position',
    company: 'Generic Company',
    industry: 'General',
    requiredSkills: ['Communication', 'Problem Solving', 'Teamwork'],
    preferredSkills: ['Leadership', 'Project Management'],
    requiredExperience: 1,
    requiredEducation: 'Bachelor',
    location: 'Any',
    remoteWork: true,
    keywords: ['professional', 'experience', 'skills', 'education'],
    responsibilities: ['General responsibilities'],
  };
  
  const scoringEngine = new ATSScoringEngine();
  const result = scoringEngine.scoreResume(parsedResume, genericJob);
  
  // Focus on formatting and structure scores
  const qualityMetrics = {
    overallScore: result.overallScore,
    formatting: result.detailedScores.formatting,
    structure: result.breakdown.secondary,
    contentQuality: result.detailedScores.quantified,
    contactCompleteness: result.detailedScores.keywords,
  };
  
  return qualityMetrics;
}

// Example 7: A/B testing different scoring configurations
export function abTestingExample(resumeText: string, jobDescription: JobDescription) {
  const resumeParser = new ResumeParser();
  const parsedResume = resumeParser.parseResume(resumeText, 'txt');
  
  // Test different configurations
  const configs = [
    { name: 'Default', config: undefined },
    { name: 'Tech-Focused', config: getScoringConfig('Technology', 'mid') },
    { name: 'Experience-Heavy', config: new ScoringConfigBuilder().setExperienceWeight(0.30).build() },
    { name: 'Skills-Heavy', config: new ScoringConfigBuilder().setSkillsWeight(0.40).build() },
  ];
  
  const results = configs.map(({ name, config }) => {
    const scoringEngine = new ATSScoringEngine(config);
    const result = scoringEngine.scoreResume(parsedResume, jobDescription);
    
    return {
      configName: name,
      overallScore: result.overallScore,
      breakdown: result.breakdown,
      topScore: result.detailedScores.keywords,
      lowestScore: Math.min(...Object.values(result.detailedScores)),
    };
  });
  
  // Find best performing configuration
  const bestConfig = results.reduce((best, current) => 
    current.overallScore > best.overallScore ? current : best
  );
  
  return {
    results,
    bestConfig,
    recommendations: results.map(r => ({
      config: r.configName,
      score: r.overallScore,
      improvement: r.overallScore - results[0].overallScore,
    })),
  };
}

// Export all examples for easy access
export const ATSExamples = {
  basic: basicScoringExample,
  industrySpecific: industrySpecificScoringExample,
  entryLevel: entryLevelScoringExample,
  customConfig: customConfigurationExample,
  batch: batchScoringExample,
  dynamic: dynamicConfigurationExample,
  qualityAssessment: resumeQualityAssessment,
  abTesting: abTestingExample,
};
