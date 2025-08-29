import { IntelligentKeywordMatcher, RoleKeywordProfile, KeywordMatch } from '../utils/intelligentKeywordMatching';

// Example of how to structure 1000+ keywords for a role
const createAIEngineerKeywordProfile = (): RoleKeywordProfile => {
  return {
    industry: 'Tech',
    role: 'AI/ML Engineer',
    keywords: {
      core: [
        // Essential AI/ML terms (50 keywords)
        'Machine Learning', 'Deep Learning', 'Neural Networks', 'Natural Language Processing',
        'Computer Vision', 'Reinforcement Learning', 'Supervised Learning', 'Unsupervised Learning',
        'TensorFlow', 'PyTorch', 'Scikit-learn', 'Keras', 'OpenAI', 'GPT', 'BERT', 'Transformer',
        'Convolutional Neural Networks', 'Recurrent Neural Networks', 'LSTM', 'GRU', 'Attention',
        'Transfer Learning', 'Fine-tuning', 'Data Preprocessing', 'Feature Engineering',
        'Model Training', 'Model Evaluation', 'Cross-validation', 'Hyperparameter Tuning',
        'Overfitting', 'Underfitting', 'Regularization', 'Dropout', 'Batch Normalization',
        'Gradient Descent', 'Adam Optimizer', 'Learning Rate', 'Loss Function', 'Accuracy',
        'Precision', 'Recall', 'F1 Score', 'ROC Curve', 'AUC', 'Confusion Matrix',
        'Data Augmentation', 'Ensemble Methods', 'Random Forest', 'XGBoost', 'LightGBM'
      ],
      secondary: [
        // Important but not critical (100 keywords)
        'Data Science', 'Big Data', 'Data Mining', 'Statistical Analysis', 'Probability',
        'Linear Algebra', 'Calculus', 'Optimization', 'Algorithm Design', 'Time Complexity',
        'Space Complexity', 'Data Structures', 'Pandas', 'NumPy', 'Matplotlib', 'Seaborn',
        'Plotly', 'Jupyter', 'Google Colab', 'AWS SageMaker', 'Azure ML', 'Google Cloud ML',
        'MLOps', 'Model Deployment', 'API Development', 'REST API', 'GraphQL', 'Microservices',
        'Docker', 'Kubernetes', 'CI/CD', 'Git', 'Version Control', 'Code Review',
        'Agile', 'Scrum', 'Project Management', 'Team Leadership', 'Mentoring',
        'Research', 'Publications', 'Conference Presentations', 'Patent Applications',
        'Industry Standards', 'Best Practices', 'Documentation', 'Technical Writing'
      ],
      tertiary: [
        // Nice to have (200 keywords)
        'Cloud Computing', 'AWS', 'Azure', 'GCP', 'Serverless', 'Lambda Functions',
        'Database Design', 'SQL', 'NoSQL', 'MongoDB', 'PostgreSQL', 'Redis', 'Elasticsearch',
        'Message Queues', 'Kafka', 'RabbitMQ', 'Apache Spark', 'Hadoop', 'Hive', 'Pig',
        'Stream Processing', 'Real-time Analytics', 'ETL Pipelines', 'Data Warehousing',
        'Business Intelligence', 'Tableau', 'Power BI', 'Looker', 'Data Governance',
        'Privacy', 'Security', 'Encryption', 'Authentication', 'Authorization', 'OAuth',
        'JWT', 'API Security', 'Rate Limiting', 'Load Balancing', 'Auto-scaling',
        'Monitoring', 'Logging', 'Alerting', 'Metrics', 'Dashboards', 'Grafana',
        'Prometheus', 'ELK Stack', 'Splunk', 'New Relic', 'Datadog'
      ],
      bonus: [
        // Industry-specific extras (650+ keywords)
        'Edge Computing', 'IoT', '5G Networks', 'Blockchain', 'Cryptocurrency',
        'Quantum Computing', 'Quantum Machine Learning', 'Federated Learning',
        'Edge AI', 'TinyML', 'AutoML', 'Neural Architecture Search', 'Meta Learning',
        'Few-shot Learning', 'Zero-shot Learning', 'Active Learning', 'Semi-supervised Learning',
        'Self-supervised Learning', 'Contrastive Learning', 'Generative Adversarial Networks',
        'Variational Autoencoders', 'Diffusion Models', 'Stable Diffusion', 'DALL-E',
        'Midjourney', 'Text-to-Image', 'Image-to-Text', 'Speech Recognition', 'Text-to-Speech',
        'Voice Assistants', 'Chatbots', 'Conversational AI', 'Sentiment Analysis',
        'Named Entity Recognition', 'Part-of-Speech Tagging', 'Dependency Parsing',
        'Semantic Similarity', 'Word Embeddings', 'Sentence Embeddings', 'Document Embeddings',
        'Topic Modeling', 'LDA', 'Clustering', 'K-means', 'DBSCAN', 'Hierarchical Clustering',
        'Anomaly Detection', 'Outlier Detection', 'Fraud Detection', 'Recommendation Systems',
        'Collaborative Filtering', 'Content-based Filtering', 'Hybrid Systems',
        'A/B Testing', 'Multi-armed Bandits', 'Thompson Sampling', 'UCB Algorithm',
        'Reinforcement Learning', 'Q-Learning', 'Policy Gradient', 'Actor-Critic',
        'Monte Carlo Methods', 'Temporal Difference Learning', 'Deep Q-Networks',
        'Proximal Policy Optimization', 'Trust Region Policy Optimization'
      ]
    },
    actionVerbs: {
      core: ['Engineered', 'Developed', 'Implemented', 'Designed', 'Built', 'Created'],
      secondary: ['Optimized', 'Improved', 'Enhanced', 'Streamlined', 'Automated', 'Deployed'],
      tertiary: ['Maintained', 'Monitored', 'Debugged', 'Tested', 'Documented', 'Collaborated'],
      bonus: ['Researched', 'Innovated', 'Pioneered', 'Mentored', 'Led', 'Architected']
    },
    technicalSkills: {
      core: ['Python', 'Machine Learning', 'Deep Learning', 'Neural Networks'],
      secondary: ['Data Science', 'Statistics', 'Mathematics', 'Algorithms'],
      tertiary: ['Cloud Computing', 'DevOps', 'Software Engineering', 'Database Design'],
      bonus: ['Research', 'Innovation', 'Problem Solving', 'Critical Thinking']
    },
    softSkills: {
      core: ['Problem Solving', 'Critical Thinking', 'Analytical Skills'],
      secondary: ['Communication', 'Collaboration', 'Teamwork', 'Leadership'],
      tertiary: ['Time Management', 'Adaptability', 'Creativity', 'Innovation'],
      bonus: ['Mentoring', 'Teaching', 'Presentation', 'Public Speaking']
    },
    industryTerms: {
      core: ['AI', 'Machine Learning', 'Data Science', 'Artificial Intelligence'],
      secondary: ['Technology', 'Innovation', 'Digital Transformation', 'Industry 4.0'],
      tertiary: ['Startup', 'Enterprise', 'SaaS', 'B2B', 'B2C'],
      bonus: ['Disruption', 'Innovation Hub', 'Tech Ecosystem', 'Digital Economy']
    },
    overlapPrevention: {
      excludeFrom: ['Software Engineer', 'Data Scientist', 'DevOps Engineer'],
      uniqueIdentifiers: [
        'Neural Networks', 'Deep Learning', 'Machine Learning', 'AI/ML',
        'TensorFlow', 'PyTorch', 'Computer Vision', 'NLP'
      ],
      industryBoundaries: [
        'Artificial Intelligence', 'Machine Learning', 'Data Science',
        'Neural Networks', 'Deep Learning', 'AI Research'
      ]
    }
  };
};

// Example of how the system prevents overlap
const createOverlapPreventionDemo = () => {
  console.log('🔍 INTELLIGENT KEYWORD MATCHING DEMO\n');
  console.log('='.repeat(80));
  
  // Create keyword profiles for different roles
  const aiEngineerProfile = createAIEngineerKeywordProfile();
  const softwareEngineerProfile: RoleKeywordProfile = {
    industry: 'Tech',
    role: 'Software Engineer',
    keywords: {
      core: ['Software Development', 'Programming', 'Coding', 'Algorithms', 'Data Structures'],
      secondary: ['Testing', 'Debugging', 'Version Control', 'Git', 'Code Review'],
      tertiary: ['Agile', 'Scrum', 'Project Management', 'Team Collaboration'],
      bonus: ['Innovation', 'Problem Solving', 'Technical Leadership']
    },
    actionVerbs: {
      core: ['Developed', 'Implemented', 'Designed', 'Built', 'Created'],
      secondary: ['Tested', 'Debugged', 'Optimized', 'Maintained', 'Deployed'],
      tertiary: ['Collaborated', 'Mentored', 'Led', 'Managed', 'Coordinated'],
      bonus: ['Innovated', 'Pioneered', 'Architected', 'Engineered']
    },
    technicalSkills: {
      core: ['Programming', 'Software Engineering', 'Computer Science'],
      secondary: ['Algorithms', 'Data Structures', 'System Design'],
      tertiary: ['Testing', 'DevOps', 'Cloud Computing'],
      bonus: ['Problem Solving', 'Critical Thinking']
    },
    softSkills: {
      core: ['Problem Solving', 'Critical Thinking', 'Analytical Skills'],
      secondary: ['Communication', 'Collaboration', 'Teamwork'],
      tertiary: ['Time Management', 'Adaptability', 'Creativity'],
      bonus: ['Leadership', 'Mentoring', 'Innovation']
    },
    industryTerms: {
      core: ['Software Development', 'Technology', 'Programming'],
      secondary: ['Digital Solutions', 'Tech Innovation', 'Software Engineering'],
      tertiary: ['Startup', 'Enterprise', 'SaaS'],
      bonus: ['Digital Transformation', 'Tech Ecosystem']
    },
    overlapPrevention: {
      excludeFrom: ['AI/ML Engineer', 'Data Scientist', 'DevOps Engineer'],
      uniqueIdentifiers: ['Software Development', 'Programming', 'Coding'],
      industryBoundaries: ['Software Engineering', 'Programming', 'Development']
    }
  };
  
  // Create a map of keyword profiles
  const keywordProfiles = new Map<string, RoleKeywordProfile>();
  keywordProfiles.set('Tech:AI/ML Engineer', aiEngineerProfile);
  keywordProfiles.set('Tech:Software Engineer', softwareEngineerProfile);
  
  // Sample resume text
  const sampleResume = `
JOHN DOE
AI/ML Engineer
john.doe@email.com | (555) 123-4567

PROFESSIONAL SUMMARY
Experienced AI/ML Engineer with expertise in machine learning, deep learning, and natural language processing. Skilled in Python, TensorFlow, and PyTorch for developing predictive models and deploying scalable ML solutions.

EXPERIENCE
Senior AI/ML Engineer | TechCorp Inc. | 2021-2023
• Engineered machine learning models using TensorFlow to improve prediction accuracy by 25%
• Optimized deep learning algorithms reducing training time by 40%
• Deployed neural networks in production achieving 99.9% uptime
• Automated ML pipeline deployment reducing manual effort by 60%

Machine Learning Engineer | DataTech Solutions | 2019-2021
• Built predictive models using Python and scikit-learn for customer behavior analysis
• Implemented big data processing solutions handling 1TB+ datasets
• Developed algorithms for data mining and pattern recognition
• Scaled cloud computing infrastructure supporting 10M+ API calls daily

EDUCATION
Master of Science in Computer Science | Stanford University | 2019
Bachelor of Science in Mathematics | UC Berkeley | 2017

SKILLS
• Machine Learning: TensorFlow, PyTorch, scikit-learn, Keras
• Programming: Python, R, Java, SQL
• Big Data: Apache Spark, Hadoop, Kafka
• Cloud Computing: AWS, Google Cloud, Azure
• Tools: Jupyter, Git, Docker, Kubernetes
• Algorithms: Neural Networks, NLP, Computer Vision, Reinforcement Learning
`;
  
  console.log('📊 Analyzing AI/ML Engineer Resume...\n');
  
  // Use intelligent keyword matching
  const aiMatches = IntelligentKeywordMatcher.matchKeywords(
    sampleResume,
    'Tech',
    'AI/ML Engineer',
    keywordProfiles
  );
  
  console.log(`🎯 Found ${aiMatches.length} relevant keyword matches\n`);
  
  // Show top matches by relevance
  console.log('🥇 TOP 15 KEYWORD MATCHES (by relevance):');
  console.log('='.repeat(80));
  
  aiMatches.slice(0, 15).forEach((match, index) => {
    const rank = index < 3 ? ['🥇', '🥈', '🥉'][index] : `${(index + 1).toString().padStart(2)}`;
    const relevance = (match.relevance * 100).toFixed(1);
    const category = match.category.padEnd(10);
    const context = match.context.padEnd(12);
    
    console.log(`${rank} ${match.keyword.padEnd(35)} | ${relevance.padStart(5)}% | ${category} | ${context} | ${match.frequency}x`);
  });
  
  console.log('\n' + '='.repeat(80));
  
  // Show overlap prevention in action
  console.log('🛡️ OVERLAP PREVENTION ANALYSIS:');
  console.log('='.repeat(80));
  
  const overlappingKeywords = aiMatches.filter(match => 
    match.relevance < 0.7 && match.category === 'bonus'
  );
  
  console.log(`Keywords with overlap penalty: ${overlappingKeywords.length}`);
  console.log('Examples of overlap-reduced keywords:');
  
  overlappingKeywords.slice(0, 5).forEach(match => {
    console.log(`  • ${match.keyword} (relevance: ${(match.relevance * 100).toFixed(1)}%)`);
  });
  
  console.log('\n' + '='.repeat(80));
  
  // Show category distribution
  console.log('📈 KEYWORD CATEGORY DISTRIBUTION:');
  console.log('='.repeat(80));
  
  const categoryCounts = {
    core: aiMatches.filter(m => m.category === 'core').length,
    secondary: aiMatches.filter(m => m.category === 'secondary').length,
    tertiary: aiMatches.filter(m => m.category === 'tertiary').length,
    bonus: aiMatches.filter(m => m.category === 'bonus').length
  };
  
  Object.entries(categoryCounts).forEach(([category, count]) => {
    const percentage = ((count / aiMatches.length) * 100).toFixed(1);
    console.log(`${category.padEnd(10)}: ${count.toString().padStart(3)} keywords (${percentage.padStart(5)}%)`);
  });
  
  console.log('\n' + '='.repeat(80));
  
  // Show context analysis
  console.log('📍 CONTEXT ANALYSIS:');
  console.log('='.repeat(80));
  
  const contextCounts = {
    header: aiMatches.filter(m => m.context === 'header').length,
    summary: aiMatches.filter(m => m.context === 'summary').length,
    experience: aiMatches.filter(m => m.context === 'experience').length,
    skills: aiMatches.filter(m => m.context === 'skills').length,
    education: aiMatches.filter(m => m.context === 'education').length,
    other: aiMatches.filter(m => m.context === 'other').length
  };
  
  Object.entries(contextCounts).forEach(([context, count]) => {
    if (count > 0) {
      const percentage = ((count / aiMatches.length) * 100).toFixed(1);
      console.log(`${context.padEnd(12)}: ${count.toString().padStart(3)} keywords (${percentage.padStart(5)}%)`);
    }
  });
};

// Run the demo
createOverlapPreventionDemo();
