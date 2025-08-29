#!/usr/bin/env node

// Keyword Database Parser for your actual keyword database
const fs = require('fs');
const path = require('path');

class KeywordDatabaseParser {
  constructor() {
    this.filePath = 'ATS keyword file /🚀 Comprehensive ATS Keyword Database for 20 Tech Roles (2024–2025)____ - Sheet1.csv';
    this.parsedData = {};
  }

  // Parse the keyword database file
  parseDatabase() {
    try {
      console.log('📖 Reading your keyword database...');
      const fileContent = fs.readFileSync(this.filePath, 'utf8');
      
      console.log('🔍 Parsing database structure...');
      
      // Split into sections by role
      const roleSections = fileContent.split(/(?=ROLE \d+:)/);
      
      roleSections.forEach(section => {
        if (section.trim() && section.includes('ROLE')) {
          this.parseRoleSection(section);
        }
      });
      
      console.log('✅ Database parsing completed successfully!');
      return this.parsedData;
      
    } catch (error) {
      console.error('❌ Error parsing database:', error.message);
      return null;
    }
  }

  // Parse a single role section
  parseRoleSection(section) {
    const lines = section.split('\n');
    let currentRole = null;
    let currentSection = null;
    
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();
      
      // Skip empty lines
      if (!line) continue;
      
      // Check for role headers
      if (line.startsWith('ROLE')) {
        const roleMatch = line.match(/ROLE \d+: (.+)/);
        if (roleMatch) {
          currentRole = roleMatch[1].trim();
          this.parsedData[currentRole] = {
            coreKeywords: [],
            secondaryKeywords: [],
            tertiaryKeywords: [],
            bonusKeywords: [],
            actionVerbs: [],
            technicalSkills: [],
            certifications: [],
            toolsPlatforms: []
          };
          console.log(`📋 Found role: ${currentRole}`);
        }
        continue;
      }
      
      // Check for section headers
      if (line.includes('CORE KEYWORDS')) {
        currentSection = 'coreKeywords';
        continue;
      } else if (line.includes('SECONDARY KEYWORDS')) {
        currentSection = 'secondaryKeywords';
        continue;
      } else if (line.includes('TERTIARY KEYWORDS')) {
        currentSection = 'tertiaryKeywords';
        continue;
      } else if (line.includes('BONUS KEYWORDS')) {
        currentSection = 'bonusKeywords';
        continue;
      } else if (line.includes('ACTION VERBS:')) {
        currentSection = 'actionVerbs';
        continue;
      } else if (line.includes('TECHNICAL SKILLS:')) {
        currentSection = 'technicalSkills';
        continue;
      } else if (line.includes('CERTIFICATIONS:')) {
        currentSection = 'certifications';
        continue;
      } else if (line.includes('TOOLS & PLATFORMS:')) {
        currentSection = 'toolsPlatforms';
        continue;
      }
      
      // Process content lines
      if (currentRole && currentSection) {
        // Check if this line contains quoted content
        if (line.includes('"')) {
          // Extract content between quotes
          const startQuote = line.indexOf('"');
          const endQuote = line.lastIndexOf('"');
          
          if (startQuote !== -1 && endQuote !== -1 && startQuote !== endQuote) {
            const quotedContent = line.substring(startQuote + 1, endQuote);
            if (quotedContent.trim()) {
              // Store as a single string that we'll split later
              this.parsedData[currentRole][currentSection] = [quotedContent];
              console.log(`   📝 Parsed ${currentSection} for ${currentRole}: ${quotedContent.substring(0, 50)}...`);
            }
          }
        }
      }
    }
  }

  // Get all keywords for a specific role
  getRoleKeywords(roleName) {
    if (!this.parsedData[roleName]) {
      return null;
    }
    
    const role = this.parsedData[roleName];
    
    // Combine all keyword tiers and split into individual keywords
    const allKeywords = [
      ...role.coreKeywords,
      ...role.secondaryKeywords,
      ...role.tertiaryKeywords,
      ...role.bonusKeywords
    ].filter(keyword => keyword && keyword.trim());
    
    // Split comma-separated keywords and clean them
    const splitKeywords = allKeywords.reduce((acc, keywordGroup) => {
      if (keywordGroup) {
        const keywords = keywordGroup.split(',').map(k => k.trim()).filter(k => k && k.length > 1);
        return [...acc, ...keywords];
      }
      return acc;
    }, []);
    
    // Clean up action verbs, technical skills, etc.
    const cleanActionVerbs = role.actionVerbs[0] ? 
      role.actionVerbs[0].split(',').map(v => v.trim()).filter(v => v && v.length > 1) : [];
    
    const cleanTechnicalSkills = role.technicalSkills[0] ? 
      role.technicalSkills[0].split(',').map(s => s.trim()).filter(s => s && s.length > 1) : [];
    
    const cleanCertifications = role.certifications[0] ? 
      role.certifications[0].split(',').map(c => c.trim()).filter(c => c && c.length > 1) : [];
    
    const cleanToolsPlatforms = role.toolsPlatforms[0] ? 
      role.toolsPlatforms[0].split(',').map(t => t.trim()).filter(t => t && t.length > 1) : [];
    
    return {
      role: roleName,
      keywords: splitKeywords,
      actionVerbs: cleanActionVerbs,
      technicalSkills: cleanTechnicalSkills,
      certifications: cleanCertifications,
      toolsPlatforms: cleanToolsPlatforms,
      source: 'LOCAL_KEYWORD_DATABASE',
      confidence: 1.0
    };
  }

  // Get all available roles
  getAvailableRoles() {
    return Object.keys(this.parsedData);
  }

  // Get statistics about the database
  getDatabaseStats() {
    const roles = Object.keys(this.parsedData);
    let totalKeywords = 0;
    let totalActionVerbs = 0;
    let totalTechnicalSkills = 0;
    
    roles.forEach(role => {
      const roleData = this.getRoleKeywords(role);
      if (roleData) {
        totalKeywords += roleData.keywords.length;
        totalActionVerbs += roleData.actionVerbs.length;
        totalTechnicalSkills += roleData.technicalSkills.length;
      }
    });
    
    return {
      totalRoles: roles.length,
      totalKeywords,
      totalActionVerbs,
      totalTechnicalSkills,
      averageKeywordsPerRole: Math.round(totalKeywords / roles.length),
      roles: roles
    };
  }

  // Display parsed data for a specific role
  displayRoleData(roleName) {
    const roleData = this.getRoleKeywords(roleName);
    if (!roleData) {
      console.log(`❌ Role "${roleName}" not found in database`);
      return;
    }
    
    console.log(`\n📋 ROLE: ${roleData.role}`);
    console.log('─'.repeat(50));
    console.log(`🔑 Total Keywords: ${roleData.keywords.length}`);
    console.log(`🚀 Action Verbs: ${roleData.actionVerbs.length}`);
    console.log(`💻 Technical Skills: ${roleData.technicalSkills.length}`);
    console.log(`🏆 Certifications: ${roleData.certifications.length}`);
    console.log(`🛠️ Tools & Platforms: ${roleData.toolsPlatforms.length}`);
    
    console.log(`\n🔑 Sample Keywords (first 10):`);
    console.log(`   ${roleData.keywords.slice(0, 10).join(', ')}`);
    if (roleData.keywords.length > 10) {
      console.log(`   ... and ${roleData.keywords.length - 10} more`);
    }
    
    console.log(`\n🚀 Action Verbs:`);
    console.log(`   ${roleData.actionVerbs.join(', ')}`);
    
    console.log(`\n💻 Technical Skills:`);
    console.log(`   ${roleData.technicalSkills.join(', ')}`);
    
    console.log(`\n🏆 Certifications:`);
    console.log(`   ${roleData.certifications.join(', ')}`);
    
    console.log(`\n🛠️ Tools & Platforms:`);
    console.log(`   ${roleData.toolsPlatforms.join(', ')}`);
  }
}

// Test the parser
console.log('🚀 KEYWORD DATABASE PARSER TEST\n');
console.log('='.repeat(80));

const parser = new KeywordDatabaseParser();
const parsedData = parser.parseDatabase();

if (parsedData) {
  console.log('\n📊 DATABASE STATISTICS:');
  console.log('─'.repeat(50));
  const stats = parser.getDatabaseStats();
  console.log(`Total Roles: ${stats.totalRoles}`);
  console.log(`Total Keywords: ${stats.totalKeywords}`);
  console.log(`Total Action Verbs: ${stats.totalActionVerbs}`);
  console.log(`Total Technical Skills: ${stats.totalTechnicalSkills}`);
  console.log(`Average Keywords per Role: ${stats.averageKeywordsPerRole}`);
  
  console.log('\n🎯 Available Roles:');
  stats.roles.forEach((role, index) => {
    console.log(`   ${index + 1}. ${role}`);
  });
  
  // Display detailed data for first role
  console.log('\n' + '='.repeat(80));
  const firstRole = stats.roles[0];
  parser.displayRoleData(firstRole);
  
  console.log('\n🎉 DATABASE PARSER TEST COMPLETED!');
  console.log('   Your keyword database is now parsed and ready for integration!');
  console.log(`   Found ${stats.totalKeywords} keywords across ${stats.totalRoles} roles! 🚀✨`);
} else {
  console.log('❌ Failed to parse database file');
}
