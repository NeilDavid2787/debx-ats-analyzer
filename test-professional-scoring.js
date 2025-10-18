// Test the new Professional ATS Scoring System
const { analyzeResumeProfessional } = require('./app/utils/professionalATSScoring.ts');

async function testProfessionalScoring() {
  console.log('🧪 Testing Professional ATS Scoring System...\n');

  // Test resume for Software Engineer
  const testResume = `
John Smith
Software Engineer
john.smith@email.com
(555) 123-4567
LinkedIn: linkedin.com/in/johnsmith

EXPERIENCE
Senior Software Engineer | Tech Corp | 2020-2023
• Developed and maintained web applications using React, Node.js, and AWS
• Led a team of 5 developers and increased productivity by 30%
• Implemented CI/CD pipelines reducing deployment time by 50%
• Built scalable microservices architecture serving 100K+ users

Software Engineer | StartupXYZ | 2018-2020
• Created mobile applications using React Native and JavaScript
• Improved application performance by 25% through code optimization
• Collaborated with cross-functional teams using Agile methodologies

SKILLS
Programming Languages: JavaScript, Python, Java, TypeScript
Frameworks: React, Node.js, Express, Django
Cloud Platforms: AWS, Azure, Google Cloud
Tools: Git, Docker, Kubernetes, Jenkins
Databases: MySQL, MongoDB, PostgreSQL

EDUCATION
Bachelor of Science in Computer Science
University of Technology | 2018
  `;

  try {
    console.log('📊 Analyzing Software Engineer resume...');
    const result = await analyzeResumeProfessional(testResume, 'Software Engineer', 'Tech', 'Senior');
    
    console.log('\n🎯 RESULTS:');
    console.log(`Overall Score: ${result.overall}/100`);
    console.log('\n📈 BREAKDOWN:');
    console.log(`Keywords: ${result.breakdown.keywords.score}/${result.breakdown.keywords.maxScore} (${result.breakdown.keywords.percentage}%)`);
    console.log(`Impact: ${result.breakdown.impact.score}/${result.breakdown.impact.maxScore} (${result.breakdown.impact.percentage}%)`);
    console.log(`Skills: ${result.breakdown.skills.score}/${result.breakdown.skills.maxScore} (${result.breakdown.skills.percentage}%)`);
    console.log(`Format: ${result.breakdown.format.score}/${result.breakdown.format.maxScore} (${result.breakdown.format.percentage}%)`);
    console.log(`Relevance: ${result.breakdown.relevance.score}/${result.breakdown.relevance.maxScore} (${result.breakdown.relevance.percentage}%)`);
    
    console.log('\n💡 INSIGHTS:');
    result.insights.forEach(insight => {
      console.log(`• ${insight.title}: ${insight.description}`);
    });
    
    console.log('\n🚀 IMPROVEMENTS:');
    result.improvements.forEach(improvement => {
      console.log(`• ${improvement.action} (+${improvement.potentialGain} points, ${improvement.effort} effort)`);
    });
    
    console.log(`\n✅ Data Source: ${result.dataSource}`);
    
  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testProfessionalScoring();
