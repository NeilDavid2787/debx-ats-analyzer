#!/usr/bin/env node

// Simple runner for the O*NET API demo
const { demonstrateONETIntegration } = require('./app/examples/onetAPIDemo.ts');

console.log('🚀 Starting O*NET API Integration Demo...\n');

demonstrateONETIntegration()
  .then(() => {
    console.log('\n✅ Demo completed successfully!');
    console.log('🌐 Your ATS system now has O*NET API integration for global role matching.');
  })
  .catch((error) => {
    console.error('❌ Demo failed:', error);
    process.exit(1);
  });
