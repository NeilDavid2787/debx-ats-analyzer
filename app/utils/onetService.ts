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
}

// O*NET API Base URL and endpoints
const ONET_BASE_URL = 'https://services.onetcenter.org/ws/online';
const ONET_VERSION = 'v1.3';

// Mock O*NET data for development (in production, this would be real API calls)
const MOCK_ONET_DATA: Record<string, ONetOccupation> = {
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
    
    // Search through mock data
    Object.entries(MOCK_ONET_DATA).forEach(([key, occupation]) => {
      if (
        occupation.title.toLowerCase().includes(searchTerm) ||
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
    
    // If no exact matches, return similar roles
    if (matchingOccupations.length === 0) {
      // Return some general cybersecurity roles
      return {
        occupations: [
          MOCK_ONET_DATA['digital-forensics-analyst'],
          MOCK_ONET_DATA['blockchain-security-analyst']
        ],
        total: 2,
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
      // Fallback analysis for unknown roles
      return {
        role,
        industry,
        experienceLevel,
        keywords: ['cybersecurity', 'information security', 'risk management'],
        skills: ['problem solving', 'analytical thinking', 'communication'],
        tools: ['security tools', 'monitoring systems', 'analysis software'],
        recommendations: [
          'Include specific cybersecurity tools and technologies',
          'Highlight quantifiable security achievements',
          'Add relevant certifications',
          'Showcase incident response experience'
        ],
        score: 65
      };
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
      score: Math.max(0, Math.min(100, adjustedScore))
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
