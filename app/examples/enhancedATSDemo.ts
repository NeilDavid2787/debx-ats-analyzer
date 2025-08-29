import { EnhancedATSScoring } from '../utils/enhancedATSScoring';

// Demo of the enhanced ATS scoring system
export async function demonstrateEnhancedATSScoring() {
  console.log('🚀 ENHANCED ATS SCORING DEMO - With O*NET API Integration\n');
  console.log('='.repeat(80));
  
  // Sample resumes for different roles
  const sampleResumes = {
    'AI/ML Engineer': `John Doe
AI/ML Engineer
john.doe@email.com | (555) 123-4567 | linkedin.com/in/johndoe

SUMMARY
Experienced AI/ML Engineer with 5+ years developing machine learning models and AI solutions. Specialized in computer vision, natural language processing, and deep learning applications.

EXPERIENCE
Senior AI Engineer | TechCorp | 2022-Present
• Developed and deployed computer vision models achieving 95% accuracy
• Led team of 3 engineers in building recommendation systems
• Implemented MLOps pipeline reducing deployment time by 60%
• Used Python, TensorFlow, PyTorch, AWS, Docker, Kubernetes

Machine Learning Engineer | DataTech | 2020-2022
• Built NLP models for sentiment analysis with 90% precision
• Optimized model performance reducing inference time by 40%
• Collaborated with data scientists on feature engineering
• Technologies: Python, scikit-learn, Spark, SQL, Git

EDUCATION
MS Computer Science | Stanford University | 2020
BS Mathematics | UC Berkeley | 2018

SKILLS
Programming: Python, R, Java, C++
ML/AI: TensorFlow, PyTorch, scikit-learn, Keras
Cloud: AWS, GCP, Azure, Docker, Kubernetes
Data: SQL, MongoDB, Spark, Pandas, NumPy
Tools: Git, Jupyter, VS Code, Tableau`,

    'Data Scientist': `Jane Smith
Data Scientist
jane.smith@email.com | (555) 987-6543 | linkedin.com/in/janesmith

SUMMARY
Data Scientist with expertise in statistical analysis, predictive modeling, and data visualization. Passionate about turning complex data into actionable insights.

EXPERIENCE
Senior Data Scientist | Analytics Inc | 2021-Present
• Developed predictive models improving customer retention by 25%
• Created automated reporting dashboards using Tableau and Power BI
• Led A/B testing initiatives resulting in 15% revenue increase
• Mentored junior data scientists and analysts

Data Analyst | DataCorp | 2019-2021
• Analyzed customer behavior patterns and market trends
• Built SQL queries and data pipelines for business intelligence
• Created visualizations and reports for executive stakeholders
• Collaborated with marketing team on campaign optimization

EDUCATION
MS Statistics | MIT | 2019
BS Mathematics | Harvard University | 2017

SKILLS
Programming: Python, R, SQL, JavaScript
Analytics: Statistical Analysis, Machine Learning, A/B Testing
Visualization: Tableau, Power BI, D3.js, Matplotlib
Tools: Jupyter, Git, Excel, Google Analytics
Databases: PostgreSQL, MySQL, MongoDB`,

    'Product Manager': `Mike Johnson
Product Manager
mike.johnson@email.com | (555) 456-7890 | linkedin.com/in/mikejohnson

SUMMARY
Strategic Product Manager with 6+ years leading product development from concept to launch. Expert in agile methodologies, user research, and cross-functional team leadership.

EXPERIENCE
Senior Product Manager | ProductCorp | 2022-Present
• Led product strategy for SaaS platform serving 100K+ users
• Managed $2M product development budget and roadmap
• Increased user engagement by 35% through feature optimization
• Coordinated with engineering, design, and marketing teams

Product Manager | TechStartup | 2020-2022
• Launched mobile app achieving 50K downloads in first month
• Conducted user research and usability testing with 200+ participants
• Defined product requirements and user stories for development team
• Analyzed metrics and KPIs to drive product decisions

EDUCATION
MBA | Wharton School | 2020
BS Business Administration | UCLA | 2018

SKILLS
Product Management: Roadmapping, User Research, A/B Testing
Methodologies: Agile, Scrum, Lean Startup, Design Thinking
Tools: Jira, Confluence, Figma, Mixpanel, Google Analytics
Leadership: Team Management, Stakeholder Communication, Strategy
Analytics: Data Analysis, User Metrics, Market Research`
  };

  console.log('🎯 Testing Enhanced ATS Scoring with Sample Resumes:\n');
  
  // Test each resume
  for (const [role, resume] of Object.entries(sampleResumes)) {
    console.log(`📋 Role: ${role}`);
    console.log('─'.repeat(50));
    
    try {
      // Analyze resume using enhanced ATS scoring
      const analysis = await EnhancedATSScoring.analyzeResume(
        resume,
        'Tech',
        role,
        'mid'
      );
      
      displayAnalysisResults(role, analysis);
      
    } catch (error) {
      console.log(`❌ Error analyzing ${role}: ${error}`);
    }
    
    console.log('\n' + '='.repeat(80) + '\n');
  }
  
  // Test with unknown role to demonstrate O*NET fallback
  console.log('🔍 TESTING O*NET FALLBACK WITH UNKNOWN ROLE:\n');
  
  const unknownRoleResume = `Alex Chen
Quantum Computing Engineer
alex.chen@email.com | (555) 111-2222 | linkedin.com/in/alexchen

SUMMARY
Innovative engineer specializing in quantum algorithms and quantum machine learning. Experienced in developing quantum computing solutions for optimization problems.

EXPERIENCE
Quantum Engineer | QuantumCorp | 2021-Present
• Developed quantum algorithms for portfolio optimization
• Implemented quantum machine learning models
• Collaborated with research teams on quantum applications
• Used Qiskit, Cirq, and quantum simulators

EDUCATION
PhD Physics | Caltech | 2021
MS Physics | MIT | 2018

SKILLS
Quantum Computing: Qiskit, Cirq, Quantum Algorithms
Programming: Python, C++, Julia
Physics: Quantum Mechanics, Quantum Information
Tools: Jupyter, Git, Linux, Quantum Simulators`;

  try {
    console.log('📋 Role: Quantum Computing Engineer (Unknown Role)');
    console.log('─'.repeat(50));
    
    const unknownRoleAnalysis = await EnhancedATSScoring.analyzeResume(
      unknownRoleResume,
      'Tech',
      'Quantum Computing Engineer',
      'senior'
    );
    
    displayAnalysisResults('Quantum Computing Engineer', unknownRoleAnalysis);
    
    // Show O*NET integration benefits
    if (unknownRoleAnalysis.dataSource === 'ONET_API') {
      console.log('\n🌐 O*NET API INTEGRATION BENEFITS:');
      console.log('   • Automatically found relevant keywords for unknown role');
      console.log('   • Generated comprehensive scoring without manual setup');
      console.log('   • Provided industry-standard skill requirements');
      console.log('   • Enabled accurate ATS scoring for emerging roles');
    }
    
  } catch (error) {
    console.log(`❌ Error analyzing unknown role: ${error}`);
  }
}

// Display analysis results in a formatted way
function displayAnalysisResults(role: string, analysis: any) {
  console.log(`📊 ATS Analysis Results for ${role}:`);
  console.log(`   Overall Score: ${analysis.overallScore}/100`);
  console.log(`   Keyword Score: ${analysis.keywordScore}/100`);
  console.log(`   Action Verb Score: ${analysis.actionVerbScore}/100`);
  console.log(`   Structure Score: ${analysis.structureScore}/100`);
  console.log(`   Content Score: ${analysis.contentScore}/100`);
  
  if (analysis.dataSource) {
    console.log(`   Data Source: ${analysis.dataSource}`);
  }
  
  console.log('\n🔑 Keywords Found:');
  if (analysis.keywordsFound && analysis.keywordsFound.length > 0) {
    console.log(`   ${analysis.keywordsFound.slice(0, 8).join(', ')}`);
    if (analysis.keywordsFound.length > 8) {
      console.log(`   ... and ${analysis.keywordsFound.length - 8} more`);
    }
  } else {
    console.log('   No keywords found');
  }
  
  console.log('\n🚀 Action Verbs Found:');
  if (analysis.actionVerbsFound && analysis.actionVerbsFound.length > 0) {
    console.log(`   ${analysis.actionVerbsFound.slice(0, 5).join(', ')}`);
    if (analysis.actionVerbsFound.length > 5) {
      console.log(`   ... and ${analysis.actionVerbsFound.length - 5} more`);
    }
  } else {
    console.log('   No action verbs found');
  }
  
  console.log('\n💡 Feedback:');
  if (analysis.feedback && analysis.feedback.length > 0) {
    analysis.feedback.forEach((item: string, index: number) => {
      console.log(`   ${index + 1}. ${item}`);
    });
  } else {
    console.log('   No specific feedback available');
  }
  
  if (analysis.recommendations && analysis.recommendations.length > 0) {
    console.log('\n🎯 Recommendations:');
    analysis.recommendations.forEach((item: string, index: number) => {
      console.log(`   ${index + 1}. ${item}`);
    });
  }
}

// Run the demo
if (require.main === module) {
  demonstrateEnhancedATSScoring().then(() => {
    console.log('\n🎯 DEMO COMPLETED SUCCESSFULLY!');
    console.log('   The enhanced ATS scoring system is now integrated with O*NET API');
    console.log('   for automatic handling of unknown roles worldwide.');
  });
}
