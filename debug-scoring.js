// Debug the scoring system
console.log('🔍 Debugging Professional Scoring System...\n');

// Test the keyword parser directly
import('./app/utils/techKeywordParser.js').then(module => {
  const TechKeywordParser = module.TechKeywordParser;
  const parser = TechKeywordParser.getInstance();
  
  console.log('🔄 Loading keywords...');
  return parser.loadKeywords();
}).then(() => {
  console.log('✅ Keywords loaded successfully');
  
  const parser = require('./app/utils/techKeywordParser.js').TechKeywordParser.getInstance();
  const roles = parser.getAvailableRoles();
  console.log('📊 Available roles:', roles.slice(0, 10));
  
  const techKeywords = parser.getKeywordsByRole('Software Developer');
  console.log('🔑 Software Developer keywords:', techKeywords.length);
  console.log('📝 Sample keywords:', techKeywords.slice(0, 5));
  
}).catch(error => {
  console.error('❌ Error:', error);
});
