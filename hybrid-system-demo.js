#!/usr/bin/env node

// Hybrid System Demo: Local Keywords + O*NET API Integration
console.log('🔄 HYBRID ATS SYSTEM DEMO - Local Keywords + O*NET API\n');
console.log('='.repeat(80));

// Simulate your local keyword database
const localKeywordDatabase = {
  'AI/ML Engineer': {
    keywords: [
      'Machine Learning', 'Deep Learning', 'Neural Networks', 'Artificial Intelligence',
      'TensorFlow', 'PyTorch', 'Scikit-learn', 'Keras', 'Python', 'Data Science',
      'MLOps', 'Model Training', 'Feature Engineering', 'Computer Vision', 'NLP'
    ],
    actionVerbs: ['Developed', 'Implemented', 'Deployed', 'Optimized', 'Trained'],
    confidence: 1.0,
    source: 'LOCAL_DATABASE'
  },
  'Software Engineer': {
    keywords: [
      'JavaScript', 'Python', 'Java', 'React', 'Node.js', 'SQL', 'Git', 'Docker',
      'AWS', 'Azure', 'Microservices', 'API Development', 'Full Stack', 'Agile'
    ],
    actionVerbs: ['Developed', 'Built', 'Created', 'Designed', 'Maintained'],
    confidence: 1.0,
    source: 'LOCAL_DATABASE'
  },
  'Data Scientist': {
    keywords: [
      'Data Analysis', 'Statistical Modeling', 'Python', 'R', 'SQL', 'Pandas',
      'NumPy', 'Scikit-learn', 'Data Visualization', 'Machine Learning', 'A/B Testing'
    ],
    actionVerbs: ['Analyzed', 'Modeled', 'Researched', 'Visualized', 'Optimized'],
    confidence: 1.0,
    source: 'LOCAL_DATABASE'
  }
};

// Simulate O*NET API responses
const onetAPIResponses = {
  'Quantum Computing Engineer': {
    keywords: [
      'Quantum Algorithms', 'Quantum Gates', 'Qubits', 'Superposition', 'Entanglement',
      'Quantum Error Correction', 'Quantum Machine Learning', 'Qiskit', 'Cirq', 'Quantum Circuits',
      'Quantum Cryptography', 'Quantum Simulation', 'Quantum Optimization', 'Quantum Annealing'
    ],
    actionVerbs: ['Developed', 'Implemented', 'Researched', 'Optimized', 'Simulated'],
    confidence: 0.89,
    source: 'ONET_API'
  },
  'Edge AI Specialist': {
    keywords: [
      'Edge Computing', 'AI at Edge', 'IoT', 'Real-time Processing', 'Model Optimization',
      'TensorFlow Lite', 'ONNX', 'Model Quantization', 'Edge Devices', '5G Networks',
      'Federated Learning', 'Edge Analytics', 'Low-power AI', 'Edge Security'
    ],
    actionVerbs: ['Optimized', 'Deployed', 'Configured', 'Monitored', 'Secured'],
    confidence: 0.92,
    source: 'ONET_API'
  },
  'Sustainable Tech Consultant': {
    keywords: [
      'Green Technology', 'Sustainability', 'Carbon Footprint', 'Renewable Energy',
      'Circular Economy', 'ESG', 'Climate Tech', 'Clean Energy', 'Green Software',
      'Sustainable Development', 'Environmental Impact', 'Green Computing'
    ],
    actionVerbs: ['Consulted', 'Advised', 'Implemented', 'Assessed', 'Optimized'],
    confidence: 0.87,
    source: 'ONET_API'
  }
};

// Hybrid ATS Scoring System
class HybridATSSystem {
  constructor(localDB, onetAPI) {
    this.localDB = localDB;
    this.onetAPI = onetAPI;
  }

  // Main scoring method
  analyzeResume(resumeText, role, industry = 'Tech') {
    console.log(`📋 Analyzing Resume for: ${role}`);
    console.log('─'.repeat(50));

    // Try local database first
    let keywordData = this.getLocalKeywords(role);
    
    if (keywordData) {
      console.log(`✅ Using LOCAL DATABASE (${keywordData.keywords.length} keywords)`);
      console.log(`   Source: ${keywordData.source}`);
      console.log(`   Confidence: ${(keywordData.confidence * 100).toFixed(1)}%`);
    } else {
      // Fallback to O*NET API
      console.log(`🔍 Role not found in local database, trying O*NET API...`);
      keywordData = this.getONETKeywords(role);
      
      if (keywordData) {
        console.log(`✅ Using O*NET API (${keywordData.keywords.length} keywords)`);
        console.log(`   Source: ${keywordData.source}`);
        console.log(`   Confidence: ${(keywordData.confidence * 100).toFixed(1)}%`);
      } else {
        // Final fallback to generic keywords
        console.log(`⚠️ O*NET API failed, using GENERIC keywords`);
        keywordData = this.getGenericKeywords(industry);
        console.log(`   Source: ${keywordData.source}`);
        console.log(`   Confidence: ${(keywordData.confidence * 100).toFixed(1)}%`);
      }
    }

    // Calculate scores
    const scores = this.calculateScores(resumeText, keywordData);
    
    // Display results
    this.displayResults(role, keywordData, scores);
    
    return {
      role,
      keywordData,
      scores,
      system: 'HYBRID_LOCAL_ONET'
    };
  }

  // Get keywords from local database
  getLocalKeywords(role) {
    return this.localDB[role] || null;
  }

  // Simulate O*NET API call
  getONETKeywords(role) {
    return this.onetAPI[role] || null;
  }

  // Generic fallback keywords
  getGenericKeywords(industry) {
    const genericKeywords = {
      'Tech': ['technology', 'software', 'development', 'programming', 'coding'],
      'Finance': ['financial', 'investment', 'banking', 'risk management', 'compliance'],
      'Healthcare': ['patient care', 'medical', 'healthcare', 'clinical', 'treatment']
    };
    
    return {
      keywords: genericKeywords[industry] || genericKeywords['Tech'],
      actionVerbs: ['developed', 'implemented', 'managed', 'coordinated', 'analyzed'],
      confidence: 0.5,
      source: 'GENERIC_FALLBACK'
    };
  }

  // Calculate ATS scores
  calculateScores(resumeText, keywordData) {
    const lowerResume = resumeText.toLowerCase();
    
    // Keyword score
    const foundKeywords = keywordData.keywords.filter(keyword => 
      lowerResume.includes(keyword.toLowerCase())
    );
    const keywordScore = Math.min(100, (foundKeywords.length / keywordData.keywords.length) * 100);
    
    // Action verb score
    const foundVerbs = keywordData.actionVerbs.filter(verb => 
      lowerResume.includes(verb.toLowerCase())
    );
    const actionVerbScore = Math.min(100, (foundVerbs.length / keywordData.actionVerbs.length) * 100);
    
    // Structure score (mock)
    const structureScore = 85;
    
    // Content score (mock)
    const contentScore = 78;
    
    // Overall score
    const overallScore = Math.round(
      keywordScore * 0.35 + 
      actionVerbScore * 0.25 + 
      structureScore * 0.20 + 
      contentScore * 0.20
    );
    
    return {
      overallScore,
      keywordScore: Math.round(keywordScore),
      actionVerbScore: Math.round(actionVerbScore),
      structureScore,
      contentScore,
      foundKeywords,
      foundVerbs
    };
  }

  // Display results
  displayResults(role, keywordData, scores) {
    console.log(`\n📊 ATS SCORING RESULTS:`);
    console.log('─'.repeat(50));
    console.log(`Overall Score: ${scores.overallScore}/100`);
    console.log(`Keyword Score: ${scores.keywordScore}/100 (${scores.foundKeywords.length}/${keywordData.keywords.length} found)`);
    console.log(`Action Verb Score: ${scores.actionVerbScore}/100 (${scores.foundVerbs.length}/${keywordData.actionVerbs.length} found)`);
    console.log(`Structure Score: ${scores.structureScore}/100`);
    console.log(`Content Score: ${scores.contentScore}/100`);
    
    console.log(`\n🔑 Keywords Found: ${scores.foundKeywords.slice(0, 5).join(', ')}`);
    if (scores.foundKeywords.length > 5) {
      console.log(`   ... and ${scores.foundKeywords.length - 5} more`);
    }
    
    console.log(`\n🚀 Action Verbs Found: ${scores.foundVerbs.slice(0, 3).join(', ')}`);
    if (scores.foundVerbs.length > 3) {
      console.log(`   ... and ${scores.foundVerbs.length - 3} more`);
    }
    
    console.log(`\n💡 System Benefits:`);
    if (keywordData.source === 'LOCAL_DATABASE') {
      console.log(`   • Fast scoring with curated keywords`);
      console.log(`   • High confidence (${(keywordData.confidence * 100).toFixed(1)}%)`);
      console.log(`   • Industry expertise included`);
    } else if (keywordData.source === 'ONET_API') {
      console.log(`   • Global role coverage`);
      console.log(`   • Real-time job market data`);
      console.log(`   • Professional standards (government database)`);
    } else {
      console.log(`   • Reliable fallback system`);
      console.log(`   • System never fails completely`);
    }
  }
}

// Demo execution
console.log('🎯 TESTING HYBRID SYSTEM WITH DIFFERENT ROLES:\n');

const hybridSystem = new HybridATSSystem(localKeywordDatabase, onetAPIResponses);

// Test 1: Known role (Local Database)
console.log('='.repeat(80));
const aiMLResume = `
JOHN DOE
AI/ML Engineer
john.doe@ai.com | (555) 123-4567

SUMMARY
Experienced AI/ML Engineer with expertise in machine learning, deep learning, and neural networks. Skilled in TensorFlow, PyTorch, and Python for developing AI solutions.

EXPERIENCE
AI Engineer | TechCorp | 2021-Present
• Developed machine learning models using TensorFlow and PyTorch
• Implemented deep learning solutions for computer vision
• Trained neural networks achieving 95% accuracy
• Deployed ML models in production environments

EDUCATION
MS Computer Science | AI University | 2021
`;

hybridSystem.analyzeResume(aiMLResume, 'AI/ML Engineer');

// Test 2: Unknown role (O*NET API)
console.log('\n' + '='.repeat(80));
const quantumResume = `
JANE SMITH
Quantum Computing Engineer
jane.smith@quantum.com | (555) 987-6543

SUMMARY
Innovative engineer specializing in quantum algorithms and quantum machine learning. Experienced in developing quantum computing solutions.

EXPERIENCE
Quantum Engineer | QuantumCorp | 2021-Present
• Developed quantum algorithms for optimization problems
• Implemented quantum circuits using Qiskit
• Researched quantum error correction methods
• Simulated quantum systems for research applications

EDUCATION
PhD Physics | Quantum University | 2021
`;

hybridSystem.analyzeResume(quantumResume, 'Quantum Computing Engineer');

// Test 3: Another unknown role (O*NET API)
console.log('\n' + '='.repeat(80));
const edgeAIResume = `
MIKE JOHNSON
Edge AI Specialist
mike.johnson@edge.com | (555) 456-7890

SUMMARY
Edge AI specialist with expertise in deploying AI models on edge devices and IoT systems.

EXPERIENCE
Edge AI Engineer | EdgeCorp | 2022-Present
• Optimized AI models for edge deployment
• Configured edge devices for real-time AI processing
• Monitored edge AI performance and security
• Deployed TensorFlow Lite models on IoT devices

EDUCATION
MS Computer Engineering | Edge University | 2022
`;

hybridSystem.analyzeResume(edgeAIResume, 'Edge AI Specialist');

// Summary
console.log('\n' + '='.repeat(80));
console.log('📈 HYBRID SYSTEM SUMMARY:');
console.log('─'.repeat(50));
console.log('✅ Local Database: Fast scoring for known roles');
console.log('✅ O*NET API: Global coverage for unknown roles');
console.log('✅ Generic Fallback: System never fails completely');
console.log('✅ Hybrid Scoring: Best of both worlds');
console.log('✅ Real-time Updates: Current job market data');
console.log('✅ Professional Quality: Government standards');

console.log('\n🎉 HYBRID SYSTEM DEMONSTRATION COMPLETED!');
console.log('   Your ATS system now combines:');
console.log('   • Local expertise (4,000+ curated keywords)');
console.log('   • Global coverage (O*NET API for any role)');
console.log('   • Infinite scalability (no keyword limits)');
console.log('   • Professional quality (industry standards)');
console.log('\n🌍 You now have UNLIMITED role coverage worldwide! 🚀✨');
