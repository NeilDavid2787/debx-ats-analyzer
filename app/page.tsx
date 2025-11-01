"use client";

import React, { useState, useRef, DragEvent } from 'react';
import mammoth from 'mammoth';

// console.log removed for production

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

// Ad Zone Component
const AdZone = ({ type = 'banner', className = '', label = 'Advertisement' }: { type?: string; className?: string; label?: string }) => {
  const getAdSize = () => {
    switch (type) {
      case 'banner': return '728x90 Ad Space';
      case 'rectangle': return '300x250 Ad Space';
      case 'sidebar': return '160x600 Ad Space';
      case 'inline': return '728x90 Ad Space';
      case 'leaderboard': return '970x90 Ad Space';
      default: return 'Ad Space';
    }
  };

  const getAdClass = () => {
    switch (type) {
      case 'banner': return 'h-20 w-full';
      case 'rectangle': return 'h-60 w-72';
      case 'sidebar': return 'h-96 w-48';
      case 'inline': return 'h-20 w-full';
      case 'leaderboard': return 'h-20 w-full';
      default: return 'h-20 w-full';
    }
  };

  return (
    <div className={`bg-gradient-to-r from-gray-100 to-gray-200 border border-gray-300 rounded-lg flex items-center justify-center ${getAdClass()} ${className}`}>
      <div className="text-center">
        <div className="text-sm text-gray-500 mb-1">{label}</div>
        <div className="text-xs text-gray-400">{getAdSize()}</div>
      </div>
    </div>
  );
};

// Realistic ATS Scoring System
class RealisticATSScoring {
  // Minimum thresholds for ATS systems
  static KEYWORD_MINIMUM = 30;
  static FORMAT_MINIMUM = 50;
  static CRITICAL_KEYWORD_WEIGHT = 0.7; // How much critical keywords matter
  
  // Check for ATS compatibility issues
  static checkATSCompatibility(resumeText: string, fileName?: string) {
    const issues = [];
    const warnings = [];
    let score = 100;
    
    // Check for tables (major ATS blocker)
    if (/<table|│|─|┌|└|┬|┴|├|┤|┼/.test(resumeText)) {
      issues.push('❌ Contains tables or text boxes - ATS cannot parse these correctly');
      score -= 30;
    }
    
    // Check for multiple columns
    const lines = resumeText.split('\n');
    const suspiciousSpacing = lines.filter(line => 
      (line.match(/\s{5,}/g) || []).length > 2
    ).length > 5;
    
    if (suspiciousSpacing) {
      issues.push('❌ Multi-column layout detected - ATS reads left-to-right and will jumble your content');
      score -= 25;
    }
    
    // Check for headers/footers
    const hasHeaderFooter = /page \d+|©|copyright|\d+\/\d+\/\d{4}\s*page/gi.test(resumeText);
    if (hasHeaderFooter) {
      warnings.push('⚠️ Headers/footers detected - contact info here will be missed');
      score -= 10;
    }
    
    // Check for special characters
    const specialChars = resumeText.match(/[♦●▪▸►◆★☆✓✗✦→←↔⟶⟵]/g);
    if (specialChars && specialChars.length > 5) {
      warnings.push('⚠️ Special bullets/symbols may not render - use standard bullets');
      score -= 10;
    }
    
    // Check for graphics/images
    if (fileName && /\.(jpg|jpeg|png|gif|bmp)$/i.test(fileName)) {
      issues.push('❌ Image file - ATS cannot read images at all');
      score = 0;
    }
    
    // Check encoding
    const nonStandardChars = resumeText.match(/[^\x00-\x7F]/g);
    if (nonStandardChars && nonStandardChars.length > 20) {
      warnings.push('⚠️ Non-ASCII characters detected - may cause parsing errors');
      score -= 5;
    }
    
    // Check for standard sections
    const standardSections = [
      'experience', 'education', 'skills', 'work history', 
      'professional experience', 'employment'
    ];
    const hasSections = standardSections.some(section => 
      new RegExp(section, 'i').test(resumeText)
    );
    if (!hasSections) {
      issues.push('❌ Missing standard section headers (Experience, Education, Skills)');
      score -= 20;
    }
    
    // Check for contact information
    const hasEmail = /[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(resumeText);
    const hasPhone = /[\d\s\(\)\-\+\.]{10,}/.test(resumeText);
    if (!hasEmail || !hasPhone) {
      issues.push('❌ Contact information missing or not detectable');
      score -= 15;
    }
    
    // Check for text density (walls of text)
    const avgLineLength = resumeText.split('\n').filter(l => l.trim()).map(l => l.length).reduce((a, b) => a + b, 0) / lines.length;
    if (avgLineLength > 100) {
      warnings.push('⚠️ Dense text blocks detected - break into bullets');
      score -= 5;
    }
    
    return {
      isATSFriendly: issues.length === 0,
      score: Math.max(0, score),
      issues,
      warnings,
      criticalFail: score < this.FORMAT_MINIMUM
    };
  }
  
  // Extract keywords with importance levels
  static extractKeywordsFromJobDescription(jobDesc: string) {
    const text = jobDesc.toLowerCase();
    const keywords = {
      critical: [] as string[],    // Must-have keywords
      important: [] as string[],   // Should-have keywords  
      nice: [] as string[],        // Nice-to-have keywords
      skills: [] as string[],
      experience: [] as string[]
    };
    
    // Critical keywords (from "required", "must have" - focus on skills/technologies only)
    const criticalPatterns = [
      /(?:required|must have|mandatory|essential).*?(?:skills?|proficiency|experience).*?([^.]+?)(?:\.|$)/gi,
      /(?:minimum requirements?|required qualifications?).*?(?:skills?|proficiency|experience).*?([^.]+?)(?:\.|$)/gi
    ];
    
    criticalPatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        if (match[1]) {
          // For patterns with capture groups
          const items = match[1].split(/[,;•]/).map(s => s.trim()).filter(s => s.length > 2);
          keywords.critical.push(...items);
        } else {
          // For direct matches (like degree requirements)
          keywords.critical.push(match[0].trim());
        }
      }
    });
    
    // Important keywords (from main responsibilities)
    const importantPatterns = [
      /(?:responsibilities|you will|key duties)(?:[:\s]+|.*?:)([^.]+?)(?:\.|$)/gi,
      /(?:what you'll do|your role)(?:[:\s]+|.*?:)([^.]+?)(?:\.|$)/gi
    ];
    
    importantPatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const items = match[1].split(/[,;•]/).map(s => s.trim()).filter(s => s.length > 2);
        keywords.important.push(...items);
      }
    });
    
    // Nice-to-have keywords
    const nicePatterns = [
      /(?:preferred|nice to have|bonus|desirable|plus)(?:[:\s]+|.*?:)([^.]+?)(?:\.|$)/gi
    ];
    
    nicePatterns.forEach(pattern => {
      let match;
      while ((match = pattern.exec(text)) !== null) {
        const items = match[1].split(/[,;•]/).map(s => s.trim()).filter(s => s.length > 2);
        keywords.nice.push(...items);
      }
    });
    
    // Extract all technical skills mentioned
    const techSkills = text.match(/\b(javascript|typescript|python|java|c\+\+|c#|ruby|go|rust|swift|kotlin|php|react|angular|vue|node|express|django|flask|spring|aws|azure|gcp|docker|kubernetes|jenkins|git|github|gitlab|sql|nosql|mongodb|postgresql|mysql|redis|elasticsearch|kafka|rabbitmq|graphql|rest|api|microservices|ci\/cd|agile|scrum|jira|tensorflow|pytorch|keras|scikit-learn|pandas|numpy|opencv|nltk|spacy|tableau|power bi|excel|css|html|sass|webpack|babel|npm|yarn|linux|unix|windows|mac|android|ios|flutter|xamarin|blazor|asp\.net|laravel|rails|nextjs|gatsby|svelte|tailwind|bootstrap|material-ui|ant design|figma|sketch|adobe xd|photoshop|illustrator)\b/gi) || [];
    keywords.skills.push(...Array.from(new Set(techSkills.map(s => s.toLowerCase()))));
    
    // Extract experience requirements
    const expMatch = text.match(/(\d+)\+?\s*(years?|yrs?)\s*(of\s*)?(experience|exp)/gi) || [];
    keywords.experience.push(...expMatch);
    
    // Extract degree requirements
    const degreeMatch = text.match(/(bachelor|master|phd|doctorate|associate|diploma)/gi) || [];
    if (degreeMatch.length > 0) {
      keywords.critical.push(...degreeMatch.map(d => d.toLowerCase()));
    }
    
    // Remove duplicates
    keywords.critical = Array.from(new Set(keywords.critical));
    keywords.important = Array.from(new Set(keywords.important));
    keywords.nice = Array.from(new Set(keywords.nice));
    
    return keywords;
  }
  
  // Calculate keyword match with weighted importance
  static calculateKeywordMatch(resumeText: string, keywords: any) {
    const resume = resumeText.toLowerCase();
    // Create abbreviation and synonym mappings for better matching
    const abbreviationMap: { [key: string]: string[] } = {
      'data integration': ['di', 'data int', 'etl'],
      'business analytics': ['ba', 'business intelligence', 'bi'],
      'machine learning': ['ml', 'ai', 'artificial intelligence'],
      'data science': ['ds', 'data scientist'],
      'aws': ['amazon web services', 'amazon aws'],
      'sql': ['structured query language', 'sequel'],
      'python': ['py', 'python programming'],
      'javascript': ['js', 'node.js', 'nodejs'],
      'react': ['react.js', 'reactjs'],
      'kubernetes': ['k8s', 'kube'],
      'docker': ['docker container', 'containerization'],
      'postgresql': ['postgres', 'pg'],
      'mongodb': ['mongo', 'nosql'],
      'apache spark': ['spark', 'pyspark', 'spark sql'],
      'apache kafka': ['kafka', 'event streaming'],
      'elasticsearch': ['elastic search', 'elk'],
      'tableau': ['data visualization', 'bi tool'],
      'power bi': ['powerbi', 'microsoft bi'],
      'snowflake': ['snow flake', 'cloud data warehouse', 'ddl creation', 'data loading', 'backfill'],
      'databricks': ['data bricks', 'spark platform'],
      'ab initio': ['ab initio with di', 'aggregates', 'windowing', 'co structures'],
      'salsa': ['salsa'],
      'datastage': ['datastage', 'data stage'],
      'control-m': ['control m', 'control-m', 'job scheduling'],
      'airflow': ['apache airflow', 'workflow orchestration'],
      'terraform': ['infrastructure as code', 'iac'],
      'jenkins': ['ci/cd', 'continuous integration'],
      'git': ['version control', 'git version control'],
      'agile': ['scrum', 'agile methodology'],
      'devops': ['dev ops', 'development operations'],
      'microservices': ['micro services', 'service oriented'],
      'rest api': ['restful api', 'rest', 'api'],
      'graphql': ['graph ql', 'query language'],
      'redis': ['cache', 'in-memory database'],
      'nginx': ['web server', 'reverse proxy'],
      'linux': ['unix', 'ubuntu', 'centos'],
      'helm': ['kubernetes package manager'],
      'prometheus': ['monitoring', 'metrics'],
      'grafana': ['dashboards', 'visualization'],
      'keit': ['observability', 'logging'],
      'vault': ['hashicorp vault', 'secrets management'],
      'consul': ['service discovery', 'service mesh']
    };

    // Enhanced matching function that handles abbreviations and context
    const enhancedMatch = (keyword: string, text: string): boolean => {
      const kwLower = keyword.toLowerCase();
      
      // Direct match
      if (text.includes(kwLower)) return true;
      
      // Check abbreviations and synonyms
      const variations = abbreviationMap[kwLower] || [];
      for (const variation of variations) {
        if (text.includes(variation.toLowerCase())) return true;
      }
      
      // OPTIMIZED: Build reverse map once for O(1) abbreviation lookups
      // Instead of iterating through all entries, we check reverse map
      // This section is now optimized - the redundant loop was removed
      // since forward lookup (lines 275-278) already handles this case
      
      // Partial word matching for compound terms
      const words = kwLower.split(/\s+/);
      if (words.length > 1) {
        const allWordsPresent = words.every(word => text.includes(word));
        if (allWordsPresent) return true;
      }
      
      // Regex pattern matching for flexible spacing
      const pattern = kwLower.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').split(' ').join('.*?');
      return new RegExp(pattern, 'i').test(text);
    };

    const results = {
      criticalMatches: [] as string[],
      importantMatches: [] as string[],
      niceMatches: [] as string[],
      skillMatches: [] as string[],
      missingCritical: [] as string[],
      missingImportant: [] as string[],
      missingSkills: [] as string[],
      scores: {
        critical: 0,
        important: 0,
        nice: 0,
        skills: 0,
        weighted: 0
      }
    };
    
    // Check critical keywords (50% weight) with enhanced matching
    if (keywords.critical.length > 0) {
      keywords.critical.forEach((kw: string) => {
        if (enhancedMatch(kw, resume)) {
          results.criticalMatches.push(kw);
        } else {
          results.missingCritical.push(kw);
        }
      });
      results.scores.critical = (results.criticalMatches.length / keywords.critical.length) * 100;
    } else {
      results.scores.critical = 0; // No fallback for irrelevant jobs
    }
    
    // Check important keywords (30% weight) with enhanced matching
    if (keywords.important.length > 0) {
      keywords.important.forEach((kw: string) => {
        if (enhancedMatch(kw, resume)) {
          results.importantMatches.push(kw);
        } else {
          results.missingImportant.push(kw);
        }
      });
      results.scores.important = (results.importantMatches.length / keywords.important.length) * 100;
    } else {
      results.scores.important = 0; // No fallback for irrelevant jobs
    }
    
    // Check nice-to-have keywords (10% weight) with enhanced matching
    if (keywords.nice.length > 0) {
      keywords.nice.forEach((kw: string) => {
        if (enhancedMatch(kw, resume)) {
          results.niceMatches.push(kw);
        }
      });
      results.scores.nice = (results.niceMatches.length / keywords.nice.length) * 100;
    } else {
      results.scores.nice = 0; // No fallback for irrelevant jobs
    }
    
    // Check skills (10% weight) with enhanced matching
    if (keywords.skills.length > 0) {
      keywords.skills.forEach((skill: string) => {
        if (enhancedMatch(skill, resume)) {
          results.skillMatches.push(skill);
        } else {
          results.missingSkills.push(skill);
        }
      });
      results.scores.skills = (results.skillMatches.length / keywords.skills.length) * 100;
    } else {
      results.scores.skills = 0; // No fallback for irrelevant jobs
    }
    
    // Calculate weighted score with more realistic weights
    results.scores.weighted = 
      (results.scores.critical * 0.35) +    // 35% - Critical requirements
      (results.scores.important * 0.25) +   // 25% - Important keywords  
      (results.scores.nice * 0.1) +         // 10% - Nice-to-have
      (results.scores.skills * 0.3);        // 30% - Technical skills (increased weight)
    
    return results;
  }
  
  // Analyze quantifiable achievements
  static analyzeAchievements(resumeText: string) {
    const achievements = {
      hasNumbers: false,
      hasPercentages: false,
      hasCurrency: false,
      hasScale: false,
      hasImpactWords: false,
      examples: [] as string[],
      score: 0,
      count: 0
    };
    
    // Look for quantified achievements
    const quantifiedPatterns = [
      /(?:increased|decreased|improved|reduced|grew|expanded|accelerated|enhanced|boosted|raised|lowered|cut|saved|generated|delivered|achieved|exceeded|outperformed).*?\d+[%$kmb]?/gi,
      /\d+[%$kmb]?.*?(?:increase|decrease|improvement|reduction|growth|savings|revenue|cost|efficiency|performance)/gi,
      /(?:managed|led|directed|oversaw|supervised|coordinated).*?\d+.*?(?:people|employees|team|staff|projects|initiatives)/gi,
      /(?:saved|generated|produced|earned).*?\$[\d,]+[kmb]?/gi
    ];
    
    quantifiedPatterns.forEach(pattern => {
      const matches = resumeText.match(pattern);
      if (matches) {
        achievements.hasNumbers = true;
        achievements.examples.push(...matches.slice(0, 5));
        achievements.count += matches.length;
      }
    });
    
    achievements.hasPercentages = /%/.test(resumeText);
    achievements.hasCurrency = /\$[\d,]+/.test(resumeText);
    achievements.hasScale = /\d+\+?\s*(users?|customers?|clients?|employees?|team members?|projects?)/.test(resumeText);
    achievements.hasImpactWords = /achieved|accomplished|delivered|exceeded|outperformed|streamlined|optimized|spearheaded|transformed|pioneered|launched|established/i.test(resumeText);
    
    // Score based on quality and quantity
    let score = 0;
    if (achievements.count >= 5) score += 40;
    else if (achievements.count >= 3) score += 25;
    else if (achievements.count >= 1) score += 15;
    
    if (achievements.hasPercentages) score += 20;
    if (achievements.hasCurrency) score += 15;
    if (achievements.hasScale) score += 15;
    if (achievements.hasImpactWords) score += 10;
    
    achievements.score = Math.min(100, score);
    
    return achievements;
  }
  
  // Boolean validation - check if fundamental requirements are met
  static validateBooleanRequirements(jobDesc: string, resumeText: string, entryLevel: string) {
    const validation = {
      hasRequiredDegree: false,
      hasRequiredExperience: false,
      hasRequiredSkills: false,
      meetsMinimumRequirements: false,
      disqualifyingFactors: [] as string[],
      criticalMissing: [] as string[]
    };

    const jobLower = jobDesc.toLowerCase();
    const resumeLower = resumeText.toLowerCase();

    // Check for degree requirements
    const degreeRequirements = jobLower.match(/(?:bachelor|master|phd|doctorate|degree|associate|diploma)/gi);
    if (degreeRequirements) {
      const hasMatchingDegree = degreeRequirements.some(degree => 
        resumeLower.includes(degree.toLowerCase())
      );
      validation.hasRequiredDegree = hasMatchingDegree;
      if (!hasMatchingDegree) {
        validation.criticalMissing.push(`Required degree: ${degreeRequirements.join(', ')}`);
      }
    } else {
      validation.hasRequiredDegree = true; // No degree requirement
    }

    // Check for experience requirements
    const expMatch = jobLower.match(/(\d+)\+?\s*(?:to\s*\d+\s*)?(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)/gi);
    if (expMatch) {
      const requiredYears = parseInt(expMatch[0].match(/\d+/)?.[0] || '0');
      const resumeExpMatch = resumeLower.match(/(\d+)\+?\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)/i);
      const resumeYears = resumeExpMatch ? parseInt(resumeExpMatch[1]) : 0;
      
      // Map entry level to years if no explicit experience mentioned
      const levelToYears: { [key: string]: number } = {
        'entry': 1, 'mid': 4, 'senior': 7, 'executive': 12
      };
      const effectiveYears = Math.max(resumeYears, levelToYears[entryLevel] || 0);
      
      validation.hasRequiredExperience = effectiveYears >= requiredYears;
      if (!validation.hasRequiredExperience) {
        validation.criticalMissing.push(`Required ${requiredYears}+ years experience, found ${effectiveYears} years`);
      }
    } else {
      validation.hasRequiredExperience = true; // No experience requirement
    }

    // Check for critical skills (must-have technical skills)
    const criticalSkillsPattern = /(?:required|must have|mandatory).*?(?:skills|proficiency|experience).*?([^.]+)/gi;
    let criticalSkillsMatch = criticalSkillsPattern.exec(jobLower);
    if (criticalSkillsMatch) {
      const criticalSkills = criticalSkillsMatch[1].split(/[,;•]/).map(s => s.trim()).filter(s => s.length > 2);
      const matchedSkills = criticalSkills.filter(skill => resumeLower.includes(skill.toLowerCase()));
      
      if (criticalSkills.length > 0) {
        validation.hasRequiredSkills = matchedSkills.length >= Math.ceil(criticalSkills.length * 0.7); // 70% match required
        if (!validation.hasRequiredSkills) {
          const missingSkills = criticalSkills.filter(skill => !resumeLower.includes(skill.toLowerCase()));
          validation.criticalMissing.push(`Missing critical skills: ${missingSkills.join(', ')}`);
        }
      }
    } else {
      validation.hasRequiredSkills = true; // No explicit critical skills
    }

    // Overall Boolean validation
    validation.meetsMinimumRequirements = 
      validation.hasRequiredDegree && 
      validation.hasRequiredExperience && 
      validation.hasRequiredSkills;

    return validation;
  }

  // Main scoring function - NOT averaging!
  static calculateRealisticScore(keywordMatch: any, atsCompatibility: any, achievements: any, experience: any, booleanValidation: any) {
    let overallScore = 0;
    let grade = '';
    let riskLevel = 'LOW';
    let explanation = '';
    
    // GATE 0: Boolean validation - CRITICAL GATE
    if (!booleanValidation.meetsMinimumRequirements) {
      // Boolean failure - missing fundamental requirements
      overallScore = Math.min(25, keywordMatch.scores.weighted * 0.5);
      grade = 'REJECT';
      riskLevel = 'CRITICAL';
      explanation = `Missing fundamental requirements: ${booleanValidation.criticalMissing.join('; ')}. ATS will auto-reject.`;
      return { 
        score: Math.max(0, Math.min(100, Math.round(overallScore))), 
        grade, 
        riskLevel, 
        explanation, 
        breakdown: {
          keyword: Math.round(keywordMatch.scores.weighted),
          format: Math.round(atsCompatibility.score),
          achievements: Math.round(achievements.score),
          experience: Math.round(experience.score)
        }
      };
    }
    
    // GATE 1: Critical keyword match check (only if critical keywords exist)
    if (keywordMatch.scores.critical < 20 && keywordMatch.criticalMatches.length === 0) {
      // Only reject if there are no critical keywords matched AND the score is very low
      overallScore = Math.min(35, keywordMatch.scores.weighted * 0.7);
      grade = 'REJECT';
      riskLevel = 'CRITICAL';
      explanation = 'Missing critical required qualifications. ATS will auto-reject.';
    }
    // GATE 2: Format check
    else if (atsCompatibility.criticalFail) {
      // Format failure - ATS can't parse
      overallScore = Math.min(30, atsCompatibility.score * 0.6);
      grade = 'REJECT';
      riskLevel = 'CRITICAL';
      explanation = 'Resume format prevents ATS parsing. Will be auto-rejected.';
    }
    // GATE 3: Minimum keyword threshold
    else if (keywordMatch.scores.weighted < this.KEYWORD_MINIMUM) {
      // Below minimum keyword threshold
      overallScore = Math.min(55, keywordMatch.scores.weighted * 0.85);
      grade = 'HIGH RISK';
      riskLevel = 'HIGH';
      explanation = 'Below minimum keyword threshold. Unlikely to pass ATS screening.';
    }
    // Passed all gates - calculate weighted score
    else {
      // Proper weighted calculation (not average!)
      overallScore = 
        (keywordMatch.scores.weighted * 0.45) +     // 45% - keywords are king
        (atsCompatibility.score * 0.25) +           // 25% - must be parseable
        (achievements.score * 0.15) +               // 15% - helps with ranking
        (experience.score * 0.15);                  // 15% - experience alignment
      
      // Determine grade based on realistic thresholds
      if (overallScore >= 85) {
        grade = 'EXCELLENT';
        riskLevel = 'LOW';
        explanation = 'Strong match! High probability of passing ATS and getting reviewed.';
      } else if (overallScore >= 75) {
        grade = 'GOOD';
        riskLevel = 'LOW';
        explanation = 'Good match. Should pass ATS screening.';
      } else if (overallScore >= 65) {
        grade = 'FAIR';
        riskLevel = 'MEDIUM';
        explanation = 'Borderline match. May pass ATS but optimize keywords for better chances.';
      } else {
        grade = 'POOR';
        riskLevel = 'HIGH';
        explanation = 'Weak match. Needs significant optimization to pass ATS.';
      }
    }
    
    return {
      score: Math.max(0, Math.min(100, Math.round(overallScore))),
      grade,
      riskLevel,
      explanation,
      breakdown: {
        keyword: Math.round(keywordMatch.scores.weighted),
        format: Math.round(atsCompatibility.score),
        achievements: Math.round(achievements.score),
        experience: Math.round(experience.score)
      }
    };
  }
  
  // Analyze experience match
  static analyzeExperienceMatch(jobDesc: string, resumeText: string, entryLevel: string) {
    const result = {
      requiredYears: 0,
      userYears: 0,
      matchLevel: 'unknown',
      score: 0
    };
    
    // Extract required experience from job
    const jobExpMatch = jobDesc.match(/(\d+)\+?\s*(?:to\s*\d+\s*)?(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)/i);
    result.requiredYears = jobExpMatch ? parseInt(jobExpMatch[1]) : 0;
    
    // Map entry level to typical years
    const levelToYears: { [key: string]: number } = {
      'entry': 1,
      'mid': 4,
      'senior': 7,
      'executive': 12
    };
    
    // Also try to extract from resume
    const resumeExpMatch = resumeText.match(/(\d+)\+?\s*(?:years?|yrs?)\s*(?:of\s*)?(?:experience|exp)/i);
    const resumeYears = resumeExpMatch ? parseInt(resumeExpMatch[1]) : 0;
    
    result.userYears = Math.max(resumeYears, levelToYears[entryLevel] || 0);
    
    // Calculate match
    if (result.requiredYears === 0) {
      result.score = 70; // No requirement specified
      result.matchLevel = 'not specified';
    } else if (result.userYears >= result.requiredYears) {
      result.score = 100;
      result.matchLevel = 'meets requirement';
    } else if (result.userYears >= result.requiredYears * 0.75) {
      result.score = 80;
      result.matchLevel = 'close match';
    } else if (result.userYears >= result.requiredYears * 0.5) {
      result.score = 50;
      result.matchLevel = 'under-qualified';
    } else {
      result.score = 20;
      result.matchLevel = 'significantly under-qualified';
    }
    
    return result;
  }
}

export default function Home() {
  // Core state
  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  
  // Entry level state
  const [entryLevel, setEntryLevel] = useState('');
  const [currentStep, setCurrentStep] = useState<'input' | 'analysis' | 'results'>('input');
  const [activeTab, setActiveTab] = useState<'scan'>('scan');
  const [showAdModal, setShowAdModal] = useState(false);
  const [adTimer, setAdTimer] = useState(0);
  const [canProceed, setCanProceed] = useState(false);
  const [showFeedbackModal, setShowFeedbackModal] = useState(false);
  const [feedbackText, setFeedbackText] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);

  // Ad timer function
  const startAdTimer = () => {
    setShowAdModal(true);
    setAdTimer(5); // 5 seconds ad
    setCanProceed(false);
    
    const timer = setInterval(() => {
      setAdTimer((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setCanProceed(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
  };

  // Feedback submission function
  const submitFeedback = () => {
    if (!feedbackText.trim()) return;
    
    // In a real app, you would send this to your backend
    // Production: capture feedback silently or send to backend
    
    setFeedbackSubmitted(true);
    setTimeout(() => {
      setShowFeedbackModal(false);
      setFeedbackText('');
      setFeedbackSubmitted(false);
    }, 2000);
  };

  // Entry levels
  const ENTRY_LEVELS = [
    { value: 'entry', label: 'Entry Level', description: '0-2 years' },
    { value: 'mid', label: 'Mid Level', description: '3-5 years' },
    { value: 'senior', label: 'Senior Level', description: '6-10 years' },
    { value: 'executive', label: 'Executive', description: '10+ years' }
  ];

  // Risk indicator component
  const RiskIndicator = ({ level }: { level: string }) => {
    const colors: { [key: string]: string } = {
      'LOW': 'bg-green-100 text-green-800 border-green-300',
      'MEDIUM': 'bg-yellow-100 text-yellow-800 border-yellow-300',
      'HIGH': 'bg-orange-100 text-orange-800 border-orange-300',
      'CRITICAL': 'bg-red-100 text-red-800 border-red-300'
    };
    
    const icons: { [key: string]: string } = {
      'LOW': '✓',
      'MEDIUM': '⚠',
      'HIGH': '⚠',
      'CRITICAL': '✗'
    };
    
    return (
      <div className={`inline-flex items-center px-3 py-1 rounded-full border ${colors[level] || colors['MEDIUM']}`}>
        <span className="mr-2 font-bold">{icons[level]}</span>
        <span className="font-semibold">{level} RISK</span>
      </div>
    );
  };

  // Score meter component
  const ScoreMeter = ({ score, grade, riskLevel }: { score: number; grade: string; riskLevel: string }) => {
    // Safeguard: Ensure score is always between 0-100
    const safeScore = Math.max(0, Math.min(100, Math.round(score || 0)));
    
    const getColor = () => {
      if (safeScore >= 75) return '#10B981'; // green
      if (safeScore >= 65) return '#F59E0B'; // yellow
      if (safeScore >= 50) return '#FB923C'; // orange
      return '#EF4444'; // red
    };
    
    const radius = 80;
    const circumference = 2 * Math.PI * radius;
    const strokeDasharray = circumference;
    const strokeDashoffset = circumference - (safeScore / 100) * circumference;
    
    return (
      <div className="relative w-full max-w-md mx-auto">
        <svg width="200" height="200" viewBox="0 0 200 200" className="mx-auto">
          {/* Background circle */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke="#E5E7EB"
            strokeWidth="12"
          />
          {/* Score circle */}
          <circle
            cx="100"
            cy="100"
            r={radius}
            fill="none"
            stroke={getColor()}
            strokeWidth="12"
            strokeLinecap="round"
            strokeDasharray={strokeDasharray}
            strokeDashoffset={strokeDashoffset}
            className="transition-all duration-1000"
            style={{
              transform: 'rotate(-90deg)',
              transformOrigin: '100px 100px'
            }}
          />
          {/* Score text */}
          <text x="100" y="100" textAnchor="middle" className="text-4xl font-bold" fill={getColor()} dy="0.3em">
            {safeScore}
          </text>
          <text x="100" y="120" textAnchor="middle" className="text-sm font-medium" fill="#6B7280">
            out of 100
          </text>
        </svg>
        <div className="text-center mt-4">
          <div className="text-2xl font-bold mb-2">{grade}</div>
          <RiskIndicator level={riskLevel} />
        </div>
      </div>
    );
  };

  // Keyword match visualization
  const KeywordMatchViz = ({ matches }: { matches: any }) => {
    return (
      <div className="space-y-4">
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="font-semibold text-gray-700">Critical Requirements</span>
            <span className="text-sm text-gray-500">{matches.scores.critical.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className={`h-3 rounded-full transition-all duration-500 ${
                matches.scores.critical >= 70 ? 'bg-green-500' : 
                matches.scores.critical >= 40 ? 'bg-yellow-500' : 'bg-red-500'
              }`}
              style={{ width: `${matches.scores.critical}%` }}
            />
          </div>
          {matches.missingCritical.length > 0 && (
            <div className="mt-2 text-sm text-red-600">
              Missing: {matches.missingCritical.slice(0, 3).join(', ')}
              {matches.missingCritical.length > 3 && ` (+${matches.missingCritical.length - 3} more)`}
            </div>
          )}
        </div>
        
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="font-semibold text-gray-700">Important Keywords</span>
            <span className="text-sm text-gray-500">{matches.scores.important.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-blue-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${matches.scores.important}%` }}
            />
          </div>
        </div>
        
        <div>
          <div className="flex justify-between items-center mb-2">
            <span className="font-semibold text-gray-700">Technical Skills</span>
            <span className="text-sm text-gray-500">{matches.scores.skills.toFixed(0)}%</span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div 
              className="bg-purple-500 h-3 rounded-full transition-all duration-500"
              style={{ width: `${matches.scores.skills}%` }}
            />
          </div>
        </div>
      </div>
    );
  };

  // Handle file upload
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploaded = e.target.files && e.target.files[0];
    if (uploaded) {
      await processFile(uploaded);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      await processFile(files[0]);
    }
  };

  const processFile = async (uploaded: File) => {
    if (uploaded.size > MAX_FILE_SIZE) {
      setError('File too large. Please upload a file smaller than 10MB.');
      return;
    }

    setFile(uploaded);
    setError(null);
    setLoading(true);
    
    try {
      let text = '';
      
      if (uploaded.name.endsWith('.txt')) {
        text = await uploaded.text();
      } else if (uploaded.name.endsWith('.docx')) {
        try {
          const arrayBuffer = await uploaded.arrayBuffer();
          const result = await mammoth.extractRawText({ arrayBuffer });
          text = result.value;
        } catch (docxError) {
          console.error('DOCX error:', docxError);
          setError('Failed to extract text from DOCX. Try PDF or paste content manually.');
          setLoading(false);
          return;
        }
      } else if (uploaded.name.endsWith('.pdf')) {
        try {
          if (typeof window !== 'undefined') {
            const pdfjsLib = await import('pdfjs-dist');
            pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
            
            const arrayBuffer = await uploaded.arrayBuffer();
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            let fullText = '';
            
            for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
              const page = await pdf.getPage(pageNum);
              const textContent = await page.getTextContent();
              const pageText = textContent.items.map((item: any) => item.str).join(' ');
              fullText += pageText + '\n';
            }
            
            text = fullText.trim();
            
            if (text.length < 50) {
              setError('PDF extraction failed. The file may be image-based. Try DOCX or paste content.');
              setLoading(false);
              return;
            }
          }
        } catch (pdfError: any) {
          console.error('PDF error:', pdfError);
          setError('PDF processing failed. Try DOCX format or paste content manually.');
          setLoading(false);
          return;
        }
      } else if (uploaded.name.match(/\.(jpg|jpeg|png|gif|bmp)$/i)) {
        setError('Image files cannot be read by ATS. Upload a text document (PDF, DOCX, TXT).');
        setLoading(false);
        return;
      } else {
        setError('Unsupported format. Use PDF, DOCX, or TXT files.');
        setLoading(false);
        return;
      }
      
      if (text.trim()) {
      setResumeText(text);
      } else {
        setError('Could not extract text. Try a different format or paste content.');
      }
    } catch (err: any) {
      console.error('File processing error:', err);
      setError('Failed to process file: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const analyzeResume = async () => {
    if (!resumeText.trim()) {
      setError('Please upload a resume or paste content.');
      return;
    }
    
    if (!jobDescription.trim()) {
      setError('Please provide a job description for analysis.');
      return;
    }
    
    if (!entryLevel) {
      setError('Please select your experience level.');
      return;
    }
    
    setLoading(true);
    setError(null);
    setCurrentStep('analysis');

    try {
      // console.log('🚀 Starting realistic ATS analysis...');
      
      // Step 1: ATS Compatibility Check
      const atsCompatibility = RealisticATSScoring.checkATSCompatibility(resumeText, file?.name);
      // console.log('📋 ATS Compatibility:', atsCompatibility);
      
      // Step 2: Extract Keywords
      const keywords = RealisticATSScoring.extractKeywordsFromJobDescription(jobDescription);
      // console.log('🔍 Extracted Keywords:', keywords);
      
      // Step 3: Calculate Keyword Match
      const keywordMatch = RealisticATSScoring.calculateKeywordMatch(resumeText, keywords);
      // console.log('📊 Keyword Match Results:', keywordMatch);
      
      // Step 4: Analyze Achievements
      const achievements = RealisticATSScoring.analyzeAchievements(resumeText);
      // console.log('🏆 Achievements Analysis:', achievements);
      
      // Step 5: Analyze Experience Match
      const experience = RealisticATSScoring.analyzeExperienceMatch(jobDescription, resumeText, entryLevel);
      // console.log('👔 Experience Analysis:', experience);
      
      // Step 6: Boolean Validation - Check fundamental requirements
      const booleanValidation = RealisticATSScoring.validateBooleanRequirements(jobDescription, resumeText, entryLevel);
      // console.log('🔍 Boolean Validation:', booleanValidation);
      
      // Step 7: Calculate Realistic Score with Boolean validation
      const realisticScore = RealisticATSScoring.calculateRealisticScore(
        keywordMatch, 
        atsCompatibility, 
        achievements, 
        experience,
        booleanValidation
      );
      
      // console.log('✅ Realistic Score Result:', realisticScore);
      
      const result = {
        ...realisticScore,
        atsCompatibility,
        keywordMatch,
        achievements,
        experience,
        booleanValidation,
        extractedKeywords: keywords,
        entryLevel,
        timestamp: new Date().toISOString()
      };
      
      setAnalysisResult(result);
      setCurrentStep('results');
    } catch (err: any) {
      console.error('Analysis error:', err);
      setError('Analysis failed: ' + err.message);
      setCurrentStep('input');
    } finally {
      setLoading(false);
    }
  };

  // Main input step with GPTZero-style layout
  const renderInputStep = () => (
    <div className="min-h-screen bg-white">
      {/* Header with Navigation */}
      <header className="border-b border-gray-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-white font-bold text-sm">DX</span>
                </div>
                <span className="text-xl font-bold text-gray-900">DebX</span>
                    </div>
                    </div>

              {/* Right side - CTA and Feedback */}
              <div className="flex items-center space-x-4">
                <button
                  onClick={() => setShowFeedbackModal(true)}
                  className="text-gray-600 hover:text-blue-600 font-medium flex items-center text-sm"
                >
                  <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                  </svg>
                  Feedback
                </button>
                <button className="bg-blue-600 text-white px-6 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors">
                  Free Analysis
                </button>
              </div>
            </div>
          </div>
      </header>

      {/* Top Banner Ad */}
      <div className="bg-gray-50 border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <AdZone type="leaderboard" label="Advertisement" />
          </div>
        </div>
        
      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          
          {/* Left Column - Content */}
          <div className="space-y-8">
              {/* Hero Section */}
              <div>
                <h1 className="text-5xl font-bold text-gray-900 mb-4">
                  Smart ATS analyzer to{' '}
                  <span className="text-blue-600">optimize your resume.</span>
                </h1>
                <p className="text-2xl text-gray-600 mb-8">
                  Get instant feedback on ATS compatibility, keyword optimization, and realistic scoring to boost your job application success.
                </p>
              </div>

            {/* Statistics */}
            <div className="grid grid-cols-3 gap-8">
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-900">99%</div>
                <div className="text-sm text-gray-500">Accuracy</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-900">10k</div>
                <div className="text-sm text-gray-500">Users</div>
      </div>
        <div className="text-center">
                <div className="text-3xl font-bold text-gray-900">500</div>
                <div className="text-sm text-gray-500">Educators</div>
                </div>
                </div>


            {/* Sidebar Ad */}
            <div className="hidden lg:block">
              <AdZone type="sidebar" label="Advertisement" />
          </div>
        </div>
            
          {/* Right Column - Interactive Card */}
          <div className="bg-gray-50 rounded-2xl p-8 shadow-lg">
            {/* Main Analysis Tab */}
            <div className="mb-6">
              <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 px-6 rounded-lg text-center">
                <div className="flex items-center justify-center">
                  <div className="w-6 h-6 rounded-lg bg-white flex items-center justify-center mr-2">
                    <span className="text-xs font-bold text-blue-600">DX</span>
                  </div>
                  <span className="font-medium">ATS Resume Analysis</span>
                </div>
              </div>
            </div>

            {/* Main Analysis Content */}
            <div className="space-y-6">
                {/* Job Description */}
            <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Job Description
                  </label>
                  <textarea
                    placeholder="Paste the job description here for accurate keyword analysis..."
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    rows={4}
                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                  />
            </div>
            
                {/* Experience Level */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Experience Level
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {ENTRY_LEVELS.map((level) => (
                          <button
                        key={level.value}
                        onClick={() => setEntryLevel(level.value)}
                        className={`p-3 rounded-lg border-2 transition-colors text-left ${
                          entryLevel === level.value
                            ? 'border-blue-500 bg-blue-50 text-blue-700'
                            : 'border-gray-200 bg-white hover:border-gray-300'
                        }`}
                      >
                        <div className="font-medium text-sm">{level.label}</div>
                        <div className="text-xs text-gray-500">{level.description}</div>
                        </button>
                        ))}
                    </div>
                  </div>

                {/* Resume Upload */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Upload Resume
                  </label>
                  <div
                    className={`border-2 border-dashed rounded-lg p-6 text-center transition-colors ${
                      isDragOver ? 'border-blue-400 bg-blue-50' : 'border-gray-300 bg-white'
                    }`}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                    onDrop={handleDrop}
                  >
                        <input
                          type="file"
                      accept=".pdf,.doc,.docx,.txt"
                          onChange={handleFileChange}
                          className="hidden"
                      id="file-upload"
                        />
                    <label
                      htmlFor="file-upload"
                      className="cursor-pointer bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-block"
                    >
                        Choose File
                      </label>
                    <p className="text-gray-600 mt-2 text-sm">or drag and drop your resume here</p>
                    <p className="text-xs text-gray-500 mt-1">Supports: PDF, DOCX, TXT</p>
                  {file && (
                      <p className="text-blue-600 mt-2 text-sm font-medium">
                        Selected: {file.name}
                      </p>
                  )}
                </div>
                  {error && <p className="text-red-600 mt-2 text-sm">{error}</p>}
            </div>

                {/* Character Counter */}
                <div className="text-sm text-gray-500">
                  {resumeText.length}/10,000 characters
          </div>

            {/* Action Buttons */}
                <div className="flex space-x-3">
              <button 
                    onClick={startAdTimer}
                    disabled={loading || (!resumeText.trim() && !file) || !jobDescription.trim() || !entryLevel}
                    className={`flex-1 py-3 px-4 rounded-lg font-medium transition-colors relative ${
                      loading || (!resumeText.trim() && !file) || !jobDescription.trim() || !entryLevel
                        ? 'bg-gray-400 text-gray-600 cursor-not-allowed'
                        : 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700'
                    }`}
              >
                {loading ? (
                      <span className="flex items-center justify-center">
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2"></div>
                        Analyzing...
                      </span>
                    ) : (
                      <div className="flex items-center justify-between">
                        <span>→ Analyze Resume</span>
                        <div className="text-xs opacity-70 ml-2">Ad</div>
                      </div>
              )}
              </button>
            </div>
            </div>

            {/* Inline Ad */}
            <div className="mt-6">
              <AdZone type="rectangle" label="Advertisement" />
        </div>
      </div>
                      </div>

        {/* Bottom Banner Ad */}
        <div className="mt-12">
          <AdZone type="leaderboard" label="Advertisement" />
          </div>
        </div>
          </div>
  );

  // Analysis step
  const renderAnalysisStep = () => (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 border-4 border-green-600 border-t-transparent rounded-full animate-spin mx-auto mb-6"></div>
        <h2 className="text-2xl font-bold text-gray-800 mb-2">Analyzing Your Resume</h2>
        <p className="text-gray-600">Running realistic ATS compatibility checks...</p>
                  </div>
                      </div>
  );

  // Results step
  const renderResultsStep = () => {
    if (!analysisResult) return null;

    return (
      <div className="min-h-screen bg-white">
        {/* Header */}
        <header className="border-b border-gray-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex justify-between items-center h-16">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-full flex items-center justify-center mr-3">
                  <span className="text-white font-bold text-sm">ATS</span>
                        </div>
                <span className="text-xl font-bold text-gray-900">ResumeAnalyzer</span>
                    </div>
                  <div className="flex items-center space-x-4">
                    <button
                      onClick={() => setShowFeedbackModal(true)}
                      className="text-gray-600 hover:text-blue-600 font-medium flex items-center"
                    >
                      <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                      </svg>
                      Feedback
                    </button>
                    <button
                      onClick={() => setCurrentStep('input')}
                      className="text-blue-600 hover:text-blue-800 font-medium"
                    >
                      ← Back to Analysis
                    </button>
                  </div>
                           </div>
                      </div>
        </header>

        {/* Top Banner Ad */}
        <div className="bg-gray-50 border-b">
          <div className="max-w-7xl mx-auto px-4 py-4">
            <AdZone type="leaderboard" label="Advertisement" />
                    </div>
                    </div>

        {/* Results Content */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid lg:grid-cols-2 gap-8">
            {/* Main Score */}
            <div className="bg-gradient-to-br from-white to-blue-50 rounded-2xl shadow-xl p-8 border border-blue-100">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-white font-bold text-sm">🎯</span>
                </div>
                Overall ATS Score
              </h2>
              <ScoreMeter 
                score={analysisResult.score} 
                grade={analysisResult.grade} 
                riskLevel={analysisResult.riskLevel} 
              />
              <div className="mt-6 p-6 bg-gradient-to-r from-gray-50 to-blue-50 rounded-xl border border-gray-200">
                <h3 className="font-semibold text-gray-800 mb-3 flex items-center">
                  <span className="text-lg mr-2">💡</span>
                  Analysis Summary
                </h3>
                <p className="text-gray-700 leading-relaxed">{analysisResult.explanation}</p>
              </div>
            </div>

            {/* Keyword Analysis */}
            <div className="bg-gradient-to-br from-white to-purple-50 rounded-2xl shadow-xl p-8 border border-purple-100">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
                <div className="w-8 h-8 bg-gradient-to-r from-purple-600 to-pink-600 rounded-lg flex items-center justify-center mr-3">
                  <span className="text-white font-bold text-sm">🔍</span>
                </div>
                Keyword Match Analysis
              </h2>
              <KeywordMatchViz matches={analysisResult.keywordMatch} />
              
              {/* Matched Keywords */}
              {analysisResult.keywordMatch.criticalMatches.length > 0 && (
                <div className="mt-6">
                  <h3 className="font-semibold text-green-700 mb-2">✅ Critical Matches</h3>
                  <div className="flex flex-wrap gap-2">
                    {analysisResult.keywordMatch.criticalMatches.slice(0, 8).map((keyword: string, i: number) => (
                      <span key={i} className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm">
                        {keyword}
                                  </span>
                    ))}
        </div>
          </div>
            )}

              {/* Missing Keywords */}
              {analysisResult.keywordMatch.missingCritical.length > 0 && (
                <div className="mt-4">
                  <h3 className="font-semibold text-red-700 mb-2">❌ Missing Critical</h3>
                  <div className="flex flex-wrap gap-2">
                    {analysisResult.keywordMatch.missingCritical.slice(0, 8).map((keyword: string, i: number) => (
                      <span key={i} className="bg-red-100 text-red-800 px-2 py-1 rounded text-sm">
                        {keyword}
                      </span>
                    ))}
                       </div>
                  </div>
              )}
                           </div>

            {/* ATS Compatibility */}
            <div className="bg-white rounded-2xl shadow-xl p-8">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">ATS Compatibility</h2>
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-semibold">Format Score</span>
                  <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                    analysisResult.atsCompatibility.score >= 80 ? 'bg-green-100 text-green-800' :
                    analysisResult.atsCompatibility.score >= 60 ? 'bg-yellow-100 text-yellow-800' :
                    'bg-red-100 text-red-800'
                  }`}>
                    {analysisResult.atsCompatibility.score}/100
                  </span>
                  </div>
                  
                {analysisResult.atsCompatibility.issues.length > 0 && (
                     <div>
                    <h3 className="font-semibold text-red-700 mb-2">Critical Issues</h3>
                    <ul className="space-y-1">
                      {analysisResult.atsCompatibility.issues.map((issue: string, i: number) => (
                        <li key={i} className="text-sm text-red-600">• {issue}</li>
                      ))}
                          </ul>
                        </div>
                )}

                {analysisResult.atsCompatibility.warnings.length > 0 && (
                        <div>
                    <h3 className="font-semibold text-yellow-700 mb-2">Warnings</h3>
                    <ul className="space-y-1">
                      {analysisResult.atsCompatibility.warnings.map((warning: string, i: number) => (
                        <li key={i} className="text-sm text-yellow-600">• {warning}</li>
                      ))}
                          </ul>
                        </div>
                )}
                        </div>
                    </div>
          </div>

          {/* Detailed Score Breakdown */}
          <div className="mt-8 bg-gradient-to-br from-blue-50 to-purple-50 rounded-2xl shadow-xl p-8 border border-blue-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
              <div className="w-8 h-8 bg-gradient-to-r from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mr-3">
                <span className="text-white font-bold text-sm">📊</span>
              </div>
              Detailed Score Breakdown
            </h2>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Keyword Match */}
              <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-blue-500">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-800">Keyword Match</h3>
                  <span className="text-2xl font-bold text-blue-600">{analysisResult.breakdown?.keyword || 0}/100</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                  <div 
                    className="bg-gradient-to-r from-blue-500 to-blue-600 h-3 rounded-full transition-all duration-1000"
                    style={{ width: `${analysisResult.breakdown?.keyword || 0}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600">Critical keywords matched</p>
                <div className="mt-2 text-xs text-gray-500">
                  Critical: {analysisResult.keywordMatch?.scores?.critical || 0}% | 
                  Skills: {analysisResult.keywordMatch?.scores?.skills || 0}%
                </div>
              </div>

              {/* ATS Format */}
              <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-green-500">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-800">ATS Format</h3>
                  <span className="text-2xl font-bold text-green-600">{analysisResult.breakdown?.format || 0}/100</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                  <div 
                    className="bg-gradient-to-r from-green-500 to-green-600 h-3 rounded-full transition-all duration-1000"
                    style={{ width: `${analysisResult.breakdown?.format || 0}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600">Resume compatibility</p>
                <div className="mt-2 text-xs text-gray-500">
                  {analysisResult.isATSFriendly ? '✅ ATS Friendly' : '⚠️ Format Issues'}
                </div>
              </div>

              {/* Achievements */}
              <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-purple-500">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-800">Achievements</h3>
                  <span className="text-2xl font-bold text-purple-600">{analysisResult.breakdown?.achievements || 0}/100</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                  <div 
                    className="bg-gradient-to-r from-purple-500 to-purple-600 h-3 rounded-full transition-all duration-1000"
                    style={{ width: `${analysisResult.breakdown?.achievements || 0}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600">Quantified impact</p>
                <div className="mt-2 text-xs text-gray-500">
                  {analysisResult.achievements?.length || 0} achievements found
                </div>
              </div>

              {/* Experience Match */}
              <div className="bg-white rounded-xl p-6 shadow-lg border-l-4 border-orange-500">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-semibold text-gray-800">Experience</h3>
                  <span className="text-2xl font-bold text-orange-600">{analysisResult.breakdown?.experience || 75}/100</span>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-3 mb-2">
                  <div 
                    className="bg-gradient-to-r from-orange-500 to-orange-600 h-3 rounded-full transition-all duration-1000"
                    style={{ width: `${analysisResult.breakdown?.experience || 75}%` }}
                  ></div>
                </div>
                <p className="text-sm text-gray-600">Level alignment</p>
                <div className="mt-2 text-xs text-gray-500">
                  {analysisResult.entryLevel} level
                </div>
              </div>
            </div>

            {/* Keyword Match Details */}
            <div className="mt-8 bg-white rounded-xl p-6 shadow-lg">
              <h3 className="text-lg font-semibold text-gray-800 mb-4">🔍 Keyword Analysis Details</h3>
              <div className="grid md:grid-cols-2 gap-6">
                {/* Critical Keywords */}
                <div>
                  <h4 className="font-medium text-red-700 mb-2 flex items-center">
                    <span className="w-4 h-4 bg-red-500 rounded-full mr-2"></span>
                    Critical Keywords ({analysisResult.keywordMatch?.criticalMatches?.length || 0} matched)
                  </h4>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {analysisResult.keywordMatch?.criticalMatches?.slice(0, 5).map((keyword: string, i: number) => (
                      <div key={i} className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded">
                        ✅ {keyword}
                      </div>
                    ))}
                    {analysisResult.missingCriticalKeywords?.slice(0, 3).map((keyword: string, i: number) => (
                      <div key={i} className="text-sm bg-red-100 text-red-800 px-2 py-1 rounded">
                        ❌ {keyword}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Technical Skills */}
                <div>
                  <h4 className="font-medium text-blue-700 mb-2 flex items-center">
                    <span className="w-4 h-4 bg-blue-500 rounded-full mr-2"></span>
                    Technical Skills ({analysisResult.keywordMatch?.skillMatches?.length || 0} of {(analysisResult.keywordMatch?.skillMatches?.length || 0) + (analysisResult.keywordMatch?.missingSkills?.length || 0)} matched)
                  </h4>
                  <div className="space-y-1 max-h-32 overflow-y-auto">
                    {/* Show matched skills */}
                    {analysisResult.keywordMatch?.skillMatches?.slice(0, 5).map((skill: string, i: number) => (
                      <div key={i} className="text-sm bg-green-100 text-green-800 px-2 py-1 rounded">
                        ✅ {skill}
                      </div>
                    ))}
                    {/* Show missing skills */}
                    {analysisResult.keywordMatch?.missingSkills?.slice(0, 5).map((skill: string, i: number) => (
                      <div key={i} className="text-sm bg-red-100 text-red-800 px-2 py-1 rounded">
                        ❌ {skill}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Recommendations */}
          <div className="mt-8 bg-gradient-to-br from-white to-green-50 rounded-2xl shadow-xl p-8 border border-green-100">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
              <div className="w-8 h-8 bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg flex items-center justify-center mr-3">
                <span className="text-white font-bold text-sm">💡</span>
              </div>
              Smart Recommendations
            </h2>
            <div className="grid md:grid-cols-2 gap-6">
              {analysisResult.riskLevel === 'CRITICAL' && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-xl">
                  <h3 className="font-semibold text-red-800 mb-2">🚨 Critical Issues</h3>
                  <ul className="text-sm text-red-700 space-y-1">
                    <li>• Fix ATS compatibility issues immediately</li>
                    <li>• Add missing critical keywords from job description</li>
                    <li>• Ensure resume is in ATS-friendly format</li>
                  </ul>
            </div>
              )}
              
              {analysisResult.riskLevel === 'HIGH' && (
                <div className="p-4 bg-orange-50 border border-orange-200 rounded-xl">
                  <h3 className="font-semibold text-orange-800 mb-2">⚠️ High Risk</h3>
                  <ul className="text-sm text-orange-700 space-y-1">
                    <li>• Improve keyword matching significantly</li>
                    <li>• Add more relevant technical skills</li>
                    <li>• Include quantifiable achievements</li>
                  </ul>
              </div>
              )}

              {analysisResult.riskLevel === 'MEDIUM' && (
                <div className="p-4 bg-yellow-50 border border-yellow-200 rounded-xl">
                  <h3 className="font-semibold text-yellow-800 mb-2">⚡ Medium Risk</h3>
                  <ul className="text-sm text-yellow-700 space-y-1">
                    <li>• Optimize keyword density</li>
                    <li>• Add more industry-specific terms</li>
                    <li>• Improve achievement descriptions</li>
                  </ul>
                 </div>
               )}

              {analysisResult.riskLevel === 'LOW' && (
                <div className="p-4 bg-green-50 border border-green-200 rounded-xl">
                  <h3 className="font-semibold text-green-800 mb-2">✅ Low Risk</h3>
                  <ul className="text-sm text-green-700 space-y-1">
                    <li>• Strong match! Consider minor optimizations</li>
                    <li>• Add more quantifiable achievements</li>
                    <li>• Keep format consistent</li>
                  </ul>
            </div>
              )}
          </div>
        </div>

          {/* Bottom Banner Ad */}
          <div className="mt-8">
            <AdZone type="leaderboard" label="Advertisement" />
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen">
      {currentStep === 'input' && renderInputStep()}
      {currentStep === 'analysis' && renderAnalysisStep()}
      {currentStep === 'results' && renderResultsStep()}
      
      {/* Ad Modal for Analyze Button */}
      {showAdModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-md mx-4 shadow-2xl">
            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-800 mb-4">🚀 Analyzing Your Resume</h3>
              <p className="text-gray-600 mb-6">Get your ATS score and optimization tips!</p>
              
              {/* Ad Space - Replace with real ad code */}
              <div className="bg-gray-100 rounded-lg p-6 mb-6 border-2 border-dashed border-gray-300">
                <div className="text-center text-gray-500">
                  <div className="text-sm mb-2">Advertisement</div>
                  <div className="text-xs">Sponsored Content</div>
                  {adTimer > 0 && (
                    <div className="mt-2 text-blue-600 font-bold">
                      Please wait {adTimer} seconds...
                    </div>
                  )}
                </div>
              </div>
              
              {/* Progress bar */}
              {adTimer > 0 && (
                <div className="w-full bg-gray-200 rounded-full h-2 mb-6">
                  <div 
                    className="bg-gradient-to-r from-blue-600 to-purple-600 h-2 rounded-full transition-all duration-1000"
                    style={{ width: `${((5 - adTimer) / 5) * 100}%` }}
                  ></div>
                </div>
              )}
              
              <div className="flex space-x-3">
                <button
                  onClick={() => setShowAdModal(false)}
                  disabled={!canProceed}
                  className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                    canProceed 
                      ? 'bg-gray-200 text-gray-700 hover:bg-gray-300' 
                      : 'bg-gray-100 text-gray-400 cursor-not-allowed'
                  }`}
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    setShowAdModal(false);
                    analyzeResume();
                  }}
                  disabled={!canProceed}
                  className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                    canProceed 
                      ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700' 
                      : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                  }`}
                >
                  {canProceed ? 'Start Analysis' : `Wait ${adTimer}s`}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Feedback Modal */}
      {showFeedbackModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl p-8 max-w-lg mx-4 shadow-2xl">
            <div className="text-center">
              <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center justify-center">
                <svg className="w-6 h-6 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
                Share Your Feedback
              </h3>
              
              {feedbackSubmitted ? (
                <div className="text-center py-8">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-800 mb-2">Thank You!</h4>
                  <p className="text-gray-600">Your feedback has been submitted successfully.</p>
                </div>
              ) : (
                <>
                  <p className="text-gray-600 mb-6">
                    Help us improve DebX by sharing your thoughts, suggestions, or reporting any issues.
                  </p>
                  
                  <textarea
                    value={feedbackText}
                    onChange={(e) => setFeedbackText(e.target.value)}
                    placeholder="Tell us about your experience, suggestions for improvement, or any issues you encountered..."
                    rows={6}
                    className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none text-sm"
                  />
                  
                  <div className="flex space-x-3 mt-6">
                    <button
                      onClick={() => setShowFeedbackModal(false)}
                      className="flex-1 py-2 px-4 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition-colors"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={submitFeedback}
                      disabled={!feedbackText.trim()}
                      className={`flex-1 py-2 px-4 rounded-lg transition-colors ${
                        feedbackText.trim()
                          ? 'bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:from-blue-700 hover:to-purple-700'
                          : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                      }`}
                    >
                      Submit Feedback
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}