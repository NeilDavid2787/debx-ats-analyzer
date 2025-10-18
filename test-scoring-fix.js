// Test the improved scoring system
console.log('🧪 Testing Improved Scoring System...\n');

// Simple test resume
const testResume = `
John Smith
Software Engineer
john.smith@email.com
(555) 123-4567

EXPERIENCE
Software Engineer | Tech Corp | 2020-2023
• Developed web applications using React and JavaScript
• Led a team of 5 developers
• Increased productivity by 30%
• Implemented CI/CD pipelines

SKILLS
JavaScript, React, Node.js, AWS, Git, Agile

EDUCATION
Bachelor of Science in Computer Science
University of Technology | 2018
`;

console.log('Test Resume:');
console.log(testResume);
console.log('\nExpected improvements:');
console.log('✅ Should get higher keyword scores (tech terms)');
console.log('✅ Should get better impact scores (30% increase)');
console.log('✅ Should get better skills scores (programming languages)');
console.log('✅ Should get format scores (proper structure)');
console.log('✅ Should get relevance scores (Software Engineer role)');
console.log('\nTotal expected score: 40-60+ (much better than 12)');
