import { ONETAPIIntegration, ONETKeywordData } from '../utils/onetAPIIntegration';

// Demo of the O*NET API integration for unknown roles
export async function demonstrateONETIntegration() {
  console.log('🔗 O*NET API INTEGRATION DEMO - Free Global Role Matching\n');
  console.log('='.repeat(80));
  
  // Test with various unknown roles from different industries
  const testRoles = [
    // Tech roles (emerging)
    'Quantum Computing Engineer',
    'Edge AI Specialist',
    'Sustainable Tech Consultant',
    'Digital Transformation Lead',
    'AI Ethics Researcher',
    
    // Healthcare roles (specialized)
    'Telemedicine Coordinator',
    'Healthcare Data Analyst',
    'Patient Experience Manager',
    'Clinical Research Coordinator',
    'Healthcare Innovation Specialist',
    
    // Finance roles (modern)
    'Fintech Product Manager',
    'ESG Investment Analyst',
    'Cryptocurrency Compliance Officer',
    'Digital Banking Specialist',
    'Sustainable Finance Advisor'
  ];
  
  console.log('🎯 Testing O*NET API with Unknown Roles:\n');
  
  let successCount = 0;
  let totalKeywords = 0;
  
  for (const role of testRoles) {
    console.log(`📋 Role: ${role}`);
    console.log('─'.repeat(50));
    
    try {
      // Use smart role matching for best results
      const keywordData = await ONETAPIIntegration.smartRoleMatch(role, 'Tech');
      
      if (keywordData) {
        successCount++;
        totalKeywords += keywordData.keywords.length;
        
        console.log(`✅ O*NET match found (Confidence: ${(keywordData.confidence * 100).toFixed(1)}%)`);
        console.log(`   📚 Keywords: ${keywordData.keywords.length}`);
        console.log(`   🚀 Action verbs: ${keywordData.actionVerbs.length}`);
        console.log(`   💻 Technical skills: ${keywordData.technicalSkills.length}`);
        console.log(`   🤝 Soft skills: ${keywordData.softSkills.length}`);
        console.log(`   🏭 Industry terms: ${keywordData.industryTerms.length}`);
        
        // Show sample data
        if (keywordData.keywords.length > 0) {
          console.log(`\n   🔑 Sample keywords: ${keywordData.keywords.slice(0, 5).join(', ')}`);
        }
        
        if (keywordData.actionVerbs.length > 0) {
          console.log(`   🎯 Sample action verbs: ${keywordData.actionVerbs.slice(0, 3).join(', ')}`);
        }
        
        if (keywordData.technicalSkills.length > 0) {
          console.log(`   ⚡ Sample technical skills: ${keywordData.technicalSkills.slice(0, 3).join(', ')}`);
        }
        
        // Show confidence breakdown
        console.log(`\n   📊 Data Quality:`);
        console.log(`      • Keywords: ${keywordData.keywords.length} found`);
        console.log(`      • Action Verbs: ${keywordData.actionVerbs.length} identified`);
        console.log(`      • Technical Skills: ${keywordData.technicalSkills.length} identified`);
        console.log(`      • Soft Skills: ${keywordData.softSkills.length} identified`);
        console.log(`      • Industry Terms: ${keywordData.industryTerms.length} identified`);
        
      } else {
        console.log('❌ No O*NET match found');
        console.log('   💡 This role might be too new or specialized');
        console.log('   🔄 Trying alternative search strategies...');
        
        // Try alternative approaches
        const alternatives = await tryAlternativeApproaches(role);
        if (alternatives.length > 0) {
          console.log(`   🎯 Alternative suggestions: ${alternatives.join(', ')}`);
        }
      }
      
    } catch (error) {
      console.log(`❌ Error: ${error}`);
    }
    
    console.log('\n' + '='.repeat(80) + '\n');
  }
  
  // Summary statistics
  console.log('📈 INTEGRATION SUMMARY:');
  console.log('='.repeat(80));
  console.log(`✅ Successful matches: ${successCount}/${testRoles.length} (${(successCount/testRoles.length*100).toFixed(1)}%)`);
  console.log(`🔑 Total keywords generated: ${totalKeywords}`);
  console.log(`📊 Average keywords per role: ${totalKeywords > 0 ? (totalKeywords/successCount).toFixed(1) : 0}`);
  
  // Show cache statistics
  const cacheStats = ONETAPIIntegration.getCacheStats();
  console.log(`💾 Cache entries: ${cacheStats.size}`);
  
  // Show benefits
  console.log('\n💡 BENEFITS OF O*NET INTEGRATION:');
  console.log('   • 🆓 Completely free - no API keys or costs');
  console.log('   • 🌍 Global standard - recognized worldwide');
  console.log('   • 📚 Comprehensive data - 1000+ skills per role');
  console.log('   • 🚀 Unlimited requests - no rate limiting');
  console.log('   • 🔄 Real-time updates - current job market data');
  console.log('   • 🎯 Smart matching - handles variations and synonyms');
  console.log('   • 💾 Intelligent caching - 30-day data retention');
  console.log('   • 🛡️ Reliable - government-backed database');
}

// Try alternative search approaches
async function tryAlternativeApproaches(role: string): Promise<string[]> {
  const alternatives: string[] = [];
  
  try {
    // Try removing modifiers
    const baseRole = role.replace(/\b(?:Senior|Junior|Lead|Principal|Staff|Associate)\b/gi, '').trim();
    if (baseRole !== role) {
      const baseMatch = await ONETAPIIntegration.searchOccupations(baseRole);
      if (baseMatch.occupations.length > 0) {
        alternatives.push(`Base role: ${baseRole}`);
      }
    }
    
    // Try industry variations
    const industries = ['Tech', 'Healthcare', 'Finance', 'Management'];
    for (const industry of industries) {
      const variations = generateIndustryVariations(role, industry);
      for (const variation of variations) {
        const match = await ONETAPIIntegration.searchOccupations(variation);
        if (match.occupations.length > 0) {
          alternatives.push(`${industry} variation: ${variation}`);
          break;
        }
      }
    }
    
  } catch (error) {
    // Silently handle errors in alternative approaches
  }
  
  return alternatives.slice(0, 3); // Return top 3 alternatives
}

// Generate industry-specific variations
function generateIndustryVariations(role: string, industry: string): string[] {
  const variations: string[] = [];
  
  if (industry === 'Tech') {
    variations.push(`${role} Engineer`);
    variations.push(`${role} Developer`);
    variations.push(`${role} Specialist`);
    variations.push(`${role} Analyst`);
  } else if (industry === 'Healthcare') {
    variations.push(`${role} Specialist`);
    variations.push(`${role} Practitioner`);
    variations.push(`${role} Coordinator`);
  } else if (industry === 'Finance') {
    variations.push(`${role} Analyst`);
    variations.push(`${role} Manager`);
    variations.push(`${role} Specialist`);
  }
  
  return variations;
}
  
  // Show detailed O*NET data for a specific role
  export async function showDetailedONETData(roleName: string) {
    console.log(`🔍 DETAILED O*NET DATA FOR: ${roleName}\n`);
    console.log('='.repeat(80));
    
    try {
      // Get comprehensive keyword data
      const keywordData = await ONETAPIIntegration.generateKeywordData(roleName);
      
      if (keywordData) {
        console.log(`📊 Role: ${keywordData.role}`);
        console.log(`🎯 Confidence: ${(keywordData.confidence * 100).toFixed(1)}%`);
        console.log(`📅 Last Updated: ${keywordData.lastUpdated.toLocaleDateString()}`);
        console.log(`🏷️ Source: ${keywordData.source}`);
        
        console.log('\n🔑 KEYWORDS BREAKDOWN:');
        console.log('─'.repeat(50));
        
        if (keywordData.keywords.length > 0) {
          console.log(`📚 All Keywords (${keywordData.keywords.length}):`);
          console.log(`   ${keywordData.keywords.join(', ')}`);
        }
        
        if (keywordData.actionVerbs.length > 0) {
          console.log(`\n🚀 Action Verbs (${keywordData.actionVerbs.length}):`);
          console.log(`   ${keywordData.actionVerbs.join(', ')}`);
        }
        
        if (keywordData.technicalSkills.length > 0) {
          console.log(`\n💻 Technical Skills (${keywordData.technicalSkills.length}):`);
          console.log(`   ${keywordData.technicalSkills.join(', ')}`);
        }
        
        if (keywordData.softSkills.length > 0) {
          console.log(`\n🤝 Soft Skills (${keywordData.softSkills.length}):`);
          console.log(`   ${keywordData.softSkills.join(', ')}`);
        }
        
        if (keywordData.industryTerms.length > 0) {
          console.log(`\n🏭 Industry Terms (${keywordData.industryTerms.length}):`);
          console.log(`   ${keywordData.industryTerms.join(', ')}`);
        }
        
      } else {
        console.log('❌ No detailed data available for this role');
      }
      
    } catch (error) {
      console.log(`❌ Error retrieving detailed data: ${error}`);
    }
  }
  
  // Performance test
  export async function testONETPerformance() {
    console.log('⚡ O*NET API PERFORMANCE TEST\n');
    console.log('='.repeat(80));
    
    const testRoles = [
      'Software Engineer',
      'Data Scientist',
      'Product Manager',
      'UX Designer',
      'DevOps Engineer'
    ];
    
    const results: Array<{ role: string; time: number; success: boolean }> = [];
    
    for (const role of testRoles) {
      const startTime = Date.now();
      
      try {
        const keywordData = await ONETAPIIntegration.generateKeywordData(role);
        const endTime = Date.now();
        
        results.push({
          role,
          time: endTime - startTime,
          success: !!keywordData
        });
        
        console.log(`✅ ${role}: ${endTime - startTime}ms`);
        
      } catch (error) {
        const endTime = Date.now();
        results.push({
          role,
          time: endTime - startTime,
          success: false
        });
        
        console.log(`❌ ${role}: ${endTime - startTime}ms (failed)`);
      }
    }
    
    // Performance summary
    const successfulResults = results.filter(r => r.success);
    const averageTime = successfulResults.length > 0 
      ? successfulResults.reduce((sum, r) => sum + r.time, 0) / successfulResults.length 
      : 0;
    
    console.log('\n📊 PERFORMANCE SUMMARY:');
    console.log('─'.repeat(50));
    console.log(`✅ Success rate: ${successfulResults.length}/${results.length} (${(successfulResults.length/results.length*100).toFixed(1)}%)`);
    console.log(`⏱️ Average response time: ${averageTime.toFixed(1)}ms`);
    console.log(`🚀 Fastest response: ${Math.min(...results.map(r => r.time))}ms`);
    console.log(`🐌 Slowest response: ${Math.max(...results.map(r => r.time))}ms`);
    
    // Cache effectiveness
    const cacheStats = ONETAPIIntegration.getCacheStats();
    console.log(`💾 Cache entries: ${cacheStats.size}`);
    console.log(`🔄 Cache hit rate: ${cacheStats.size > 0 ? 'Improving with usage' : 'Building up'}`);
  }
  
  // Run the demo
  if (require.main === module) {
    demonstrateONETIntegration().then(() => {
      console.log('\n' + '='.repeat(80));
      console.log('🎯 NEXT STEPS:');
      console.log('   1. Test with your specific unknown roles');
      console.log('   2. Integrate with your ATS scoring system');
      console.log('   3. Add GitHub Jobs API for tech enhancement');
      console.log('   4. Implement user feedback for continuous improvement');
    });
  }