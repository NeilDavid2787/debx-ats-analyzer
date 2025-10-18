// Simple MVP ATS Scoring System
// Quick and reliable scoring without complex keyword databases

export interface SimpleScoreResult {
  overallScore: number;
  keywordScore: number;
  impactScore: number;
  skillsScore: number;
  formatScore: number;
  grade: 'EXCELLENT' | 'VERY GOOD' | 'GOOD' | 'BELOW AVERAGE' | 'BAD';
  feedback: string[];
}

export class SimpleATSScoring {
  
  static analyzeResume(resumeText: string, role: string): SimpleScoreResult {
    console.log('🚀 Simple ATS Analysis Starting...');
    console.log('📝 Resume length:', resumeText.length);
    console.log('🎯 Role:', role);

    let totalScore = 0;
    const feedback: string[] = [];

    // 1. Keywords Analysis (40 points max)
    const keywordScore = this.analyzeKeywords(resumeText, role);
    totalScore += keywordScore;
    feedback.push(`Keywords: ${keywordScore}/40 points`);

    // 2. Impact Analysis (30 points max)
    const impactScore = this.analyzeImpact(resumeText);
    totalScore += impactScore;
    feedback.push(`Impact: ${impactScore}/30 points`);

    // 3. Skills Analysis (20 points max)
    const skillsScore = this.analyzeSkills(resumeText);
    totalScore += skillsScore;
    feedback.push(`Skills: ${skillsScore}/20 points`);

    // 4. Format Analysis (10 points max)
    const formatScore = this.analyzeFormat(resumeText);
    totalScore += formatScore;
    feedback.push(`Format: ${formatScore}/10 points`);

    // Determine grade
    const grade = this.getGrade(totalScore);

    console.log('✅ Simple Analysis Complete:', {
      total: totalScore,
      keywords: keywordScore,
      impact: impactScore,
      skills: skillsScore,
      format: formatScore,
      grade
    });

    return {
      overallScore: totalScore,
      keywordScore,
      impactScore,
      skillsScore,
      formatScore,
      grade,
      feedback
    };
  }

  private static analyzeKeywords(resumeText: string, role: string): number {
    const text = resumeText.toLowerCase();
    
    // Tech keywords (adjust based on role)
    const techKeywords = [
      'javascript', 'python', 'java', 'react', 'node', 'aws', 'sql', 'git', 'api',
      'html', 'css', 'typescript', 'angular', 'vue', 'mongodb', 'docker', 'kubernetes',
      'machine learning', 'ai', 'data science', 'analytics', 'cloud', 'azure', 'gcp',
      'agile', 'scrum', 'devops', 'ci/cd', 'testing', 'debugging', 'optimization'
    ];

    // Role-specific keywords
    const roleKeywords = this.getRoleKeywords(role);
    const allKeywords = [...techKeywords, ...roleKeywords];

    // Count matches
    const matches = allKeywords.filter(keyword => text.includes(keyword.toLowerCase()));
    const score = Math.min(40, matches.length * 2); // 2 points per keyword, max 40

    console.log(`🔑 Found ${matches.length} keywords:`, matches.slice(0, 5));
    return score;
  }

  private static analyzeImpact(resumeText: string): number {
    const text = resumeText.toLowerCase();
    let score = 0;

    // Check for numbers and percentages
    const hasNumbers = /\d+%|\$\d+|\d+\+|\d+k|\d+m/i.test(text);
    const hasAchievements = /increased|improved|reduced|saved|grew|boosted|enhanced|optimized/i.test(text);
    const hasScale = /\d+\+?\s*(users?|customers?|clients?|employees?|team)/i.test(text);

    if (hasNumbers && hasAchievements && hasScale) {
      score = 30; // Perfect impact
    } else if (hasNumbers && hasAchievements) {
      score = 20; // Good impact
    } else if (hasNumbers || hasAchievements) {
      score = 10; // Basic impact
    } else {
      score = 0; // No impact
    }

    console.log(`💥 Impact analysis: ${score}/30 (numbers: ${hasNumbers}, achievements: ${hasAchievements}, scale: ${hasScale})`);
    return score;
  }

  private static analyzeSkills(resumeText: string): number {
    const text = resumeText.toLowerCase();
    
    const skillIndicators = [
      'experience', 'skills', 'education', 'project', 'team', 'leadership',
      'communication', 'problem solving', 'collaboration', 'management'
    ];

    const matches = skillIndicators.filter(skill => text.includes(skill));
    const score = Math.min(20, matches.length * 2); // 2 points per skill, max 20

    console.log(`🛠️ Skills analysis: ${score}/20 (found: ${matches.length} skill indicators)`);
    return score;
  }

  private static analyzeFormat(resumeText: string): number {
    let score = 0;

    // Check for bullet points
    const hasBullets = /•|\*|-/.test(resumeText);
    if (hasBullets) score += 3;

    // Check for sections
    const hasSections = /experience|education|skills|summary|objective/i.test(resumeText);
    if (hasSections) score += 3;

    // Check for proper length (not too short or too long)
    const wordCount = resumeText.split(/\s+/).length;
    if (wordCount >= 200 && wordCount <= 800) {
      score += 4; // Good length
    } else if (wordCount >= 100 && wordCount <= 1000) {
      score += 2; // Acceptable length
    }

    console.log(`📋 Format analysis: ${score}/10 (bullets: ${hasBullets}, sections: ${hasSections}, words: ${wordCount})`);
    return Math.min(10, score);
  }

  private static getRoleKeywords(role: string): string[] {
    const roleMap: Record<string, string[]> = {
      'software engineer': ['coding', 'programming', 'development', 'software', 'engineering'],
      'data scientist': ['data', 'analysis', 'statistics', 'machine learning', 'python', 'r'],
      'product manager': ['product', 'strategy', 'roadmap', 'stakeholder', 'requirements'],
      'designer': ['design', 'ui', 'ux', 'wireframe', 'prototype', 'figma'],
      'marketing': ['marketing', 'campaign', 'brand', 'social media', 'content', 'seo'],
      'sales': ['sales', 'revenue', 'client', 'customer', 'business development'],
      'finance': ['finance', 'budget', 'financial', 'accounting', 'analysis', 'revenue']
    };

    return roleMap[role.toLowerCase()] || [];
  }

  private static getGrade(score: number): 'EXCELLENT' | 'VERY GOOD' | 'GOOD' | 'BELOW AVERAGE' | 'BAD' {
    if (score >= 85) return 'EXCELLENT';
    if (score >= 70) return 'VERY GOOD';
    if (score >= 55) return 'GOOD';
    if (score >= 40) return 'BELOW AVERAGE';
    return 'BAD';
  }
}
