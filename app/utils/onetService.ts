// O*NET Database Integration Service
// This service provides access to occupational data from the O*NET database

export interface ONetOccupation {
  code: string;
  title: string;
  description: string;
  tasks: string[];
  skills: {
    technical: string[];
    soft: string[];
    tools: string[];
    knowledge: string[];
  };
  education: string[];
  experience: string[];
  salary: {
    median: number;
    range: string;
  };
  outlook: string;
  related: string[];
}

export interface ONetSearchResult {
  occupations: ONetOccupation[];
  total: number;
  query: string;
}

export interface ONetKeywordAnalysis {
  role: string;
  industry: string;
  experienceLevel: string;
  keywords: string[];
  skills: string[];
  tools: string[];
  recommendations: string[];
  score: number;
  // MVP-Compatible format - same structure as regular ATS analysis
  overallScore: number;
  keywordScore: number;
  contentScore: number;
  industryFitScore: number;
}

// O*NET API Base URL and endpoints
const ONET_BASE_URL = 'https://services.onetcenter.org/ws/online';
const ONET_VERSION = 'v1.3';

// Mock O*NET data for development (in production, this would be real API calls)
const MOCK_ONET_DATA: Record<string, ONetOccupation> = {
  'servicenow-engineer': {
    code: '15-1132.00',
    title: 'ServiceNow Engineer',
    description: 'Design, develop, and maintain ServiceNow platform solutions for IT service management.',
    tasks: [
      'Configure and customize ServiceNow modules and workflows',
      'Develop custom applications and integrations',
      'Implement ITIL processes and best practices',
      'Create and maintain technical documentation',
      'Provide technical support and training to end users'
    ],
    skills: {
      technical: [
        'ServiceNow Platform',
        'JavaScript',
        'HTML/CSS',
        'REST APIs',
        'ITIL Framework',
        'Workflow Design',
        'Service Catalog',
        'Change Management',
        'Incident Management',
        'Problem Management'
      ],
      soft: [
        'Problem Solving',
        'Communication',
        'Project Management',
        'Customer Service',
        'Analytical Thinking',
        'Team Collaboration'
      ],
      tools: [
        'ServiceNow Studio',
        'ServiceNow APIs',
        'Git',
        'JIRA',
        'Postman',
        'ServiceNow Mobile App'
      ],
      knowledge: [
        'IT Service Management',
        'Software Development',
        'Database Management',
        'System Integration',
        'Business Process Design'
      ]
    },
    education: [
      'Bachelor\'s in Computer Science',
      'Bachelor\'s in Information Technology',
      'ServiceNow Certification',
      'ITIL Foundation Certification'
    ],
    experience: [
      'Entry: 0-2 years in IT or software development',
      'Mid: 3-5 years in ServiceNow development',
      'Senior: 5+ years with platform architecture experience'
    ],
    salary: {
      median: 95000,
      range: '$70,000 - $130,000'
    },
    outlook: 'Excellent - High demand for ServiceNow expertise',
    related: [
      'IT Service Manager',
      'Software Developer',
      'Business Analyst',
      'System Administrator'
    ]
  },
  'backend-engineer': {
    code: '15-1133.00',
    title: 'Backend Engineer',
    description: 'Develop and maintain server-side applications, APIs, and database systems.',
    tasks: [
      'Design and implement scalable backend architectures',
      'Develop RESTful APIs and microservices',
      'Optimize database performance and queries',
      'Implement security and authentication systems',
      'Monitor and maintain production systems'
    ],
    skills: {
      technical: [
        'Backend Development',
        'API Design',
        'Database Design',
        'Server Architecture',
        'Microservices',
        'Cloud Platforms',
        'Containerization',
        'CI/CD Pipelines',
        'Performance Optimization',
        'Security Best Practices'
      ],
      soft: [
        'Problem Solving',
        'System Design',
        'Code Review',
        'Documentation',
        'Team Collaboration',
        'Continuous Learning'
      ],
      tools: [
        'Node.js',
        'Python',
        'Java',
        'PostgreSQL',
        'MongoDB',
        'Redis',
        'Docker',
        'Kubernetes',
        'AWS/Azure/GCP',
        'Git'
      ],
      knowledge: [
        'Software Architecture',
        'Database Systems',
        'Distributed Systems',
        'Network Protocols',
        'Security Principles'
      ]
    },
    education: [
      'Bachelor\'s in Computer Science',
      'Bachelor\'s in Software Engineering',
      'Relevant Programming Certifications',
      'Cloud Platform Certifications'
    ],
    experience: [
      'Entry: 0-2 years in software development',
      'Mid: 3-5 years in backend development',
      'Senior: 5+ years with architecture experience'
    ],
    salary: {
      median: 110000,
      range: '$80,000 - $150,000'
    },
    outlook: 'Excellent - High demand for backend expertise',
    related: [
      'Full Stack Developer',
      'DevOps Engineer',
      'Software Architect',
      'Database Administrator'
    ]
  },
  'digital-forensics-analyst': {
    code: '15-1299.08',
    title: 'Digital Forensics Analyst',
    description: 'Analyze digital evidence and investigate cybercrimes using forensic tools and techniques.',
    tasks: [
      'Collect and preserve digital evidence from computers, networks, and mobile devices',
      'Analyze digital evidence using forensic software tools',
      'Document findings and prepare detailed reports for legal proceedings',
      'Testify in court as an expert witness',
      'Stay current with emerging cyber threats and forensic technologies'
    ],
    skills: {
      technical: [
        'Digital Forensics',
        'Computer Forensics',
        'Network Forensics',
        'Mobile Device Forensics',
        'Malware Analysis',
        'Data Recovery',
        'Encryption/Decryption',
        'Chain of Custody',
        'Forensic Imaging',
        'Memory Analysis'
      ],
      soft: [
        'Analytical Thinking',
        'Attention to Detail',
        'Problem Solving',
        'Communication',
        'Ethical Judgment',
        'Time Management',
        'Team Collaboration'
      ],
      tools: [
        'EnCase',
        'FTK (Forensic Toolkit)',
        'Autopsy',
        'Volatility',
        'Wireshark',
        'Cellebrite',
        'X-Ways Forensics',
        'Magnet AXIOM'
      ],
      knowledge: [
        'Computer Science',
        'Cybersecurity',
        'Criminal Justice',
        'Information Technology',
        'Data Privacy Laws',
        'Evidence Handling'
      ]
    },
    education: [
      'Bachelor\'s in Computer Science',
      'Bachelor\'s in Cybersecurity',
      'Bachelor\'s in Information Technology',
      'Digital Forensics Certification',
      'Cybersecurity Certification'
    ],
    experience: [
      'Entry: 0-2 years in IT or cybersecurity',
      'Mid: 3-5 years in digital forensics',
      'Senior: 5+ years with leadership experience'
    ],
    salary: {
      median: 85000,
      range: '$60,000 - $120,000'
    },
    outlook: 'Excellent - Growing demand due to increasing cybercrime',
    related: [
      'Cybersecurity Analyst',
      'Information Security Analyst',
      'Computer Systems Analyst',
      'Network Administrator'
    ]
  },
  'quantum-security-engineer': {
    code: '15-1299.09',
    title: 'Quantum Security Engineer',
    description: 'Develop and implement quantum-resistant cryptographic solutions and security protocols.',
    tasks: [
      'Design quantum-resistant cryptographic algorithms',
      'Implement post-quantum cryptography solutions',
      'Assess quantum threats to existing security systems',
      'Develop quantum key distribution protocols',
      'Research emerging quantum security technologies'
    ],
    skills: {
      technical: [
        'Quantum Computing',
        'Post-Quantum Cryptography',
        'Quantum Key Distribution',
        'Lattice-Based Cryptography',
        'Hash-Based Signatures',
        'Code-Based Cryptography',
        'Quantum Algorithms',
        'Cryptographic Protocols'
      ],
      soft: [
        'Research Skills',
        'Innovation',
        'Problem Solving',
        'Mathematical Thinking',
        'Collaboration',
        'Continuous Learning'
      ],
      tools: [
        'Qiskit',
        'Cirq',
        'PennyLane',
        'OpenSSL',
        'Cryptographic Libraries',
        'Quantum Simulators'
      ],
      knowledge: [
        'Quantum Physics',
        'Cryptography',
        'Mathematics',
        'Computer Science',
        'Information Security'
      ]
    },
    education: [
      'Master\'s in Computer Science',
      'Master\'s in Physics',
      'PhD in Quantum Computing',
      'Cryptography Certification'
    ],
    experience: [
      'Entry: 0-2 years in cryptography or quantum computing',
      'Mid: 3-5 years in quantum security',
      'Senior: 5+ years with research experience'
    ],
    salary: {
      median: 120000,
      range: '$90,000 - $180,000'
    },
    outlook: 'Emerging - High demand as quantum computing advances',
    related: [
      'Cryptographer',
      'Quantum Computing Engineer',
      'Security Architect',
      'Research Scientist'
    ]
  },
  'blockchain-security-analyst': {
    code: '15-1299.10',
    title: 'Blockchain Security Analyst',
    description: 'Analyze and secure blockchain networks, smart contracts, and cryptocurrency systems.',
    tasks: [
      'Audit smart contracts for security vulnerabilities',
      'Analyze blockchain transactions for suspicious activity',
      'Implement security measures for blockchain networks',
      'Investigate blockchain-based fraud and attacks',
      'Develop security best practices for DeFi protocols'
    ],
    skills: {
      technical: [
        'Blockchain Technology',
        'Smart Contract Security',
        'Cryptocurrency Analysis',
        'DeFi Security',
        'Solidity Programming',
        'Ethereum Security',
        'Consensus Mechanisms',
        'Cryptographic Verification'
      ],
      soft: [
        'Analytical Thinking',
        'Risk Assessment',
        'Problem Solving',
        'Attention to Detail',
        'Continuous Learning'
      ],
      tools: [
        'Mythril',
        'Slither',
        'Echidna',
        'Remix IDE',
        'Truffle Suite',
        'Hardhat',
        'Blockchain Explorers'
      ],
      knowledge: [
        'Blockchain Architecture',
        'Cryptography',
        'Smart Contracts',
        'DeFi Protocols',
        'Regulatory Compliance'
      ]
    },
    education: [
      'Bachelor\'s in Computer Science',
      'Blockchain Security Certification',
      'Cybersecurity Certification',
      'Smart Contract Development'
    ],
    experience: [
      'Entry: 0-2 years in blockchain or security',
      'Mid: 3-5 years in blockchain security',
      'Senior: 5+ years with DeFi experience'
    ],
    salary: {
      median: 95000,
      range: '$70,000 - $140,000'
    },
    outlook: 'Excellent - Growing with blockchain adoption',
    related: [
      'Blockchain Developer',
      'Smart Contract Auditor',
      'DeFi Security Specialist',
      'Cryptocurrency Analyst'
    ]
  }
};

// Search O*NET database for occupations matching the query
export async function searchONetOccupations(query: string): Promise<ONetSearchResult> {
  try {
    // In production, this would make a real API call to O*NET
    // For now, we'll use our mock data with fuzzy matching
    
    const searchTerm = query.toLowerCase();
    const matchingOccupations: ONetOccupation[] = [];
    
    // First, try exact matches
    Object.entries(MOCK_ONET_DATA).forEach(([key, occupation]) => {
      if (
        occupation.title.toLowerCase().includes(searchTerm) ||
        key.toLowerCase().includes(searchTerm)
      ) {
        matchingOccupations.push(occupation);
      }
    });
    
    // If no exact matches, try partial matches
    if (matchingOccupations.length === 0) {
      Object.entries(MOCK_ONET_DATA).forEach(([key, occupation]) => {
        if (
          occupation.description.toLowerCase().includes(searchTerm) ||
          occupation.skills.technical.some(skill => 
            skill.toLowerCase().includes(searchTerm)
          ) ||
          occupation.skills.knowledge.some(knowledge => 
            knowledge.toLowerCase().includes(searchTerm)
          )
        ) {
          matchingOccupations.push(occupation);
        }
      });
    }
    
    // If still no matches, return role-specific suggestions based on keywords
    if (matchingOccupations.length === 0) {
      if (searchTerm.includes('servicenow') || searchTerm.includes('service now')) {
        return {
          occupations: [MOCK_ONET_DATA['servicenow-engineer']],
          total: 1,
          query
        };
      } else if (searchTerm.includes('backend') || searchTerm.includes('back end') || searchTerm.includes('server')) {
        return {
          occupations: [MOCK_ONET_DATA['backend-engineer']],
          total: 1,
          query
        };
      } else if (searchTerm.includes('forensic') || searchTerm.includes('cyber') || searchTerm.includes('security')) {
        return {
          occupations: [MOCK_ONET_DATA['digital-forensics-analyst']],
          total: 1,
          query
        };
      } else if (searchTerm.includes('blockchain') || searchTerm.includes('crypto')) {
        return {
          occupations: [MOCK_ONET_DATA['blockchain-security-analyst']],
          total: 1,
          query
        };
      } else if (searchTerm.includes('quantum')) {
        return {
          occupations: [MOCK_ONET_DATA['quantum-security-engineer']],
          total: 1,
          query
        };
      }
      
      // Default fallback - return all available roles
      return {
        occupations: Object.values(MOCK_ONET_DATA),
        total: Object.keys(MOCK_ONET_DATA).length,
        query
      };
    }
    
    return {
      occupations: matchingOccupations,
      total: matchingOccupations.length,
      query
    };
    
  } catch (error) {
    console.error('Error searching O*NET database:', error);
    throw new Error('Failed to search O*NET database');
  }
}

// Get detailed occupation information by code or title
export async function getONetOccupation(identifier: string): Promise<ONetOccupation | null> {
  try {
    // Search by title first
    const searchResult = await searchONetOccupations(identifier);
    if (searchResult.occupations.length > 0) {
      return searchResult.occupations[0];
    }
    
    // Search by code
    const occupation = Object.values(MOCK_ONET_DATA).find(
      occ => occ.code === identifier
    );
    
    return occupation || null;
    
  } catch (error) {
    console.error('Error getting O*NET occupation:', error);
    return null;
  }
}

// Analyze resume against O*NET occupation data
export async function analyzeResumeWithONet(
  resumeText: string,
  role: string,
  industry: string,
  experienceLevel: string
): Promise<ONetKeywordAnalysis> {
  try {
    // Get O*NET data for the role
    const occupation = await getONetOccupation(role);
    
    if (!occupation) {
      // SMART FALLBACK: Content-based analysis when role not found
      return await performSmartContentAnalysis(resumeText, role, industry, experienceLevel);
    }
    
    // Extract keywords from resume text
    const resumeLower = resumeText.toLowerCase();
    const foundKeywords: string[] = [];
    const foundSkills: string[] = [];
    const foundTools: string[] = [];
    
    // Check for technical skills
    occupation.skills.technical.forEach(skill => {
      if (resumeLower.includes(skill.toLowerCase())) {
        foundKeywords.push(skill);
        foundSkills.push(skill);
      }
    });
    
    // Check for tools
    occupation.skills.tools.forEach(tool => {
      if (resumeLower.includes(tool.toLowerCase())) {
        foundTools.push(tool);
        foundKeywords.push(tool);
      }
    });
    
    // Check for knowledge areas
    occupation.skills.knowledge.forEach(knowledge => {
      if (resumeLower.includes(knowledge.toLowerCase())) {
        foundKeywords.push(knowledge);
      }
    });
    
    // Calculate score based on matches
    const totalKeywords = occupation.skills.technical.length + 
                         occupation.skills.tools.length + 
                         occupation.skills.knowledge.length;
    const matchRatio = foundKeywords.length / totalKeywords;
    const baseScore = Math.round(matchRatio * 100);
    
    // Adjust score based on experience level
    let adjustedScore = baseScore;
    switch (experienceLevel.toLowerCase()) {
      case 'student/fresher':
        adjustedScore = Math.min(100, baseScore + 15);
        break;
      case 'entry':
        adjustedScore = Math.min(100, baseScore + 10);
        break;
      case 'mid':
        adjustedScore = baseScore;
        break;
      case 'senior':
        adjustedScore = Math.max(0, baseScore - 5);
        break;
      case 'executive':
        adjustedScore = Math.max(0, baseScore - 10);
        break;
    }
    
    // Generate recommendations
    const recommendations: string[] = [];
    
    if (foundKeywords.length < totalKeywords * 0.3) {
      recommendations.push(`Add more ${occupation.title} specific keywords`);
    }
    
    if (foundTools.length < occupation.skills.tools.length * 0.5) {
      recommendations.push('Include relevant security tools and technologies');
    }
    
    if (foundSkills.length < occupation.skills.technical.length * 0.4) {
      recommendations.push('Highlight technical skills and certifications');
    }
    
    recommendations.push('Quantify your achievements with specific metrics');
    recommendations.push('Include relevant industry certifications');
    recommendations.push('Showcase problem-solving and analytical abilities');
    
    return {
      role: occupation.title,
      industry,
      experienceLevel,
      keywords: foundKeywords,
      skills: foundSkills,
      tools: foundTools,
      recommendations: recommendations.slice(0, 6), // Limit to 6 recommendations
      score: Math.max(0, Math.min(100, adjustedScore)),
      // MVP-Compatible format - same structure as regular ATS analysis
      overallScore: Math.max(0, Math.min(100, adjustedScore)),
      keywordScore: Math.round((foundKeywords.length / totalKeywords) * 100),
      contentScore: Math.max(0, Math.min(100, adjustedScore)),
      industryFitScore: Math.max(0, Math.min(100, adjustedScore))
    };
    
  } catch (error) {
    console.error('Error analyzing resume with O*NET:', error);
    throw new Error('Failed to analyze resume with O*NET database');
  }
}

// Get industry-specific keywords for a role
export async function getIndustryKeywords(role: string, industry: string): Promise<string[]> {
  try {
    const occupation = await getONetOccupation(role);
    
    if (!occupation) {
      // Return generic industry keywords
      const genericKeywords: Record<string, string[]> = {
        'tech': ['technology', 'software', 'development', 'programming', 'cybersecurity'],
        'finance': ['financial', 'banking', 'compliance', 'risk management', 'regulations'],
        'healthcare': ['healthcare', 'medical', 'patient', 'clinical', 'HIPAA'],
        'government': ['government', 'federal', 'compliance', 'security clearance', 'regulations']
      };
      
      return genericKeywords[industry.toLowerCase()] || ['security', 'analysis', 'management'];
    }
    
    // Return role-specific keywords
    return [
      ...occupation.skills.technical,
      ...occupation.skills.tools,
      ...occupation.skills.knowledge
    ];
    
  } catch (error) {
    console.error('Error getting industry keywords:', error);
    return ['security', 'analysis', 'management'];
  }
}

// SMART CONTENT ANALYSIS: Analyzes resume content directly when role not found
async function performSmartContentAnalysis(
  resumeText: string,
  role: string,
  industry: string,
  experienceLevel: string
): Promise<ONetKeywordAnalysis> {
  try {
    const resumeLower = resumeText.toLowerCase();
    
    // 1. CONTENT QUALITY ANALYSIS (40% of score)
    const contentScore = analyzeResumeContentQuality(resumeText, experienceLevel);
    
    // 2. INDUSTRY FIT ANALYSIS (30% of score)
    const industryScore = analyzeIndustryFit(resumeText, industry);
    
    // 3. EXPERIENCE LEVEL ANALYSIS (30% of score)
    const experienceScore = analyzeExperienceLevelFit(resumeText, experienceLevel);
    
    // 4. CALCULATE SMART OVERALL SCORE
    const overallScore = Math.round(
      (contentScore * 0.4) + 
      (industryScore * 0.3) + 
      (experienceScore * 0.3)
    );
    
    // 5. EXTRACT RELEVANT KEYWORDS FROM RESUME CONTENT
    const extractedKeywords = extractRelevantKeywords(resumeText, industry);
    const extractedSkills = extractRelevantSkills(resumeText, industry);
    const extractedTools = extractRelevantTools(resumeText, industry);
    
    // 6. GENERATE SMART RECOMMENDATIONS
    const recommendations = generateSmartRecommendations(
      contentScore, 
      industryScore, 
      experienceScore, 
      industry, 
      experienceLevel
    );
    
    return {
      role: `Custom Role: ${role}`,
      industry,
      experienceLevel,
      keywords: extractedKeywords,
      skills: extractedSkills,
      tools: extractedTools,
      recommendations,
      score: overallScore,
      // MVP-Compatible format - same structure as regular ATS analysis
      overallScore: overallScore,
      keywordScore: industryScore,
      contentScore: contentScore,
      industryFitScore: experienceScore
    };
    
  } catch (error) {
    console.error('Error in smart content analysis:', error);
    // Ultimate fallback
    return {
      role: `Custom Role: ${role}`,
      industry,
      experienceLevel,
      keywords: ['resume analysis', 'content review', 'skill assessment'],
      skills: ['content analysis', 'skill identification'],
      tools: ['resume optimization tools'],
      recommendations: [
        'Review your resume content for clarity and impact',
        'Ensure all achievements are quantified',
        'Include relevant industry keywords',
        'Highlight skills appropriate for your experience level'
      ],
      score: 50,
      // MVP-Compatible format - same structure as regular ATS analysis
      overallScore: 50,
      keywordScore: 50,
      contentScore: 50,
      industryFitScore: 50
    };
  }
}

// Analyze resume content quality based on experience level
function analyzeResumeContentQuality(resumeText: string, experienceLevel: string): number {
  let score = 0;
  const text = resumeText.toLowerCase();
  
  // Grammar and structure (25 points)
  const sentences = resumeText.split(/[.!?]+/).filter(s => s.trim().length > 0);
  const avgSentenceLength = sentences.reduce((sum, s) => sum + s.length, 0) / sentences.length;
  
  if (avgSentenceLength > 10 && avgSentenceLength < 50) score += 15;
  if (text.includes('achieved') || text.includes('improved') || text.includes('increased')) score += 10;
  
  // Quantified achievements (25 points)
  const hasNumbers = /\d+%|\d+x|\$\d+|\d+ people|\d+ projects/.test(text);
  if (hasNumbers) score += 25;
  
  // Professional formatting (25 points)
  if (text.includes('experience') || text.includes('skills') || text.includes('education')) score += 15;
  if (text.includes('certification') || text.includes('certified')) score += 10;
  
  // Contact and professional presence (25 points)
  if (text.includes('linkedin') || text.includes('@') || text.includes('phone')) score += 15;
  if (text.includes('github') || text.includes('portfolio')) score += 10;
  
  return Math.min(100, score);
}

// Analyze industry fit based on resume content
function analyzeIndustryFit(resumeText: string, industry: string): number {
  let score = 0;
  const text = resumeText.toLowerCase();
  
  // Industry-specific keyword matching
  const industryKeywords: Record<string, string[]> = {
    'tech': ['software', 'programming', 'development', 'technology', 'code', 'api', 'database', 'cloud', 'ai', 'machine learning'],
    'finance': ['financial', 'banking', 'investment', 'risk', 'compliance', 'audit', 'budget', 'revenue', 'profit', 'market'],
    'healthcare': ['medical', 'patient', 'clinical', 'healthcare', 'treatment', 'diagnosis', 'care', 'hospital', 'pharmacy'],
    'government': ['government', 'federal', 'compliance', 'regulations', 'policy', 'public', 'administration', 'security clearance']
  };
  
  const relevantKeywords = industryKeywords[industry.toLowerCase()] || industryKeywords['tech'];
  const foundKeywords = relevantKeywords.filter(keyword => text.includes(keyword));
  
  score = Math.round((foundKeywords.length / relevantKeywords.length) * 100);
  return Math.min(100, Math.max(20, score)); // Minimum 20, maximum 100
}

// Analyze experience level appropriateness
function analyzeExperienceLevelFit(resumeText: string, experienceLevel: string): number {
  let score = 0;
  const text = resumeText.toLowerCase();
  
  switch (experienceLevel.toLowerCase()) {
    case 'student/fresher':
      // Students should focus on education, projects, internships
      if (text.includes('education') || text.includes('university') || text.includes('college')) score += 30;
      if (text.includes('project') || text.includes('internship') || text.includes('volunteer')) score += 40;
      if (text.includes('certification') || text.includes('course')) score += 30;
      break;
      
    case 'entry':
      // Entry level should have some experience and skills
      if (text.includes('experience') || text.includes('worked') || text.includes('job')) score += 40;
      if (text.includes('skill') || text.includes('technology') || text.includes('tool')) score += 30;
      if (text.includes('project') || text.includes('achievement')) score += 30;
      break;
      
    case 'mid':
      // Mid level should have substantial experience and achievements
      if (text.includes('experience') || text.includes('years')) score += 25;
      if (text.includes('achieved') || text.includes('improved') || text.includes('led')) score += 35;
      if (text.includes('team') || text.includes('managed') || text.includes('supervised')) score += 40;
      break;
      
    case 'senior':
      // Senior level should have leadership and strategic impact
      if (text.includes('led') || text.includes('managed') || text.includes('supervised')) score += 30;
      if (text.includes('strategy') || text.includes('strategic') || text.includes('vision')) score += 35;
      if (text.includes('impact') || text.includes('transformed') || text.includes('improved')) score += 35;
      break;
      
    case 'executive':
      // Executive level should have business impact and leadership
      if (text.includes('executive') || text.includes('director') || text.includes('vp')) score += 30;
      if (text.includes('business') || text.includes('revenue') || text.includes('growth')) score += 35;
      if (text.includes('led') || text.includes('managed') || text.includes('oversaw')) score += 35;
      break;
  }
  
  return Math.min(100, score);
}

// Extract relevant keywords from resume content
function extractRelevantKeywords(resumeText: string, industry: string): string[] {
  const text = resumeText.toLowerCase();
  const keywords: string[] = [];
  
  // Common professional keywords
  const commonKeywords = ['leadership', 'communication', 'problem solving', 'teamwork', 'project management'];
  commonKeywords.forEach(keyword => {
    if (text.includes(keyword)) keywords.push(keyword);
  });
  
  // Industry-specific keywords
  const industryKeywords: Record<string, string[]> = {
    'tech': ['software', 'programming', 'development', 'technology', 'code', 'api', 'database', 'cloud'],
    'finance': ['financial', 'banking', 'investment', 'risk', 'compliance', 'audit', 'budget'],
    'healthcare': ['medical', 'patient', 'clinical', 'healthcare', 'treatment', 'diagnosis'],
    'government': ['government', 'federal', 'compliance', 'regulations', 'policy', 'public']
  };
  
  const relevantKeywords = industryKeywords[industry.toLowerCase()] || industryKeywords['tech'];
  relevantKeywords.forEach(keyword => {
    if (text.includes(keyword)) keywords.push(keyword);
  });
  
  return keywords.slice(0, 10); // Limit to top 10
}

// Extract relevant skills from resume content
function extractRelevantSkills(resumeText: string, industry: string): string[] {
  const text = resumeText.toLowerCase();
  const skills: string[] = [];
  
  // Technical skills
  const technicalSkills = ['programming', 'analysis', 'design', 'testing', 'deployment', 'maintenance'];
  technicalSkills.forEach(skill => {
    if (text.includes(skill)) skills.push(skill);
  });
  
  // Soft skills
  const softSkills = ['leadership', 'communication', 'teamwork', 'problem solving', 'time management'];
  softSkills.forEach(skill => {
    if (text.includes(skill)) skills.push(skill);
  });
  
  return skills.slice(0, 8); // Limit to top 8
}

// Extract relevant tools from resume content
function extractRelevantTools(resumeText: string, industry: string): string[] {
  const text = resumeText.toLowerCase();
  const tools: string[] = [];
  
  // Common tools
  const commonTools = ['microsoft office', 'excel', 'word', 'powerpoint', 'google', 'slack', 'zoom'];
  commonTools.forEach(tool => {
    if (text.includes(tool)) tools.push(tool);
  });
  
  // Industry-specific tools
  const industryTools: Record<string, string[]> = {
    'tech': ['git', 'github', 'jira', 'confluence', 'docker', 'kubernetes', 'aws', 'azure'],
    'finance': ['excel', 'quickbooks', 'sap', 'oracle', 'bloomberg', 'reuters'],
    'healthcare': ['epic', 'cerner', 'meditech', 'allscripts', 'practice fusion'],
    'government': ['microsoft office', 'sharepoint', 'outlook', 'adobe acrobat']
  };
  
  const relevantTools = industryTools[industry.toLowerCase()] || industryTools['tech'];
  relevantTools.forEach(tool => {
    if (text.includes(tool)) tools.push(tool);
  });
  
  return tools.slice(0, 6); // Limit to top 6
}

// Generate smart recommendations based on analysis
function generateSmartRecommendations(
  contentScore: number,
  industryScore: number,
  experienceScore: number,
  industry: string,
  experienceLevel: string
): string[] {
  const recommendations: string[] = [];
  
  // Content quality recommendations
  if (contentScore < 60) {
    recommendations.push('Improve resume structure and formatting');
    recommendations.push('Add more quantified achievements with specific metrics');
  }
  
  // Industry fit recommendations
  if (industryScore < 60) {
    recommendations.push(`Include more ${industry}-specific keywords and terminology`);
    recommendations.push(`Highlight relevant ${industry} experience and projects`);
  }
  
  // Experience level recommendations
  if (experienceScore < 60) {
    recommendations.push(`Focus on ${experienceLevel}-appropriate content and achievements`);
    recommendations.push(`Adjust resume content to match ${experienceLevel} expectations`);
  }
  
  // General recommendations
  recommendations.push('Ensure all achievements are quantified with specific numbers');
  recommendations.push('Include relevant certifications and training');
  recommendations.push('Highlight leadership and teamwork experiences');
  
  return recommendations.slice(0, 6); // Limit to 6 recommendations
}
