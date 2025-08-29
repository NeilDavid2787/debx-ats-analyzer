import { ExternalRoleMatcher, FallbackKeywordData } from '../utils/externalRoleMatcher';

// Demo of the fallback system for unknown roles
export async function demonstrateFallbackSystem() {
  console.log('🔄 FALLBACK SYSTEM DEMO - Unknown Role Handling\n');
  console.log('='.repeat(80));
  
  // Example custom roles that might not be in our database
  const customRoles = [
    'Quantum Computing Engineer',
    'Edge AI Specialist', 
    'Sustainable Tech Consultant',
    'Digital Transformation Lead',
    'AI Ethics Researcher'
  ];
  
  console.log('🎯 Testing Fallback System with Custom Roles:\n');
  
  for (const role of customRoles) {
    console.log(`📋 Role: ${role}`);
    console.log('─'.repeat(50));
    
    try {
      // Try to get fallback keywords from external sources
      const fallbackData = await ExternalRoleMatcher.getFallbackKeywords(role, 'Tech');
      
      if (fallbackData) {
        console.log(`✅ Fallback data generated (Confidence: ${(fallbackData.confidence * 100).toFixed(1)}%)`);
        console.log(`   Keywords found: ${fallbackData.keywords.length}`);
        console.log(`   Action verbs: ${fallbackData.actionVerbs.length}`);
        console.log(`   Technical skills: ${fallbackData.technicalSkills.length}`);
        console.log(`   Soft skills: ${fallbackData.softSkills.length}`);
        console.log(`   Industry terms: ${fallbackData.industryTerms.length}`);
        
        // Show sample keywords
        if (fallbackData.keywords.length > 0) {
          console.log(`\n   Sample keywords: ${fallbackData.keywords.slice(0, 5).join(', ')}`);
        }
        
        if (fallbackData.actionVerbs.length > 0) {
          console.log(`   Sample action verbs: ${fallbackData.actionVerbs.slice(0, 3).join(', ')}`);
        }
        
        if (fallbackData.technicalSkills.length > 0) {
          console.log(`   Sample technical skills: ${fallbackData.technicalSkills.slice(0, 3).join(', ')}`);
        }
      } else {
        console.log('❌ No fallback data available');
      }
      
    } catch (error) {
      console.log(`❌ Error generating fallback data: ${error}`);
    }
    
    console.log('\n' + '='.repeat(80) + '\n');
  }
  
  // Show how the system would integrate with ATS scoring
  console.log('🔗 INTEGRATION WITH ATS SCORING SYSTEM:');
  console.log('='.repeat(80));
  
  const exampleRole = 'Quantum Computing Engineer';
  const fallbackData = await ExternalRoleMatcher.getFallbackKeywords(exampleRole, 'Tech');
  
  if (fallbackData) {
    console.log(`\n📊 ATS Scoring for "${exampleRole}":`);
    console.log('─'.repeat(50));
    
    // Simulate ATS scoring with fallback data
    const atsScore = calculateATSScoreWithFallback(fallbackData);
    
    console.log(`Overall ATS Score: ${atsScore.overall}/100`);
    console.log(`Keyword Score: ${atsScore.keywords}/100`);
    console.log(`Action Verb Score: ${atsScore.actionVerbs}/100`);
    console.log(`Technical Skills Score: ${atsScore.technicalSkills}/100`);
    console.log(`Confidence Level: ${(fallbackData.confidence * 100).toFixed(1)}%`);
    
    console.log('\n💡 Benefits of Fallback System:');
    console.log('   • Handles emerging job roles automatically');
    console.log('   • Provides real-time keyword updates');
    console.log('   • Maintains ATS scoring accuracy for unknown roles');
    console.log('   • Reduces manual keyword maintenance');
    console.log('   • Improves user experience for custom roles');
  }
}

// Simulate ATS scoring with fallback data
function calculateATSScoreWithFallback(fallbackData: FallbackKeywordData) {
  // Base scoring logic
  const keywordScore = Math.min(100, fallbackData.keywords.length * 2);
  const actionVerbScore = Math.min(100, fallbackData.actionVerbs.length * 10);
  const technicalSkillsScore = Math.min(100, fallbackData.technicalSkills.length * 3);
  
  // Apply confidence multiplier
  const confidenceMultiplier = fallbackData.confidence;
  
  const overall = Math.round(
    (keywordScore * 0.4 + actionVerbScore * 0.3 + technicalSkillsScore * 0.3) * confidenceMultiplier
  );
  
  return {
    overall,
    keywords: Math.round(keywordScore * confidenceMultiplier),
    actionVerbs: Math.round(actionVerbScore * confidenceMultiplier),
    technicalSkills: Math.round(technicalSkillsScore * confidenceMultiplier)
  };
}

// Show API usage and limits
export function showAPIUsageInfo() {
  console.log('\n📡 EXTERNAL API USAGE & LIMITS:');
  console.log('='.repeat(80));
  
  const apiInfo = [
    {
      name: 'O*NET API',
      status: '🟢 Completely Free',
      limit: 'Unlimited requests',
      coverage: 'US-focused, comprehensive',
      bestFor: 'Detailed job descriptions, skills, requirements'
    },
    {
      name: 'GitHub Jobs API',
      status: '🟢 Completely Free',
      limit: '1000 requests/hour',
      coverage: 'Global tech industry',
      bestFor: 'Tech job postings, current requirements'
    },
    {
      name: 'LinkedIn Skills API',
      status: '🟡 Free Tier Available',
      limit: '100 requests/month',
      coverage: 'Global professional network',
      bestFor: 'Professional skills, endorsements'
    },
    {
      name: 'Indeed API',
      status: '🟡 Free Tier Available',
      limit: '100 requests/month',
      coverage: 'US, UK, Canada, Australia',
      bestFor: 'Current job market, skill requirements'
    },
    {
      name: 'Google Jobs API',
      status: '🟡 Free Tier Available',
      limit: '1000 requests/day',
      coverage: 'Global',
      bestFor: 'Broad job market coverage'
    }
  ];
  
  apiInfo.forEach(api => {
    console.log(`\n${api.name}:`);
    console.log(`   Status: ${api.status}`);
    console.log(`   Limit: ${api.limit}`);
    console.log(`   Coverage: ${api.coverage}`);
    console.log(`   Best for: ${api.bestFor}`);
  });
  
  console.log('\n💡 RECOMMENDED STRATEGY:');
  console.log('   • Start with O*NET (free, unlimited)');
  console.log('   • Add GitHub Jobs (free, high limit)');
  console.log('   • Use LinkedIn/Indeed for premium features');
  console.log('   • Implement smart caching to minimize API calls');
  console.log('   • Fall back to local keyword database if APIs fail');
}

// Run the demo
if (require.main === module) {
  demonstrateFallbackSystem().then(() => {
    showAPIUsageInfo();
  });
}
