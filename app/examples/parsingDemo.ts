// Practical Demonstration of Resume Parsing Logic
// Shows exactly how the parser identifies different information types

export class ParsingDemo {
  
  // Demo resume text with various information types
  static readonly DEMO_RESUME = `
    John Michael Smith
    Senior Software Engineer | Full Stack Developer
    📧 john.smith@techcompany.com | 📱 (555) 123-4567
    🌐 https://johnsmith.dev | 💼 linkedin.com/in/johnsmith
    🐙 github.com/johnsmith | 📍 123 Main Street, San Francisco, CA 94105
    
    EDUCATION
    Bachelor of Science in Computer Science
    Stanford University, Stanford, CA | 2015-2019
    GPA: 3.8/4.0 | Dean's List (3 semesters)
    
    WORK EXPERIENCE
    TechCorp Inc. | San Francisco, CA
    Senior Software Engineer | Jan 2022 - Present
    • Led development of microservices architecture serving 100K+ users
    • Implemented CI/CD pipeline reducing deployment time by 60%
    • Mentored 5 junior developers, 3 received promotions
    
    StartupXYZ | San Jose, CA
    Software Engineer | Jun 2019 - Dec 2021
    • Built React frontend and Node.js backend for e-commerce platform
    • Optimized database queries improving response time by 40%
    
    SKILLS
    Programming Languages: JavaScript (5 years, expert), Python (4 years, advanced), 
    Java (3 years, intermediate), TypeScript (3 years, advanced)
    
    Technologies: React, Node.js, AWS, Docker, Kubernetes, PostgreSQL, MongoDB
    
    LANGUAGES
    • English: Native
    • Spanish: Fluent (Professional working proficiency)
    • French: Intermediate (Conversational)
    
    CERTIFICATIONS
    • AWS Certified Solutions Architect - Associate (2021)
    • Google Cloud Professional Developer (2020)
    
    PROJECTS
    Open Source Library | Personal Project | 2020 - Present
    • 2K+ GitHub stars, 100+ contributors
    • Technologies: TypeScript, React, Node.js
    • Impact: Used by 50+ companies worldwide
    
    REFERENCES
    Available upon request
  `;

  // Step-by-step parsing demonstration
  static demonstrateParsing() {
    console.log('🔍 RESUME PARSING DEMONSTRATION\n');
    
    const text = this.DEMO_RESUME;
    
    // 1. Email Detection
    this.demonstrateEmailDetection(text);
    
    // 2. Phone Number Detection
    this.demonstratePhoneDetection(text);
    
    // 3. LinkedIn Detection
    this.demonstrateLinkedInDetection(text);
    
    // 4. Address Detection
    this.demonstrateAddressDetection(text);
    
    // 5. Education Detection
    this.demonstrateEducationDetection(text);
    
    // 6. Skills Detection
    this.demonstrateSkillsDetection(text);
    
    // 7. Context Analysis
    this.demonstrateContextAnalysis(text);
  }

  // 1. Email Detection Demo
  private static demonstrateEmailDetection(text: string) {
    console.log('📧 EMAIL DETECTION DEMO');
    console.log('=' .repeat(50));
    
    const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
    const matches = text.match(emailPattern);
    
    console.log('🔍 Pattern Used:');
    console.log(emailPattern.source);
    console.log('\n📋 What This Pattern Matches:');
    console.log('• Local part: letters, numbers, dots, underscores, hyphens, plus signs');
    console.log('• @ symbol: exactly one required');
    console.log('• Domain: letters, numbers, hyphens, dots');
    console.log('• TLD: 2+ characters (.com, .org, .edu, etc.)');
    
    console.log('\n✅ Found Emails:');
    if (matches) {
      matches.forEach((email, index) => {
        console.log(`  ${index + 1}. ${email}`);
        
        // Break down the email structure
        const [localPart, domain] = email.split('@');
        const [domainName, tld] = domain.split('.');
        
        console.log(`     Local Part: ${localPart}`);
        console.log(`     Domain: ${domainName}`);
        console.log(`     TLD: ${tld}`);
        console.log(`     Valid: ${emailPattern.test(email) ? '✅' : '❌'}`);
      });
    }
    
    console.log('\n🧪 Testing Different Email Formats:');
    const testEmails = [
      'john.doe@company.com',
      'user+tag@gmail.com',
      'firstname_lastname@domain.co.uk',
      '123@test.org',
      'john@company',           // Missing TLD
      '@company.com',           // Missing local part
      'john.company.com',       // Missing @
      'john@@company.com'       // Multiple @
    ];
    
    testEmails.forEach(email => {
      const isValid = emailPattern.test(email);
      console.log(`  ${email}: ${isValid ? '✅' : '❌'}`);
    });
    
    console.log('\n');
  }

  // 2. Phone Number Detection Demo
  private static demonstratePhoneDetection(text: string) {
    console.log('📱 PHONE NUMBER DETECTION DEMO');
    console.log('=' .repeat(50));
    
    const phonePatterns = [
      /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g,        // 555-123-4567
      /\(\d{3}\)\s?\d{3}[-.\s]?\d{4}/g,              // (555) 123-4567
      /\+\d{1,3}[-.\s]?\d{3}[-.\s]?\d{3}[-.\s]?\d{4}/g  // +1-555-123-4567
    ];
    
    console.log('🔍 Patterns Used:');
    phonePatterns.forEach((pattern, index) => {
      console.log(`  ${index + 1}. ${pattern.source}`);
    });
    
    console.log('\n📋 What Makes a Phone Number:');
    console.log('• Length: Exactly 10 digits (US) or 10-15 digits (international)');
    console.log('• Format: Specific patterns like XXX-XXX-XXXX or (XXX) XXX-XXXX');
    console.log('• Country Code: Optional +1 for US, +44 for UK, etc.');
    console.log('• Separators: Hyphens, dots, spaces, or parentheses');
    
    console.log('\n✅ Found Phone Numbers:');
    phonePatterns.forEach((pattern, index) => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => {
          console.log(`  Pattern ${index + 1}: ${match}`);
          
          // Analyze the format
          const digits = match.replace(/\D/g, '');
          const separators = match.match(/[-.\s()]/g);
          
          console.log(`     Digits: ${digits} (${digits.length} total)`);
          console.log(`     Separators: ${separators ? separators.join(', ') : 'none'}`);
          console.log(`     Format: ${this.identifyPhoneFormat(match)}`);
        });
      }
    });
    
    console.log('\n🧪 Testing Different Phone Formats:');
    const testPhones = [
      '555-123-4567',
      '(555) 123-4567',
      '555.123.4567',
      '555 123 4567',
      '+1-555-123-4567',
      '+44 20 7946 0958',
      '123-45-678',           // Wrong length
      '555-123-45678',        // Too long
      'ABC-DEF-GHIJ',         // Contains letters
      '1234567890'            // No separators
    ];
    
    testPhones.forEach(phone => {
      const isValid = phonePatterns.some(pattern => pattern.test(phone));
      console.log(`  ${phone}: ${isValid ? '✅' : '❌'}`);
    });
    
    console.log('\n');
  }

  // 3. LinkedIn Detection Demo
  private static demonstrateLinkedInDetection(text: string) {
    console.log('🔗 LINKEDIN DETECTION DEMO');
    console.log('=' .repeat(50));
    
    const linkedinPattern = /linkedin\.com\/in\/[a-zA-Z0-9-]+/i;
    
    console.log('🔍 Pattern Used:');
    console.log(linkedinPattern.source);
    
    console.log('\n📋 What Makes LinkedIn LinkedIn:');
    console.log('• Domain: Must contain "linkedin.com"');
    console.log('• Path: Must contain "/in/" (profile identifier)');
    console.log('• Username: Alphanumeric characters and hyphens only');
    console.log('• Case Insensitive: "LinkedIn.com/IN/username" works');
    
    const matches = text.match(linkedinPattern);
    console.log('\n✅ Found LinkedIn URLs:');
    if (matches) {
      matches.forEach((url, index) => {
        console.log(`  ${index + 1}. ${url}`);
        
        // Break down the LinkedIn URL structure
        const parts = url.split('/');
        const domain = parts[0];
        const path = parts[1];
        const username = parts[2];
        
        console.log(`     Domain: ${domain}`);
        console.log(`     Path: ${path}`);
        console.log(`     Username: ${username}`);
        console.log(`     Valid: ${linkedinPattern.test(url) ? '✅' : '❌'}`);
      });
    }
    
    console.log('\n🧪 Testing Different LinkedIn Formats:');
    const testLinkedIn = [
      'linkedin.com/in/john-doe',
      'linkedin.com/in/johndoe123',
      'linkedin.com/in/john_doe',
      'https://linkedin.com/in/john-doe',
      'www.linkedin.com/in/john-doe',
      'linkedin.com/john-doe',           // Missing /in/
      'linkedin.com/in/john.doe',        // Dots not allowed
      'linkedin.com/in/john doe',        // Spaces not allowed
      'facebook.com/in/john-doe'         // Wrong domain
    ];
    
    testLinkedIn.forEach(url => {
      const isValid = linkedinPattern.test(url);
      console.log(`  ${url}: ${isValid ? '✅' : '❌'}`);
    });
    
    console.log('\n');
  }

  // 4. Address Detection Demo
  private static demonstrateAddressDetection(text: string) {
    console.log('🏠 ADDRESS DETECTION DEMO');
    console.log('=' .repeat(50));
    
    const addressPattern = /\d+\s+[A-Za-z\s]+,\s*[A-Z][a-z]+,?\s*[A-Z]{2}\s*\d{5}/;
    
    console.log('🔍 Pattern Used:');
    console.log(addressPattern.source);
    
    console.log('\n📋 What Makes an Address an Address:');
    console.log('• Street Number: Starts with digits');
    console.log('• Street Name: Followed by letters and spaces');
    console.log('• Comma Separator: "," between street and city');
    console.log('• City: Capitalized city name');
    console.log('• State: Two-letter state abbreviation');
    console.log('• ZIP Code: 5-digit postal code');
    
    const matches = text.match(addressPattern);
    console.log('\n✅ Found Addresses:');
    if (matches) {
      matches.forEach((address, index) => {
        console.log(`  ${index + 1}. ${address}`);
        
        // Break down the address structure
        const parts = address.split(',');
        const streetPart = parts[0].trim();
        const cityStateZip = parts[1].trim();
        
        const streetMatch = streetPart.match(/^(\d+)\s+(.+)$/);
        const cityStateZipMatch = cityStateZip.match(/^([A-Z][a-z]+),?\s*([A-Z]{2})\s*(\d{5})$/);
        
        if (streetMatch && cityStateZipMatch) {
          console.log(`     Street Number: ${streetMatch[1]}`);
          console.log(`     Street Name: ${streetMatch[2]}`);
          console.log(`     City: ${cityStateZipMatch[1]}`);
          console.log(`     State: ${cityStateZipMatch[2]}`);
          console.log(`     ZIP: ${cityStateZipMatch[3]}`);
        }
        
        console.log(`     Valid: ${addressPattern.test(address) ? '✅' : '❌'}`);
      });
    }
    
    console.log('\n🧪 Testing Different Address Formats:');
    const testAddresses = [
      '123 Main Street, San Francisco, CA 94105',
      '456 Oak Avenue, New York, NY 10001',
      '789 Pine Road, Austin, TX 73301',
      'Main Street, San Francisco, CA 94105',        // Missing street number
      '123 Main Street San Francisco CA 94105',      // Missing commas
      '123 Main Street, San Francisco, California 94105'  // Full state name
    ];
    
    testAddresses.forEach(address => {
      const isValid = addressPattern.test(address);
      console.log(`  ${address}: ${isValid ? '✅' : '❌'}`);
    });
    
    console.log('\n');
  }

  // 5. Education Detection Demo
  private static demonstrateEducationDetection(text: string) {
    console.log('🎓 EDUCATION DETECTION DEMO');
    console.log('=' .repeat(50));
    
    const degreePatterns = [
      /bachelor|master|phd|doctorate|associate/i,
      /b\.?s\.?|m\.?s\.?|ph\.?d\.?|a\.?s\.?/i
    ];
    
    const institutionPatterns = [
      /university|college|school|institute|academy/i
    ];
    
    console.log('🔍 Degree Patterns Used:');
    degreePatterns.forEach((pattern, index) => {
      console.log(`  ${index + 1}. ${pattern.source}`);
    });
    
    console.log('\n🔍 Institution Patterns Used:');
    institutionPatterns.forEach((pattern, index) => {
      console.log(`  ${index + 1}. ${pattern.source}`);
    });
    
    console.log('\n📋 What Makes Education Education:');
    console.log('• Degree Keywords: Bachelor, Master, PhD, BS, MS');
    console.log('• Institution Keywords: University, College, School');
    console.log('• Context: Usually in dedicated education section');
    console.log('• Dates: Graduation years (4-digit years)');
    
    console.log('\n✅ Found Education Information:');
    
    // Find degrees
    degreePatterns.forEach((pattern, index) => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => {
          console.log(`  Degree Pattern ${index + 1}: ${match}`);
        });
      }
    });
    
    // Find institutions
    institutionPatterns.forEach((pattern, index) => {
      const matches = text.match(pattern);
      if (matches) {
        matches.forEach(match => {
          console.log(`  Institution Pattern ${index + 1}: ${match}`);
        });
      }
    });
    
    // Find graduation years
    const yearPattern = /\b(19|20)\d{2}\b/g;
    const years = text.match(yearPattern);
    if (years) {
      console.log('\n  Graduation Years:');
      years.forEach(year => {
        console.log(`    ${year}`);
      });
    }
    
    console.log('\n🧪 Testing Different Education Formats:');
    const testEducation = [
      'Bachelor of Science in Computer Science',
      'MS in Data Science',
      'Ph.D. in Engineering',
      'B.S. Computer Engineering',
      'Computer Science Degree',           // Missing degree keyword
      'University of Technology',         // Missing degree
      'High School Diploma'               // Not higher education
    ];
    
    testEducation.forEach(edu => {
      const hasDegree = degreePatterns.some(pattern => pattern.test(edu));
      const hasInstitution = institutionPatterns.some(pattern => pattern.test(edu));
      const isValid = hasDegree || hasInstitution;
      console.log(`  ${edu}: ${isValid ? '✅' : '❌'}`);
    });
    
    console.log('\n');
  }

  // 6. Skills Detection Demo
  private static demonstrateSkillsDetection(text: string) {
    console.log('🔧 SKILLS DETECTION DEMO');
    console.log('=' .repeat(50));
    
    const technicalSkills = [
      'JavaScript', 'Python', 'Java', 'TypeScript', 'React', 'Node.js', 'AWS', 'Docker'
    ];
    
    const skillContextPatterns = [
      /(\d+)\+?\s*years?/i,  // "5+ years"
      /(beginner|intermediate|advanced|expert)/i,
      /(familiar|proficient|experienced)/i
    ];
    
    console.log('🔍 Technical Skills to Look For:');
    technicalSkills.forEach(skill => {
      console.log(`  • ${skill}`);
    });
    
    console.log('\n🔍 Skill Context Patterns:');
    skillContextPatterns.forEach((pattern, index) => {
      console.log(`  ${index + 1}. ${pattern.source}`);
    });
    
    console.log('\n📋 What Makes Skills Skills:');
    console.log('• Technical Terms: Programming languages, tools, frameworks');
    console.log('• Proficiency Indicators: Experience levels, years of use');
    console.log('• Context: Usually in skills section or mentioned with experience');
    console.log('• Industry Relevance: Technology, business, or domain-specific terms');
    
    console.log('\n✅ Found Skills:');
    technicalSkills.forEach(skill => {
      if (text.toLowerCase().includes(skill.toLowerCase())) {
        console.log(`  • ${skill}`);
        
        // Find context around the skill
        const skillIndex = text.toLowerCase().indexOf(skill.toLowerCase());
        const context = text.substring(
          Math.max(0, skillIndex - 30),
          Math.min(text.length, skillIndex + skill.length + 30)
        );
        
        console.log(`    Context: "${context.trim()}"`);
        
        // Check for proficiency indicators
        skillContextPatterns.forEach(pattern => {
          const proficiencyMatch = context.match(pattern);
          if (proficiencyMatch) {
            console.log(`    Proficiency: ${proficiencyMatch[0]}`);
          }
        });
      }
    });
    
    console.log('\n🧪 Testing Different Skill Formats:');
    const testSkills = [
      'JavaScript (5 years, expert)',
      'Python - Advanced',
      'React - Intermediate level',
      'Java - 3 years experience',
      'HTML/CSS',                      // Basic skills
      'Leadership',                     // Soft skill
      'Project Management'              // Business skill
    ];
    
    testSkills.forEach(skill => {
      const hasTechnicalSkill = technicalSkills.some(tech => 
        skill.toLowerCase().includes(tech.toLowerCase())
      );
      const hasProficiency = skillContextPatterns.some(pattern => 
        pattern.test(skill)
      );
      const isValid = hasTechnicalSkill || hasProficiency;
      console.log(`  ${skill}: ${isValid ? '✅' : '❌'}`);
    });
    
    console.log('\n');
  }

  // 7. Context Analysis Demo
  private static demonstrateContextAnalysis(text: string) {
    console.log('🎯 CONTEXT ANALYSIS DEMO');
    console.log('=' .repeat(50));
    
    console.log('📋 Why Context Matters:');
    console.log('The parser doesn\'t just rely on patterns - it uses context to avoid false positives');
    
    // Example: Distinguishing phone numbers from other numbers
    const phonePattern = /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g;
    const phoneMatch = text.match(phonePattern);
    
    if (phoneMatch) {
      console.log('\n🔍 Phone Number Context Analysis:');
      console.log(`Found: ${phoneMatch[0]}`);
      
      // Get surrounding context
      const phoneIndex = text.indexOf(phoneMatch[0]);
      const surroundingText = text.substring(
        Math.max(0, phoneIndex - 50),
        Math.min(text.length, phoneIndex + phoneMatch[0].length + 50)
      );
      
      console.log(`Context: "${surroundingText.trim()}"`);
      
      // Check for contact-related keywords
      const contactKeywords = /contact|phone|call|reach|email|📱/i;
      const isContactInfo = contactKeywords.test(surroundingText);
      
      console.log(`Contact Keywords Found: ${isContactInfo ? '✅' : '❌'}`);
      console.log(`Likely Phone Number: ${isContactInfo ? '✅' : '❌'}`);
    }
    
    // Example: Section detection
    console.log('\n🔍 Section Detection:');
    const sections = {
      contact: /contact|personal|information|📧|📱|🌐|💼|🐙|📍/i,
      experience: /experience|work|employment|career|job/i,
      education: /education|academic|degree|university|college|school/i,
      skills: /skills|competencies|technologies|programming|languages/i
    };
    
    Object.entries(sections).forEach(([sectionName, pattern]) => {
      const hasSection = pattern.test(text);
      console.log(`  ${sectionName.charAt(0).toUpperCase() + sectionName.slice(1)}: ${hasSection ? '✅' : '❌'}`);
    });
    
    // Example: Position-based analysis
    console.log('\n🔍 Position-Based Analysis:');
    const lines = text.split('\n');
    const firstLine = lines[0].trim();
    const secondLine = lines[1].trim();
    
    console.log(`First Line: "${firstLine}"`);
    console.log(`Second Line: "${secondLine}"`);
    
    // First line is likely the name
    const isName = !firstLine.includes('@') && !firstLine.includes('http') && firstLine.length > 0;
    console.log(`First Line is Name: ${isName ? '✅' : '❌'}`);
    
    // Second line is likely title/tagline
    const isTitle = secondLine.includes('|') || secondLine.includes('Engineer') || secondLine.includes('Developer');
    console.log(`Second Line is Title: ${isTitle ? '✅' : '❌'}`);
    
    console.log('\n');
  }

  // Helper method to identify phone format
  private static identifyPhoneFormat(phone: string): string {
    if (phone.startsWith('+')) return 'International';
    if (phone.startsWith('(')) return 'US with Parentheses';
    if (phone.includes('-')) return 'US with Hyphens';
    if (phone.includes('.')) return 'US with Dots';
    if (phone.includes(' ')) return 'US with Spaces';
    return 'US Standard';
  }
}

// Export for use in other files
export default ParsingDemo;
