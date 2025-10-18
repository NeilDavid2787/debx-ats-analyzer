// Test the professional scoring system directly
console.log('🧪 Testing Professional Scoring System Directly...\n');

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

// Test the professional scoring
import('./app/utils/professionalATSScoring.js').then(module => {
  const { analyzeResumeProfessional } = module;
  
  console.log('\n🔄 Testing professional scoring...');
  return analyzeResumeProfessional(testResume, 'Software Developer', 'Tech', 'Mid');
}).then(result => {
  console.log('\n✅ Professional Scoring Result:');
  console.log('Overall Score:', result.overall);
  console.log('Keywords:', result.breakdown.keywords);
  console.log('Impact:', result.breakdown.impact);
  console.log('Skills:', result.breakdown.skills);
  console.log('Format:', result.breakdown.format);
  console.log('Relevance:', result.breakdown.relevance);
}).catch(error => {
  console.error('\n❌ Professional Scoring Error:', error);
  console.error('Error details:', error.message);
  console.error('Stack trace:', error.stack);
});
