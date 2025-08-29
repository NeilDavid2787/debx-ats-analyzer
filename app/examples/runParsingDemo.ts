// Simple test runner for the parsing demo
import ParsingDemo from './parsingDemo';

// Run the parsing demonstration
console.log('🚀 Starting Resume Parsing Demonstration...\n');

try {
  ParsingDemo.demonstrateParsing();
  console.log('✅ Parsing demonstration completed successfully!');
} catch (error) {
  console.error('❌ Error during parsing demonstration:', error);
}

// You can also test individual parsing functions
console.log('\n🔬 Individual Pattern Testing:');

// Test email pattern
const emailPattern = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b/g;
console.log('\n📧 Email Pattern Test:');
console.log('Pattern:', emailPattern.source);
console.log('Test: john.doe@company.com ->', emailPattern.test('john.doe@company.com') ? '✅' : '❌');
console.log('Test: invalid-email ->', emailPattern.test('invalid-email') ? '✅' : '❌');

// Test phone pattern
const phonePattern = /\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b/g;
console.log('\n📱 Phone Pattern Test:');
console.log('Pattern:', phonePattern.source);
console.log('Test: 555-123-4567 ->', phonePattern.test('555-123-4567') ? '✅' : '❌');
console.log('Test: 12345 ->', phonePattern.test('12345') ? '✅' : '❌');

// Test LinkedIn pattern
const linkedinPattern = /linkedin\.com\/in\/[a-zA-Z0-9-]+/i;
console.log('\n🔗 LinkedIn Pattern Test:');
console.log('Pattern:', linkedinPattern.source);
console.log('Test: linkedin.com/in/john-doe ->', linkedinPattern.test('linkedin.com/in/john-doe') ? '✅' : '❌');
console.log('Test: facebook.com/in/john-doe ->', linkedinPattern.test('facebook.com/in/john-doe') ? '✅' : '❌');

console.log('\n🎯 Parsing demonstration ready!');
console.log('Run this file to see the full demonstration in action.');
