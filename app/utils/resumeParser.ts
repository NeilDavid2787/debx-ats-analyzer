// Resume Parser - Extracts structured data from resume text
import { ParsedResume, ContactInfo, WorkExperience, Education, Skill, Certification, Project, ResumeMetadata } from './atsScoring';

export class ResumeParser {
  
  // Main parsing method
  public parseResume(text: string, format: 'txt' | 'pdf' | 'docx' | 'html' = 'txt'): ParsedResume {
    const lines = text.split('\n').filter(line => line.trim().length > 0);
    
    return {
      contact: this.extractContactInfo(text, lines),
      summary: this.extractSummary(text, lines),
      experience: this.extractWorkExperience(text, lines),
      education: this.extractEducation(text, lines),
      skills: this.extractSkills(text, lines),
      certifications: this.extractCertifications(text, lines),
      projects: this.extractProjects(text, lines),
      metadata: this.extractMetadata(text, lines, format),
    };
  }

  // Extract contact information
  private extractContactInfo(text: string, lines: string[]): ContactInfo {
    const contact: ContactInfo = {
      name: '',
      email: '',
    };

    // Extract name (usually first line or first few words)
    if (lines.length > 0) {
      const firstLine = lines[0].trim();
      if (firstLine.length > 0 && !firstLine.includes('@') && !firstLine.includes('http')) {
        contact.name = firstLine.split(' ').slice(0, 2).join(' '); // First two words as name
      }
    }

    // Extract email
    const emailMatch = text.match(/\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/);
    if (emailMatch) {
      contact.email = emailMatch[0];
    }

    // Extract phone
    const phoneMatch = text.match(/\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/);
    if (phoneMatch) {
      contact.phone = phoneMatch[0];
    }

    // Extract LinkedIn
    const linkedinMatch = text.match(/linkedin\.com\/in\/[a-zA-Z0-9-]+/i);
    if (linkedinMatch) {
      contact.linkedin = `https://${linkedinMatch[0]}`;
    }

    // Extract website
    const websiteMatch = text.match(/\b(https?:\/\/)?(www\.)?[a-zA-Z0-9-]+\.[a-zA-Z]{2,}(\/\S*)?\b/);
    if (websiteMatch && !websiteMatch[0].includes('linkedin.com')) {
      contact.website = websiteMatch[0].startsWith('http') ? websiteMatch[0] : `https://${websiteMatch[0]}`;
    }

    // Extract location (look for city, state patterns)
    const locationMatch = text.match(/\b[A-Z][a-z]+,\s*[A-Z]{2}\b/);
    if (locationMatch) {
      contact.location = locationMatch[0];
    }

    return contact;
  }

  // Extract professional summary
  private extractSummary(text: string, lines: string[]): string {
    const summaryKeywords = ['summary', 'profile', 'objective', 'overview', 'about'];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].toLowerCase();
      if (summaryKeywords.some(keyword => line.includes(keyword))) {
        // Collect next few lines as summary
        const summaryLines = [];
        for (let j = i + 1; j < Math.min(i + 5, lines.length); j++) {
          const nextLine = lines[j].trim();
          if (nextLine.length > 0 && !this.isSectionHeader(nextLine)) {
            summaryLines.push(nextLine);
          } else {
            break;
          }
        }
        return summaryLines.join(' ');
      }
    }
    
    return '';
  }

  // Extract work experience
  private extractWorkExperience(text: string, lines: string[]): WorkExperience[] {
    const experience: WorkExperience[] = [];
    const experienceKeywords = ['experience', 'work', 'employment', 'job', 'career'];
    
    let inExperienceSection = false;
    let currentExperience: Partial<WorkExperience> = {};
    let currentLines: string[] = [];
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      const lowerLine = line.toLowerCase();
      
      // Check if we're entering experience section
      if (experienceKeywords.some(keyword => lowerLine.includes(keyword))) {
        inExperienceSection = true;
        continue;
      }
      
      if (inExperienceSection) {
        // Check if this is a new experience entry (company name pattern)
        if (this.isCompanyLine(line)) {
          // Save previous experience if exists
          if (currentExperience.company && currentExperience.title) {
            experience.push(this.buildWorkExperience(currentExperience, currentLines));
          }
          
          // Start new experience
          currentExperience = {
            company: line,
            title: '',
            startDate: '',
            description: '',
            achievements: [],
            skills: [],
          };
          currentLines = [];
        } else if (currentExperience.company) {
          // Check if this is a job title line
          if (!currentExperience.title && this.isJobTitleLine(line)) {
            currentExperience.title = line;
          }
          // Check if this is a date line
          else if (!currentExperience.startDate && this.isDateLine(line)) {
            const dates = this.extractDates(line);
            currentExperience.startDate = dates.start;
            currentExperience.endDate = dates.end;
          }
          // Add to description
          else if (line.length > 0) {
            currentLines.push(line);
          }
        }
      }
    }
    
    // Add last experience
    if (currentExperience.company && currentExperience.title) {
      experience.push(this.buildWorkExperience(currentExperience, currentLines));
    }
    
    return experience;
  }

  // Extract education
  private extractEducation(text: string, lines: string[]): Education[] {
    const education: Education[] = [];
    const educationKeywords = ['education', 'degree', 'university', 'college', 'school'];
    
    let inEducationSection = false;
    let currentEducation: Partial<Education> = {};
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      const lowerLine = line.toLowerCase();
      
      if (educationKeywords.some(keyword => lowerLine.includes(keyword))) {
        inEducationSection = true;
        continue;
      }
      
      if (inEducationSection) {
        if (this.isDegreeLine(line)) {
          if (currentEducation.degree) {
            education.push(this.buildEducation(currentEducation));
          }
          currentEducation = { degree: line };
        } else if (currentEducation.degree && !currentEducation.institution) {
          if (this.isInstitutionLine(line)) {
            currentEducation.institution = line;
          }
        } else if (currentEducation.institution && !currentEducation.graduationDate) {
          const dates = this.extractDates(line);
          if (dates.start) {
            currentEducation.graduationDate = dates.start;
          }
        } else if (currentEducation.graduationDate && !currentEducation.field) {
          currentEducation.field = line;
        }
      }
    }
    
    // Add last education
    if (currentEducation.degree) {
      education.push(this.buildEducation(currentEducation));
    }
    
    return education;
  }

  // Extract skills
  private extractSkills(text: string, lines: string[]): Skill[] {
    const skills: Skill[] = [];
    const skillsKeywords = ['skills', 'competencies', 'expertise', 'technologies', 'tools'];
    
    let inSkillsSection = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      const lowerLine = line.toLowerCase();
      
      if (skillsKeywords.some(keyword => lowerLine.includes(keyword))) {
        inSkillsSection = true;
        continue;
      }
      
      if (inSkillsSection) {
        // Check if we've moved to another section
        if (this.isSectionHeader(line)) {
          break;
        }
        
        // Extract skills from line
        const lineSkills = this.parseSkillsLine(line);
        skills.push(...lineSkills);
      }
    }
    
    return skills;
  }

  // Extract certifications
  private extractCertifications(text: string, lines: string[]): Certification[] {
    const certifications: Certification[] = [];
    const certKeywords = ['certifications', 'certificates', 'credentials', 'licenses'];
    
    let inCertSection = false;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      const lowerLine = line.toLowerCase();
      
      if (certKeywords.some(keyword => lowerLine.includes(keyword))) {
        inCertSection = true;
        continue;
      }
      
      if (inCertSection) {
        if (this.isSectionHeader(line)) {
          break;
        }
        
        if (line.length > 0) {
          const cert = this.parseCertificationLine(line);
          if (cert) {
            certifications.push(cert);
          }
        }
      }
    }
    
    return certifications;
  }

  // Extract projects
  private extractProjects(text: string, lines: string[]): Project[] {
    const projects: Project[] = [];
    const projectKeywords = ['projects', 'portfolio', 'achievements', 'key projects'];
    
    let inProjectSection = false;
    let currentProject: Partial<Project> = {};
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      const lowerLine = line.toLowerCase();
      
      if (projectKeywords.some(keyword => lowerLine.includes(keyword))) {
        inProjectSection = true;
        continue;
      }
      
      if (inProjectSection) {
        if (this.isSectionHeader(line)) {
          break;
        }
        
        if (this.isProjectTitleLine(line)) {
          if (currentProject.name) {
            projects.push(this.buildProject(currentProject));
          }
          currentProject = { name: line, description: '', technologies: [], outcomes: [] };
        } else if (currentProject.name && line.length > 0) {
          if (!currentProject.description) {
            currentProject.description = line;
          } else {
            // Check if line contains technologies or outcomes
            if (this.containsTechnologies(line)) {
              currentProject.technologies = this.extractTechnologies(line);
            } else {
              if (!currentProject.outcomes) {
                currentProject.outcomes = [];
              }
              currentProject.outcomes.push(line);
            }
          }
        }
      }
    }
    
    // Add last project
    if (currentProject.name) {
      projects.push(this.buildProject(currentProject));
    }
    
    return projects;
  }

  // Extract metadata
  private extractMetadata(text: string, lines: string[], format: string): ResumeMetadata {
    return {
      wordCount: text.split(/\s+/).filter(word => word.length > 0).length,
      lineCount: lines.length,
      characterCount: text.length,
      format: format as 'txt' | 'pdf' | 'docx' | 'html',
    };
  }

  // Helper methods
  private isSectionHeader(line: string): boolean {
    const sectionKeywords = [
      'experience', 'work', 'employment', 'education', 'skills', 'projects',
      'certifications', 'summary', 'profile', 'objective', 'overview'
    ];
    return sectionKeywords.some(keyword => 
      line.toLowerCase().includes(keyword) && line.length < 50
    );
  }

  private isCompanyLine(line: string): boolean {
    // Company names usually contain business-related words
    const companyIndicators = ['inc', 'corp', 'llc', 'ltd', 'company', 'corporation', 'group', 'associates'];
    return companyIndicators.some(indicator => 
      line.toLowerCase().includes(indicator)
    ) || line.length > 3 && line.length < 50;
  }

  private isJobTitleLine(line: string): boolean {
    // Job titles are usually shorter and contain position words
    const titleIndicators = ['manager', 'director', 'engineer', 'analyst', 'specialist', 'coordinator', 'assistant'];
    return titleIndicators.some(indicator => 
      line.toLowerCase().includes(indicator)
    ) || line.length < 40;
  }

  private isDateLine(line: string): boolean {
    // Look for date patterns
    return /\d{4}/.test(line) || /\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)\b/i.test(line);
  }

  private isDegreeLine(line: string): boolean {
    const degreeIndicators = ['bachelor', 'master', 'phd', 'doctorate', 'associate', 'diploma'];
    return degreeIndicators.some(indicator => 
      line.toLowerCase().includes(indicator)
    );
  }

  private isInstitutionLine(line: string): boolean {
    const institutionIndicators = ['university', 'college', 'school', 'institute', 'academy'];
    return institutionIndicators.some(indicator => 
      line.toLowerCase().includes(indicator)
    );
  }

  private isProjectTitleLine(line: string): boolean {
    // Project titles are usually descriptive but not too long
    return line.length > 5 && line.length < 60 && !this.isSectionHeader(line);
  }

  private extractDates(line: string): { start: string; end?: string } {
    const datePattern = /\b(19|20)\d{2}\b/g;
    const dates = line.match(datePattern);
    
    if (dates && dates.length > 0) {
      return {
        start: dates[0],
        end: dates.length > 1 ? dates[1] : undefined,
      };
    }
    
    return { start: '' };
  }

  private parseSkillsLine(line: string): Skill[] {
    const skills: Skill[] = [];
    
    // Split by common separators
    const skillParts = line.split(/[,•·|]/).map(s => s.trim()).filter(s => s.length > 0);
    
    skillParts.forEach(skill => {
      if (skill.length > 1) {
        skills.push({
          name: skill,
          category: this.categorizeSkill(skill),
        });
      }
    });
    
    return skills;
  }

  private categorizeSkill(skill: string): 'technical' | 'soft' | 'industry' {
    const technicalSkills = [
      'javascript', 'python', 'java', 'react', 'node', 'sql', 'aws', 'docker',
      'git', 'html', 'css', 'typescript', 'angular', 'vue', 'mongodb', 'postgresql'
    ];
    
    const softSkills = [
      'leadership', 'communication', 'teamwork', 'problem solving', 'time management',
      'adaptability', 'creativity', 'critical thinking', 'collaboration'
    ];
    
    const lowerSkill = skill.toLowerCase();
    
    if (technicalSkills.some(tech => lowerSkill.includes(tech))) {
      return 'technical';
    } else if (softSkills.some(soft => lowerSkill.includes(soft))) {
      return 'soft';
    } else {
      return 'industry';
    }
  }

  private parseCertificationLine(line: string): Certification | null {
    // Simple parsing - can be enhanced
    if (line.length < 5) return null;
    
    return {
      name: line,
      issuer: 'Unknown',
      date: new Date().getFullYear().toString(),
    };
  }

  private containsTechnologies(line: string): boolean {
    const techIndicators = ['javascript', 'python', 'react', 'node', 'sql', 'aws', 'docker'];
    return techIndicators.some(tech => line.toLowerCase().includes(tech));
  }

  private extractTechnologies(line: string): string[] {
    const techIndicators = ['javascript', 'python', 'react', 'node', 'sql', 'aws', 'docker', 'git', 'html', 'css'];
    return techIndicators.filter(tech => line.toLowerCase().includes(tech));
  }

  private buildWorkExperience(exp: Partial<WorkExperience>, lines: string[]): WorkExperience {
    const description = lines.join(' ');
    const achievements = lines.filter(line => 
      line.includes('achieved') || line.includes('increased') || line.includes('improved') ||
      line.includes('managed') || line.includes('led') || line.includes('developed')
    );
    
    const skills = this.extractSkillsFromText(description);
    
    return {
      company: exp.company || 'Unknown Company',
      title: exp.title || 'Unknown Title',
      startDate: exp.startDate || 'Unknown',
      endDate: exp.endDate,
      description: description || 'No description provided',
      achievements: achievements.length > 0 ? achievements : ['No specific achievements listed'],
      skills: skills,
      industry: exp.industry,
    };
  }

  private buildEducation(edu: Partial<Education>): Education {
    return {
      degree: edu.degree || 'Unknown Degree',
      institution: edu.institution || 'Unknown Institution',
      graduationDate: edu.graduationDate || 'Unknown',
      gpa: edu.gpa,
      field: edu.field || 'Unknown Field',
    };
  }

  private buildProject(proj: Partial<Project>): Project {
    return {
      name: proj.name || 'Unknown Project',
      description: proj.description || 'No description provided',
      technologies: proj.technologies || [],
      outcomes: proj.outcomes || [],
    };
  }

  private extractSkillsFromText(text: string): string[] {
    const skillKeywords = [
      'javascript', 'python', 'java', 'react', 'node', 'sql', 'aws', 'docker',
      'git', 'html', 'css', 'typescript', 'angular', 'vue', 'mongodb', 'postgresql',
      'leadership', 'communication', 'teamwork', 'problem solving', 'project management'
    ];
    
    return skillKeywords.filter(skill => 
      text.toLowerCase().includes(skill)
    );
  }
}
