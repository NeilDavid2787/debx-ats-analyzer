"use client";

import React, { useState, useRef, DragEvent } from 'react';
import { SmartATSScoring } from './utils/smartATSScoring';
import { analyzeResumeWithONet, getIndustryKeywords, type ONetKeywordAnalysis } from './utils/onetService';
import { TechKeywordParser } from './utils/techKeywordParser';
import mammoth from 'mammoth';

// Simple arrays for industries and roles
const INDUSTRIES = ['Tech', 'Finance', 'Healthcare', 'Education', 'Manufacturing', 'Retail', 'Consulting', 'Government', 'Non-profit', 'Other'];

// Core roles for each industry with "Other" option for O*NET integration
const ROLES_BY_INDUSTRY: Record<string, string[]> = {
  'Tech': [
    // Core Tech Roles (1-20)
    'AI/ML Engineer', 'Generative AI Prompt Engineer', 'Site Reliability Engineer (SRE)', 
    'Full Stack Developer (GenAI-enabled)', 'Cloud Security Architect', 'Blockchain Developer',
    'Software Engineer', 'Data Scientist', 'DevOps Engineer', 'Frontend Developer', 
    'Backend Developer', 'Mobile App Developer', 'QA Automation Engineer', 'Product Manager',
    'UX/UI Designer', 'Data Engineer', 'Cybersecurity Analyst', 'Network Engineer',
    'Database Administrator (DBA)', 'System Administrator',
    // Future/Emerging Tech Roles (F1-F15)
    'AI Safety & Alignment Engineer', 'AI/ML Ops Engineer (LLMOps)', 
    'Robotics Software Engineer (Humanoids/Edge AI)', 'Quantum Computing Engineer',
    'AI Ethics & Governance Officer', 'Edge AI Engineer (IoT + AI)', 
    'AR/VR/XR Developer (Spatial Computing)', 'AI-powered Cybersecurity Engineer',
    'Sustainability Engineer (Green IT/ClimateTech)', 'Bioinformatics & GenAI Healthcare Engineer',
    'Autonomous Systems Engineer (Drones/EV/AV)', 'Digital Twin Engineer',
    'Generative Design Engineer', 'AI Video/Content Engineer (Synthetic Media)',
    'Space Tech Software Engineer', 'Other'
  ],
  'Finance': [
    'Financial Analyst', 'Investment Banker', 'Risk Manager', 'Accountant', 
    'Financial Advisor', 'Portfolio Manager', 'Quantitative Analyst', 'Compliance Officer',
    'Treasury Analyst', 'Credit Analyst', 'Financial Controller', 'Auditor', 'Other'
  ],
  'Healthcare': [
    'Nurse', 'Doctor', 'Healthcare Administrator', 'Medical Technologist', 
    'Pharmacist', 'Physical Therapist', 'Medical Researcher', 'Health Data Analyst',
    'Biomedical Engineer', 'Clinical Research Associate', 'Healthcare IT Specialist', 'Other'
  ],
  'Education': [
    'Teacher', 'Professor', 'Educational Administrator', 'Curriculum Developer', 
    'Student Advisor', 'Librarian', 'Educational Technologist', 'Instructional Designer',
    'Academic Researcher', 'Training Specialist', 'Other'
  ],
  'Manufacturing': [
    'Production Manager', 'Quality Engineer', 'Industrial Engineer', 'Maintenance Technician', 
    'Operations Manager', 'Manufacturing Engineer', 'Process Engineer', 'Supply Chain Manager', 'Other'
  ],
  'Retail': [
    'Store Manager', 'Sales Associate', 'Buyer', 'Merchandiser', 
    'Customer Service Representative', 'Retail Analyst', 'E-commerce Specialist', 'Other'
  ],
  'Consulting': [
    'Management Consultant', 'Strategy Consultant', 'IT Consultant', 'Business Analyst', 
    'Project Manager', 'Technology Consultant', 'Digital Transformation Consultant', 'Other'
  ],
  'Government': [
    'Policy Analyst', 'Program Manager', 'Administrative Officer', 'Public Relations Specialist',
    'Data Analyst', 'IT Specialist', 'Cybersecurity Analyst', 'Other'
  ],
  'Non-profit': [
    'Program Coordinator', 'Grant Writer', 'Volunteer Manager', 'Development Officer', 
    'Communications Manager', 'Fundraising Specialist', 'Program Director', 'Other'
  ],
  'Other': [
    'General Manager', 'Administrative Assistant', 'Human Resources Specialist', 
    'Marketing Specialist', 'Customer Success Manager', 'Business Development Manager',
    'Operations Analyst', 'Project Coordinator', 'Research Analyst', 'Data Entry Specialist', 'Other'
  ]
};

// Load actual CSV data from the comprehensive keyword database
const loadCSVData = async (): Promise<string> => {
  try {
    // For now, we'll use a comprehensive mock that includes multiple roles
    // In production, this would load from the actual CSV file
    return `🚀 Comprehensive ATS Keyword Database for 20 Tech Roles (2024–2025)

ROLE 1: Software Engineer
CORE KEYWORDS (50–80):
"Software Development, Software Engineering, Object-oriented Programming, Algorithms, Data Structures, Design Patterns, Agile, Scrum, REST APIs, Microservices, Python, Java, C++, JavaScript, TypeScript, Git, CI/CD, Cloud-native, Docker, Kubernetes, Debugging, Code Optimization, SDLC."

SECONDARY KEYWORDS (80–120):
"Clean Code, Unit Testing, Integration Testing, System Design, UML, API Development, API Testing, SQL, NoSQL, Linux, Shell Scripting, CI Tools (Jenkins, GitHub Actions), MVC, Event-driven Architecture, Serverless, Container Orchestration, Load Testing, Performance Engineering, Refactoring."

ACTION VERBS:
"Engineered, Built, Designed, Deployed, Refactored, Debugged, Automated, Delivered."

TECHNICAL SKILLS:
"Python, Java, C++, TypeScript, SQL, REST, Microservices."

CERTIFICATIONS:
"Microsoft Certified Azure Developer, AWS Certified Developer, Oracle Java SE Certification."

TOOLS & PLATFORMS:
"Visual Studio Code, GitHub, GitLab, Jenkins, Docker, Kubernetes."

ROLE 2: Data Scientist
CORE KEYWORDS (50–80):
"Machine Learning, Data Analysis, Statistical Analysis, Python, R, SQL, Data Visualization, Predictive Modeling, Deep Learning, Neural Networks, Data Mining, Big Data, Hadoop, Spark, Pandas, NumPy, Scikit-learn, TensorFlow, PyTorch, Jupyter Notebooks."

SECONDARY KEYWORDS (80–120):
"Data Cleaning, Feature Engineering, Model Validation, Cross-validation, A/B Testing, Hypothesis Testing, Regression Analysis, Classification, Clustering, Natural Language Processing, Computer Vision, Time Series Analysis, Data Warehousing, ETL Processes."

ACTION VERBS:
"Analyzed, Modeled, Predicted, Visualized, Processed, Cleaned, Engineered, Validated, Deployed, Optimized."

TECHNICAL SKILLS:
"Python, R, SQL, Tableau, Power BI, Apache Spark, AWS, Google Cloud, Azure."

CERTIFICATIONS:
"Google Data Analytics Professional Certificate, IBM Data Science Professional Certificate, Microsoft Azure Data Scientist Associate."

TOOLS & PLATFORMS:
"Jupyter, Google Colab, AWS SageMaker, Google Cloud AI Platform, Databricks, Tableau, Power BI."`;
   } catch (error) {
     console.error('Error loading CSV data:', error);
     // Fallback to basic data
     return `ROLE 1: Software Engineer
CORE KEYWORDS: "Software Development, Python, Java, JavaScript, Git, Agile"
SECONDARY KEYWORDS: "Testing, Debugging, Documentation, Code Review"
ACTION VERBS: "Developed, Built, Designed, Implemented"`;
   }
};

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export default function Home() {
  const [file, setFile] = useState<File | null>(null);
  const [resumeText, setResumeText] = useState('');
  const [analysisResult, setAnalysisResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [isDragOver, setIsDragOver] = useState(false);
  
  // Context state
  const [industry, setIndustry] = useState('');
  const [experienceLevel, setExperienceLevel] = useState('Student/Fresher');
  const [role, setRole] = useState('');
  const [roles, setRoles] = useState<string[]>([]);
  const [currentStep, setCurrentStep] = useState<'context' | 'upload' | 'analysis' | 'results'>('context');

  // Role search and suggestions state
  const [roleSearchTerm, setRoleSearchTerm] = useState('');
  const [showRoleSuggestions, setShowRoleSuggestions] = useState(false);
  const [customRole, setCustomRole] = useState('');
  
  // Tab state
  const [currentTab, setCurrentTab] = useState<'analyze' | 'custom-role' | 'keywords'>('analyze');
  
  // O*NET analysis state
  const [onetAnalysis, setOnetAnalysis] = useState<ONetKeywordAnalysis | null>(null);
  const [onetLoading, setOnetLoading] = useState(false);

  // Feedback state
  const [feedbackType, setFeedbackType] = useState('');
  const [feedbackMessage, setFeedbackMessage] = useState('');
  const [feedbackEmail, setFeedbackEmail] = useState('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState(false);
  const [showQuickFeedback, setShowQuickFeedback] = useState(false);

  // When industry changes, load the roles
  React.useEffect(() => {
    if (!industry) {
      setRoles([]);
      setRole('');
      return;
    }
    
    const rolesData = ROLES_BY_INDUSTRY[industry] || [];
    setRoles(rolesData);
    setRole('');
  }, [industry]);

  // Handle click outside to close suggestions
  React.useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Element;
      if (!target.closest('.role-selection')) {
        setShowRoleSuggestions(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);



  // Handle role selection with O*NET support
  const handleRoleSelect = (selectedRole: string) => {
    if (selectedRole === 'Other') {
      setRole('Other');
      setRoleSearchTerm('Other');
      setCustomRole('');
      setShowRoleSuggestions(false);
      console.log('Other selected - showing custom role input');
    } else if (selectedRole.startsWith('Use O*NET:')) {
      // Extract the custom role from the O*NET suggestion
      const customRole = selectedRole.replace('Use O*NET: ', '');
      setRole(customRole);
      setRoleSearchTerm(customRole);
      setCustomRole(customRole);
      setShowRoleSuggestions(false);
      console.log(`Custom role selected: ${customRole}. Will use O*NET database for analysis.`);
    } else {
      setRole(selectedRole);
      setRoleSearchTerm(selectedRole);
      setCustomRole('');
      setShowRoleSuggestions(false);
    }
  };

  // Handle custom role input with O*NET integration
  const handleCustomRoleChange = (value: string) => {
    setCustomRole(value);
    if (value.trim()) {
      setRole(value.trim());
      // For custom roles, we'll use O*NET database for keyword matching
      console.log(`Custom role selected: ${value.trim()}. Will use O*NET database for analysis.`);
    }
    setShowRoleSuggestions(false);
  };

  // Enhanced role filtering with O*NET support
  const filteredRoles = React.useMemo(() => {
    if (!roleSearchTerm.trim()) return roles;
    
    // First, filter from predefined roles
    const predefinedMatches = roles.filter(r => 
      r.toLowerCase().includes(roleSearchTerm.toLowerCase())
    );
    
    // If no predefined matches and user is typing a custom role, show O*NET option
    if (predefinedMatches.length === 0 && roleSearchTerm.length > 2) {
      return [`Use O*NET: ${roleSearchTerm}`];
    }
    
    return predefinedMatches;
  }, [roles, roleSearchTerm]);

  // Handle file upload
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const uploaded = e.target.files && e.target.files[0];
    if (uploaded) {
      await processFile(uploaded);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      await processFile(files[0]);
    }
  };

  const processFile = async (uploaded: File) => {
    if (uploaded.size > MAX_FILE_SIZE) {
      setError('File size too large. Please upload a file smaller than 10MB.');
      return;
    }

    setFile(uploaded);
    setError(null);
    setLoading(true);
    
    try {
      let text = '';
      
      if (uploaded.name.endsWith('.txt')) {
        text = await uploaded.text();
      } else if (uploaded.name.endsWith('.docx')) {
        // Handle DOCX files with mammoth
        try {
          const arrayBuffer = await uploaded.arrayBuffer();
          const result = await mammoth.extractRawText({ arrayBuffer });
          text = result.value;
          if (result.messages.length > 0) {
            console.log('DOCX processing messages:', result.messages);
          }
        } catch (docxError) {
          console.error('DOCX processing error:', docxError);
          text = `Resume uploaded: ${uploaded.name}\n\nError extracting text from DOCX. Please paste the content manually for analysis.`;
        }
      } else if (uploaded.name.endsWith('.pdf')) {
        // Handle PDF files with browser-compatible PDF.js
        try {
          if (typeof window !== 'undefined') {
            const arrayBuffer = await uploaded.arrayBuffer();
            
            // Use PDF.js for browser compatibility with local worker
            const pdfjsLib = await import('pdfjs-dist');
            // Use local worker to avoid network/CDN issues
            pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.js';
            
            const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
            let fullText = '';
            
            // Extract text from all pages
            for (let pageNum = 1; pageNum <= pdf.numPages; pageNum++) {
              const page = await pdf.getPage(pageNum);
              const textContent = await page.getTextContent();
              const pageText = textContent.items.map((item: any) => item.str).join(' ');
              fullText += pageText + '\n';
            }
            
            text = fullText.trim();
            console.log('PDF extracted text length:', text.length, 'from', pdf.numPages, 'pages');
            
            if (text.length < 100) {
              text = `Resume uploaded: ${uploaded.name}\n\nPDF text extraction may be incomplete (${text.length} characters from ${pdf.numPages} pages). For best results, please paste the content manually.`;
            }
          } else {
            text = `Resume uploaded: ${uploaded.name}\n\nPDF processing not available during build. Please paste the content manually for analysis.`;
          }
        } catch (pdfError: any) {
          console.error('PDF processing error:', pdfError);
          text = `Resume uploaded: ${uploaded.name}\n\nError extracting text from PDF: ${pdfError?.message || 'Unknown error'}. Please paste the content manually for analysis.`;
        }
      } else if (uploaded.name.endsWith('.doc')) {
        // For old DOC files, prompt to paste
        text = `Resume uploaded: ${uploaded.name}\n\nThis is an old Word document (.doc). For full text analysis, please paste the content manually or convert to .docx format.`;
      } else {
        text = `Resume uploaded: ${uploaded.name}\n\nPlease paste the resume content below for analysis.`;
      }
      
      setResumeText(text);
      setLoading(false);
    } catch (err: any) {
      setError('Error processing file: ' + err.message);
      setLoading(false);
    }
  };

  const analyzeResume = async () => {
    // Check if we have either file or text content
    if (!resumeText.trim() && !file) {
      setError('Please upload a resume file or paste resume content first.');
      return;
    }
    
    if (!role) {
      setError('Please select a role.');
      return;
    }
    
    if (!industry) {
      setError('Please select an industry.');
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      console.log('Starting analysis with:', { resumeText, role, industry, experienceLevel });
      
      const csvData = await loadCSVData();
      await SmartATSScoring.initialize();
      const analysis = await SmartATSScoring.analyzeResume(
        resumeText,
        role,
        industry,
        experienceLevel
      );
      
      console.log('Analysis completed:', analysis);
      setAnalysisResult(analysis);
      setCurrentStep('results');
    } catch (err: any) {
      console.error('Analysis error:', err);
      setError('Analysis failed: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  // Analyze resume using O*NET database
  const performONetAnalysis = async () => {
    // Check if we have either file or text content
    if (!resumeText.trim() && !file) {
      setError('Please upload a resume file or paste resume content first.');
      return;
    }
    
    if (!customRole.trim()) {
      setError('Please provide a custom role.');
      return;
    }
    
    if (!industry) {
      setError('Please select an industry.');
      return;
    }
    
    setOnetLoading(true);
    setError(null);
    
    try {
      console.log('Starting O*NET analysis with:', { resumeText, customRole, industry, experienceLevel });
      
      const result = await analyzeResumeWithONet(
        resumeText,
        customRole,
        industry,
        experienceLevel
      );
      
      console.log('O*NET analysis completed:', result);
      setOnetAnalysis(result);
      setCurrentStep('results');
    } catch (err: any) {
      console.error('O*NET analysis error:', err);
      setError('O*NET analysis failed: ' + err.message);
    } finally {
      setOnetLoading(false);
    }
  };

  const resetAnalysis = () => {
    setFile(null);
    setResumeText('');
    setAnalysisResult(null);
    setOnetAnalysis(null);
    setError(null);
    setIndustry('');
    setExperienceLevel('');
    setRole('');
    setRoleSearchTerm('');
    setCustomRole('');
    setShowRoleSuggestions(false);
    setCurrentStep('context');
  };

  const handleFeedbackSubmit = () => {
    // Create feedback object with timestamp and metadata
    const feedback = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      type: feedbackType,
      message: feedbackMessage,
      email: feedbackEmail,
      userAgent: navigator.userAgent,
      page: 'resume-analyzer',
      version: '1.0.0'
    };

    // Store in localStorage for MVP (later can be sent to database/API)
    try {
      const existingFeedback = JSON.parse(localStorage.getItem('debx-feedback') || '[]');
      existingFeedback.push(feedback);
      localStorage.setItem('debx-feedback', JSON.stringify(existingFeedback));
      
      // Log for development (remove in production)
      console.log('Feedback stored successfully:', feedback);
      console.log('Total feedback submissions:', existingFeedback.length);
      
      // Show success message
      setFeedbackSubmitted(true);
      
      // Reset form
      setFeedbackType('');
      setFeedbackMessage('');
      setFeedbackEmail('');
      
      // Auto-hide success message after 5 seconds
      setTimeout(() => setFeedbackSubmitted(false), 5000);
      
    } catch (error) {
      console.error('Error storing feedback:', error);
      // Fallback: just show success message
      setFeedbackSubmitted(true);
    }
  };

  // Helper function to get user's feedback from localStorage
  const getUserFeedback = () => {
    try {
      const feedback = JSON.parse(localStorage.getItem('debx-feedback') || '[]');
      return feedback.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
    } catch (error) {
      console.error('Error reading feedback:', error);
      return [];
    }
  };

  // Helper function to export feedback data
  const exportFeedbackData = () => {
    try {
      const feedback = getUserFeedback();
      if (feedback.length === 0) {
        alert('No feedback data to export yet.');
        return;
      }
      
      const dataStr = JSON.stringify(feedback, null, 2);
      const dataBlob = new Blob([dataStr], { type: 'application/json' });
      const url = URL.createObjectURL(dataBlob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `debx-feedback-${new Date().toISOString().split('T')[0]}.json`;
      link.click();
      URL.revokeObjectURL(url);
      
      console.log('Feedback data exported successfully');
    } catch (error) {
      console.error('Error exporting feedback:', error);
      alert('Error exporting feedback data. Please try again.');
    }
  };

  const renderContextStep = () => (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
        DebX ATS Analyzer
      </h1>
      
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Step 1: Select Context</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Industry
            </label>
            <select
              value={industry}
              onChange={(e) => setIndustry(e.target.value)}
                              className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-300 bg-white/80 backdrop-blur-sm transition-all duration-200"
            >
              <option value="">Select Industry</option>
              {INDUSTRIES.map((ind) => (
                <option key={ind} value={ind}>{ind}</option>
              ))}
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Role
            </label>
            <div className="relative role-selection">
              <input
                type="text"
                value={roleSearchTerm}
                onChange={(e) => {
                  setRoleSearchTerm(e.target.value);
                  setShowRoleSuggestions(true);
                  if (!e.target.value.trim()) {
                    setRole('');
                  }
                }}
                onFocus={() => setShowRoleSuggestions(true)}
                placeholder="Search or type a role..."
                className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-300 bg-white/80 backdrop-blur-sm transition-all duration-200"
              />
              
              {showRoleSuggestions && filteredRoles.length > 0 && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-auto">
                  {filteredRoles.slice(0, 10).map((roleOption) => (
                    <div
                      key={roleOption}
                      className="px-3 py-2 hover:bg-gray-100 cursor-pointer border-b border-gray-100 last:border-b-0"
                      onClick={() => handleRoleSelect(roleOption)}
                    >
                      {roleOption}
                    </div>
                  ))}
                  {filteredRoles.length > 10 && (
                    <div className="px-3 py-2 text-sm text-gray-500 bg-gray-50">
                      +{filteredRoles.length - 10} more roles...
                    </div>
                  )}
                </div>
              )}
              
              {roleSearchTerm && !filteredRoles.some(r => r.toLowerCase() === roleSearchTerm.toLowerCase()) && (
                <div className="mt-2 text-sm text-gray-600">
                  <p>Role not found? You can use a custom role:</p>
                  <input
                    type="text"
                    value={customRole}
                    onChange={(e) => handleCustomRoleChange(e.target.value)}
                    placeholder="Enter custom role..."
                    className="mt-1 w-full p-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>
              )}
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Experience Level
            </label>
            <select
              value={experienceLevel}
              onChange={(e) => setExperienceLevel(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/80 backdrop-blur-sm"
            >
              <option value="">Select Experience Level</option>
              <option value="executive">Entry Level</option>
              <option value="senior">Mid Level</option>
              <option value="mid">Senior Level</option>
              <option value="entry">Executive Level</option>
              <option value="student/fresher">Student/Fresher</option>
            </select>
          </div>
        </div>
        
        <button
          onClick={() => setCurrentStep('upload')}
          disabled={!industry || !role || !experienceLevel}
                      className="mt-6 w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-6 rounded-xl hover:from-purple-700 hover:to-pink-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-300 font-semibold shadow-lg hover:shadow-xl"
        >
          Continue to Upload
        </button>
      </div>
    </div>
  );

  const renderUploadStep = () => (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
        DebX ATS Analyzer
      </h1>
      
      <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Step 2: Upload Resume</h2>
        
        <div className="text-center">
          <div
            className={`border-2 border-dashed rounded-lg p-8 ${
              isDragOver ? 'border-blue-500 bg-blue-50' : 'border-gray-300'
            }`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <input
              type="file"
              accept=".pdf,.doc,.docx,.txt"
              onChange={handleFileChange}
              className="hidden"
              id="file-upload"
            />
            <label htmlFor="file-upload" className="cursor-pointer">
              <div className="text-gray-600">
                <svg className="mx-auto h-12 w-12 mb-4" stroke="currentColor" fill="none" viewBox="0 0 48 48">
                  <path d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
                <p className="text-lg">Drag and drop your resume here, or click to browse</p>
                <p className="text-sm text-gray-500 mt-2">Supports PDF, DOC, DOCX, and TXT files (max 10MB)</p>
              </div>
            </label>
          </div>
        </div>
        
        {file && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-md">
            <p className="text-green-800">
              <strong>File uploaded:</strong> {file.name}
            </p>
            <button
              onClick={analyzeResume}
              className="mt-2 bg-green-600 text-white py-2 px-4 rounded-md hover:bg-green-700 transition-colors"
            >
              Analyze Resume
            </button>
          </div>
        )}
        
        <div className="mt-6 flex gap-4">
          <button
            onClick={() => setCurrentStep('context')}
            className="bg-gray-500 text-white py-2 px-4 rounded-md hover:bg-gray-600 transition-colors"
          >
            Back
          </button>
        </div>
      </div>
    </div>
  );



  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-xl text-gray-600">Analyzing your resume...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="bg-white rounded-lg shadow-lg p-8 max-w-md mx-auto text-center">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h2 className="text-xl font-semibold mb-4">Error</h2>
          <p className="text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => setError(null)}
            className="bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-purple-50 to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm shadow-lg border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-3 sm:px-4 lg:px-6 py-3 sm:py-4 lg:py-6">
          <div className="flex items-center justify-between">
            {/* Left Side - Branding */}
            <div className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4">
              {/* Logo - Responsive sizing */}
              <div className="w-10 h-10 sm:w-12 sm:h-12 lg:w-16 lg:h-16 bg-gradient-to-br from-purple-600 via-pink-600 to-indigo-600 rounded-xl sm:rounded-2xl flex items-center justify-center shadow-xl">
                <span className="text-white font-bold text-sm sm:text-lg lg:text-2xl">DX</span>
              </div>
              {/* Brand Name & Tagline - Responsive typography */}
              <div>
                <h1 className="text-lg sm:text-xl lg:text-2xl xl:text-3xl 2xl:text-4xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 bg-clip-text text-transparent">
                  DebX
                </h1>
                <p className="text-xs sm:text-sm lg:text-base text-slate-500 leading-tight">
                  Powered by Ivylead • AI-Powered Career Tools
                </p>
              </div>
            </div>
            
            {/* Right Side - Navigation & CTA - Responsive sizing */}
            <div className="flex items-center space-x-2 sm:space-x-3 lg:space-x-4">
              {/* Features Link - Responsive padding & text */}
              <button className="text-slate-600 hover:text-slate-900 px-2 py-1 sm:px-3 sm:py-2 lg:px-4 lg:py-2 rounded-lg hover:bg-slate-100 transition-colors text-xs sm:text-sm lg:text-base">
                Features
              </button>
              {/* Get Started Button - Responsive padding & text */}
              <button className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-3 py-2 sm:px-4 sm:py-2 lg:px-6 lg:py-3 rounded-lg sm:rounded-xl hover:from-purple-700 hover:to-indigo-700 transition-all duration-300 shadow-lg hover:shadow-xl text-xs sm:text-sm lg:text-base font-medium">
                Get Started
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8 lg:gap-12 items-start">
          
          {/* Left Side - Marketing/Info Section - Second on Mobile, First on Desktop */}
          <div className="order-2 lg:order-1 space-y-6 sm:space-y-8 lg:space-y-10">
            <div>
              <h2 className="text-3xl sm:text-4xl lg:text-6xl font-bold text-slate-800 leading-tight">
                Transform your resume with{' '}
                <span className="bg-gradient-to-r from-purple-600 via-pink-600 to-indigo-600 bg-clip-text text-transparent">
                  DebX precision.
                </span>
              </h2>
              <p className="text-lg sm:text-xl text-slate-600 mt-6 sm:mt-8 leading-relaxed">
                DebX's cutting-edge AI powers comprehensive career tools - from ATS optimization 
                to resume design and LinkedIn analysis. Built on 4000+ industry keywords 
                with unlimited role support via O*NET database integration.
              </p>
            </div>

            {/* Key Statistics */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 sm:gap-8">
              <div className="text-center p-4 sm:p-6 bg-white/60 backdrop-blur-sm rounded-2xl border border-white/20">
                <div className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">3+</div>
                <div className="text-xs sm:text-sm text-slate-600 font-medium">Career Tools</div>
              </div>
              <div className="text-center p-4 sm:p-6 bg-white/60 backdrop-blur-sm rounded-2xl border border-white/20">
                <div className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-pink-600 to-indigo-600 bg-clip-text text-transparent">∞</div>
                <div className="text-xs sm:text-sm text-slate-600 font-medium">Roles via O*NET</div>
              </div>
              <div className="text-center p-4 sm:p-6 bg-white/60 backdrop-blur-sm rounded-2xl border border-white/20">
                <div className="text-2xl sm:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">35+</div>
                <div className="text-xs sm:text-sm text-slate-600 font-medium">Tech Roles</div>
              </div>
            </div>

            {/* Call to Action */}
            <div className="bg-gradient-to-br from-purple-50 to-indigo-50 rounded-2xl p-8 shadow-xl border border-purple-100">
              <div className="flex items-center space-x-4 mb-6">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center shadow-lg">
                  <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <h3 className="text-xl font-bold text-slate-800">Instant Analysis</h3>
              </div>
                              <p className="text-slate-700 mb-6 text-lg">
                Experience the power of AI-driven career optimization. From ATS analysis 
                to resume design and LinkedIn insights - all in one platform. Now with 35+ specialized tech roles!
              </p>
              <button className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 px-8 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 font-semibold text-lg shadow-lg hover:shadow-xl">
                Get Started with DebX
              </button>
            </div>
          </div>

          {/* Right Side - Interactive Tool Card - First on Mobile, Second on Desktop */}
          <div className="order-1 lg:order-2 bg-white/90 backdrop-blur-sm rounded-2xl sm:rounded-3xl shadow-2xl border border-white/20 p-4 sm:p-6 lg:p-8">
            {/* Mobile-First Header - Only visible on small screens */}
            <div className="lg:hidden text-center mb-6">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-3">
                Ready to analyze your resume?
              </h2>
              <p className="text-slate-600 text-sm sm:text-base mb-4">
                Get instant insights into your ATS optimization, content quality, and industry fit
              </p>
              <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto shadow-lg">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            {/* Action Tabs */}
            <div className="flex flex-col sm:flex-row space-y-3 sm:space-y-0 sm:space-x-3 mb-6 sm:mb-8">
              <button 
                onClick={() => setCurrentTab('analyze')}
                className={`flex-1 py-4 px-6 rounded-2xl font-semibold flex items-center justify-center space-x-3 shadow-lg transition-all duration-300 ${
                  currentTab === 'analyze' 
                    ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                </svg>
                <span>Analyze</span>
              </button>

              <button 
                onClick={() => setCurrentTab('keywords')}
                className={`flex-1 py-4 px-6 rounded-2xl font-semibold flex items-center justify-center space-x-3 shadow-lg transition-all duration-300 ${
                  currentTab === 'keywords' 
                    ? 'bg-gradient-to-r from-indigo-500 to-purple-500 text-white' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                </svg>
                <span>Keywords</span>
              </button>
            </div>

            {/* Tab Content - Form gets replaced by Results */}
            {currentTab === 'analyze' && !analysisResult && (
              <>
                {/* Context Selection */}
                <div className="space-y-6 mb-8">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">Industry</label>
                  <select 
                    value={industry} 
                    onChange={(e) => setIndustry(e.target.value)}
                    className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-300 bg-white/80 backdrop-blur-sm transition-all duration-200"
                  >
                    <option value="">Select Industry</option>
                    {INDUSTRIES.map((ind) => (
                      <option key={ind} value={ind}>{ind}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-3">Experience</label>
                  <select
                    value={experienceLevel}
                    onChange={(e) => setExperienceLevel(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/80 backdrop-blur-sm"
                  >
                    <option value="">Select Experience Level</option>
                    <option value="executive">Entry Level</option>
                    <option value="senior">Mid Level</option>
                    <option value="mid">Senior Level</option>
                    <option value="entry">Executive Level</option>
                    <option value="student/fresher">Student/Fresher</option>
                  </select>
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-3">Role</label>
                <div className="relative role-selection">
                  <input
                    type="text"
                    placeholder="Search or type a role..."
                    value={roleSearchTerm}
                    onChange={(e) => setRoleSearchTerm(e.target.value)}
                    onFocus={() => setShowRoleSuggestions(true)}
                    className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-300 bg-white/80 backdrop-blur-sm transition-all duration-200"
                  />
                  {showRoleSuggestions && filteredRoles.length > 0 && (
                    <div className="absolute z-10 w-full mt-2 bg-white/95 backdrop-blur-sm border border-slate-200 rounded-2xl shadow-2xl max-h-60 overflow-y-auto">
                      {filteredRoles.map((role) => (
                        <button
                          key={role}
                          onClick={() => handleRoleSelect(role)}
                          className="w-full text-left px-6 py-3 hover:bg-purple-50 focus:bg-purple-50 focus:outline-none transition-colors duration-200 rounded-xl mx-2 my-1"
                        >
                          {role}
                        </button>
                      ))}
                    </div>
                  )}
                  
                  {/* Custom Role Input - Shows when "Other" is selected */}
                  {role === 'Other' && (
                    <div className="mt-4">
                      <label className="block text-sm font-semibold text-slate-700 mb-2">Custom Role</label>
                      <input
                        type="text"
                        placeholder="Type your specific role (e.g., AI Ethics Officer, Quantum Computing Specialist)"
                        value={customRole}
                        onChange={(e) => setCustomRole(e.target.value)}
                        className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-300 bg-white/80 backdrop-blur-sm transition-all duration-200"
                      />
                      <p className="text-xs text-slate-500 mt-2">
                        💡 We'll use O*NET database to find relevant keywords for your custom role
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Resume Input Area */}
            <div className="mb-8">
              <label className="block text-sm font-semibold text-slate-700 mb-3">Resume Content</label>
              
              {/* File Upload Area */}
              <div className="mb-4">
                <div
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                  className={`border-2 border-dashed rounded-2xl p-8 text-center transition-all duration-200 ${
                    isDragOver 
                      ? 'border-purple-400 bg-purple-50' 
                      : 'border-slate-200 hover:border-purple-300 hover:bg-slate-50'
                  }`}
                >
                  <div className="flex flex-col items-center space-y-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-100 to-pink-100 rounded-2xl flex items-center justify-center">
                      <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                      </svg>
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-slate-700">
                        {file ? `File uploaded: ${file.name}` : 'Drop your resume here or click to browse'}
                      </p>
                      <p className="text-sm text-slate-500 mt-1">
                        Supports PDF, DOC, DOCX, TXT (Max 10MB)
                      </p>
                    </div>
                    <input
                      type="file"
                      accept=".pdf,.doc,.docx,.txt"
                      onChange={handleFileChange}
                      className="hidden"
                      id="file-upload"
                    />
                    <label
                      htmlFor="file-upload"
                      className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 font-semibold cursor-pointer shadow-lg hover:shadow-xl"
                    >
                      Choose File
                    </label>
                  </div>
                </div>
              </div>

              {/* Text Input */}
              <div>
                <p className="text-sm text-slate-600 mb-3 font-medium">Or paste your resume content directly:</p>
                <textarea
                  placeholder="Paste your resume content here..."
                  value={resumeText}
                  onChange={(e) => setResumeText(e.target.value)}
                  className="w-full h-32 p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-300 bg-white/80 backdrop-blur-sm transition-all duration-200"
                />
                <div className="flex justify-between items-center mt-2">
                  <span className="text-sm text-slate-500 font-medium">{resumeText.length}/20,000 characters</span>
                  {file && (
                    <span className="text-sm text-green-600 font-medium">✓ File uploaded successfully</span>
                  )}
                </div>
              </div>
            </div>

            {/* Quick Role Selection */}
            <div className="mb-8">
              <p className="text-sm text-slate-600 mb-4 font-medium">Quick role selection:</p>
              <div className="flex flex-wrap gap-3">
                {['Software Engineer', 'Data Scientist', 'Security Engineer', 'Other'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => setRole(tag)}
                    className="px-4 py-2 bg-gradient-to-r from-purple-50 to-pink-50 text-slate-700 rounded-xl text-sm hover:from-purple-100 hover:to-pink-100 transition-all duration-200 border border-purple-100 hover:border-purple-200 font-medium"
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <div className="mt-3 text-xs text-slate-500">
                💡 <strong>Tip:</strong> Select "Other" or type any custom role to use O*NET database for analysis
              </div>
            </div>

            {/* Error Display */}
            {error && (
              <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
                <div className="flex items-center space-x-3">
                  <svg className="w-5 h-5 text-red-600 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <div className="flex-1">
                    <p className="text-red-800 font-medium">{error}</p>
                  </div>
                  <button
                    onClick={() => setError(null)}
                    className="text-red-600 hover:text-red-800 transition-colors"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                </div>
              </div>
            )}

            {/* Loading State */}
            {loading && (
              <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-xl">
                <div className="flex items-center space-x-3">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                  <p className="text-blue-800 font-medium">Analyzing your resume...</p>
                </div>
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex space-x-4">
              <button 
                onClick={role === 'Other' ? performONetAnalysis : analyzeResume}
                disabled={loading || (!resumeText.trim() && !file) || !role || !industry || (role === 'Other' && !customRole.trim())}
                className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-4 px-8 rounded-2xl hover:from-purple-700 hover:to-pink-700 disabled:from-slate-400 disabled:to-slate-500 disabled:cursor-not-allowed transition-all duration-300 font-semibold text-lg flex items-center justify-center space-x-3 shadow-lg hover:shadow-xl"
              >
                {loading ? (
                  <>
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                    <span>Analyzing...</span>
                  </>
                ) : (
                  <>
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span>{role === 'Other' ? 'Analyze Custom Role' : 'Analyze Resume'}</span>
                  </>
                )}
              </button>
              <button 
                disabled={loading}
                className="px-8 py-4 border-2 border-slate-200 text-slate-700 rounded-2xl hover:bg-slate-50 hover:border-slate-300 transition-all duration-300 font-semibold text-lg disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Upgrade
              </button>
            </div>

            {/* Quick Feedback Link */}
            <div className="text-center mt-4">
              <button
                onClick={() => setShowQuickFeedback(true)}
                className="text-slate-600 hover:text-slate-800 text-sm underline hover:no-underline transition-colors"
              >
                Missing your role? Give us feedback! 💡
              </button>
            </div>
              </>
            )}

            {/* Results Section - Replaces the form completely */}
            {currentTab === 'analyze' && analysisResult && (
              <div className="space-y-8">
                {/* Overall Score */}
                <div className="text-center">
                  <div className="text-5xl sm:text-6xl lg:text-7xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-4">
                    {analysisResult.overallScore}/100
                  </div>
                  <div className="text-xl sm:text-2xl text-slate-700 font-semibold mb-2">Overall Resume Score</div>
                  <div className="text-sm text-slate-500">Based on 5-factor comprehensive analysis</div>
                </div>

                {/* Three Donut Charts */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                  {/* ATS Score Donut */}
                  <div className="text-center">
                    <div className="relative w-24 h-24 mx-auto mb-4">
                      <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 36 36">
                        <path
                          d="M18 2.0845
                            a 15.9155 15.9155 0 0 1 0 31.831
                            a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="#e5e7eb"
                          strokeWidth="3"
                        />
                        <path
                          d="M18 2.0845
                            a 15.9155 15.9155 0 0 1 0 31.831
                            a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="#8b5cf6"
                          strokeWidth="3"
                          strokeDasharray={`${(analysisResult.keywordScore / 100) * 100}, 100`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-2xl font-bold text-purple-600">{analysisResult.keywordScore}</span>
                      </div>
                    </div>
                    <div className="text-lg font-semibold text-slate-800 mb-1">ATS Score</div>
                    <div className="text-sm text-slate-600">Keyword optimization</div>
                  </div>

                  {/* Content Quality Donut */}
                  <div className="text-center">
                    <div className="relative w-24 h-24 mx-auto mb-4">
                      <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 36 36">
                        <path
                          d="M18 2.0845
                            a 15.9155 15.9155 0 0 1 0 31.831
                            a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="#e5e7eb"
                          strokeWidth="3"
                        />
                        <path
                          d="M18 2.0845
                            a 15.9155 15.9155 0 0 1 0 31.831
                            a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="#ec4899"
                          strokeWidth="3"
                          strokeDasharray={`${(analysisResult.contentScore / 100) * 100}, 100`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-2xl font-bold text-pink-600">{analysisResult.contentScore}</span>
                      </div>
                    </div>
                    <div className="text-lg font-semibold text-slate-800 mb-1">Content Quality</div>
                    <div className="text-sm text-slate-600">Grammar & achievements</div>
                  </div>

                  {/* Industry Fit Donut */}
                  <div className="text-center">
                    <div className="relative w-24 h-24 mx-auto mb-4">
                      <svg className="w-24 h-24 transform -rotate-90" viewBox="0 0 36 36">
                        <path
                          d="M18 2.0845
                            a 15.9155 15.9155 0 0 1 0 31.831
                            a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="#e5e7eb"
                          strokeWidth="3"
                        />
                        <path
                          d="M18 2.0845
                            a 15.9155 15.9155 0 0 1 0 31.831
                            a 15.9155 15.9155 0 0 1 0 -31.831"
                          fill="none"
                          stroke="#06b6d4"
                          strokeWidth="3"
                          strokeDasharray={`${(analysisResult.industryFitScore / 100) * 100}, 100`}
                          strokeLinecap="round"
                        />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-2xl font-bold text-cyan-600">{analysisResult.industryFitScore}</span>
                      </div>
                    </div>
                    <div className="text-lg font-semibold text-slate-800 mb-1">Industry Fit</div>
                    <div className="text-sm text-slate-600">Role alignment</div>
                  </div>
                </div>

                {/* Analyze Another Resume Button */}
                <div className="text-center pt-4">
                  <button
                    onClick={() => {
                      setAnalysisResult(null);
                      setResumeText('');
                      setFile(null);
                      setRole('');
                      setRoleSearchTerm('');
                      setCustomRole('');
                    }}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 px-6 rounded-xl hover:from-purple-700 hover:to-pink-700 transition-all duration-300 font-semibold shadow-lg hover:shadow-xl"
                  >
                    Analyze Another Resume
                  </button>
                </div>

                {/* User Feedback System - MVP Feature */}
                <div className="mt-8 p-6 bg-gradient-to-r from-slate-50 to-slate-100 rounded-2xl border border-slate-200">
                  <div className="text-center mb-6">
                    <h3 className="text-xl font-semibold text-slate-800 mb-2">Help Us Improve! 🚀</h3>
                    <p className="text-slate-600">Your feedback helps us add missing roles and improve scoring accuracy</p>
                  </div>
                  
                  <div className="space-y-4">
                    {/* Feedback Type Selection */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">What would you like to tell us?</label>
                      <select 
                        value={feedbackType} 
                        onChange={(e) => setFeedbackType(e.target.value)}
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/80 backdrop-blur-sm"
                      >
                        <option value="">Select feedback type</option>
                        <option value="missing-role">Missing Role/Job Title</option>
                        <option value="scoring-issue">Scoring seems incorrect</option>
                        <option value="keyword-suggestion">Keyword suggestions</option>
                        <option value="feature-request">Feature request</option>
                        <option value="bug-report">Bug report</option>
                        <option value="other">Other</option>
                      </select>
                    </div>

                    {/* Feedback Message */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Your feedback</label>
                      <textarea
                        value={feedbackMessage}
                        onChange={(e) => setFeedbackMessage(e.target.value)}
                        placeholder="Tell us what you need... (e.g., 'Need role: AI Research Scientist' or 'Scoring seems too low for my experience')"
                        rows={4}
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/80 backdrop-blur-sm resize-none"
                      />
                    </div>

                    {/* Contact Info (Optional) */}
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Contact info (optional)</label>
                      <input
                        type="email"
                        value={feedbackEmail}
                        onChange={(e) => setFeedbackEmail(e.target.value)}
                        placeholder="your.email@example.com"
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/80 backdrop-blur-sm"
                      />
                      <p className="text-xs text-slate-500 mt-1">We'll notify you when we add your requested role</p>
                    </div>

                    {/* Submit Button */}
                    <div className="text-center pt-2">
                      <button
                        onClick={handleFeedbackSubmit}
                        disabled={!feedbackType || !feedbackMessage.trim()}
                        className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-8 rounded-xl hover:from-indigo-700 hover:to-purple-700 disabled:from-slate-400 disabled:to-slate-500 disabled:cursor-not-allowed transition-all duration-300 font-semibold shadow-lg hover:shadow-xl"
                      >
                        Submit Feedback
                      </button>
                    </div>

                    {/* Success Message */}
                    {feedbackSubmitted && (
                      <div className="text-center p-4 bg-green-50 border border-green-200 rounded-xl">
                        <p className="text-green-800 font-medium">🎉 Thank you for your feedback!</p>
                        <p className="text-green-600 text-sm">We'll use this to improve DebX and add missing roles.</p>
                      </div>
                    )}

                    {/* Feedback Dashboard - Show User's Submissions */}
                    <div className="mt-6 p-4 bg-slate-50 rounded-xl border border-slate-200">
                      <div className="flex items-center justify-between mb-4">
                        <h4 className="text-lg font-semibold text-slate-800">Your Feedback History</h4>
                        <button
                          onClick={() => exportFeedbackData()}
                          className="text-sm text-indigo-600 hover:text-indigo-800 underline"
                        >
                          Export Data
                        </button>
                      </div>
                      
                      <div className="space-y-3 max-h-40 overflow-y-auto">
                        {getUserFeedback().map((feedback: any, index: number) => (
                          <div key={feedback.id} className="p-3 bg-white rounded-lg border border-slate-200">
                            <div className="flex items-start justify-between">
                              <div className="flex-1">
                                <div className="flex items-center space-x-2 mb-1">
                                  <span className="text-xs px-2 py-1 bg-purple-100 text-purple-800 rounded-full">
                                    {feedback.type}
                                  </span>
                                  <span className="text-xs text-slate-500">
                                    {new Date(feedback.timestamp).toLocaleDateString()}
                                  </span>
                                </div>
                                <p className="text-sm text-slate-700">{feedback.message}</p>
                                {feedback.email && (
                                  <p className="text-xs text-slate-500 mt-1">📧 {feedback.email}</p>
                                )}
                              </div>
                            </div>
                          </div>
                        ))}
                        
                        {getUserFeedback().length === 0 && (
                          <p className="text-sm text-slate-500 text-center py-4">
                            No feedback submitted yet. Be the first to help us improve! 🚀
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Custom Role Tab */}
            {currentTab === 'custom-role' && (
              <div className="space-y-6">
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-gradient-to-br from-pink-100 to-rose-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <svg className="w-10 h-10 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-4">Custom Role Analysis</h3>
                  <p className="text-slate-600 mb-8 max-w-md mx-auto">
                    Type any role not in our predefined list and we'll use the O*NET database for comprehensive analysis.
                  </p>
                  
                  <div className="max-w-md mx-auto space-y-6">
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-3">Industry</label>
                      <select 
                        value={industry} 
                        onChange={(e) => setIndustry(e.target.value)}
                        className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-300 bg-white/80 backdrop-blur-sm transition-all duration-200"
                      >
                        <option value="">Select Industry</option>
                        {INDUSTRIES.map((ind) => (
                          <option key={ind} value={ind}>{ind}</option>
                        ))}
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-3">Experience Level</label>
                      <select
                        value={experienceLevel}
                        onChange={(e) => setExperienceLevel(e.target.value)}
                        className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white/80 backdrop-blur-sm"
                      >
                        <option value="">Select Experience Level</option>
                        <option value="executive">Entry Level</option>
                        <option value="senior">Mid Level</option>
                        <option value="mid">Senior Level</option>
                        <option value="entry">Executive Level</option>
                        <option value="student/fresher">Student/Fresher</option>
                      </select>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-3">Custom Role</label>
                      <input
                        type="text"
                        placeholder="e.g., Quantum Security Engineer, Digital Forensics Analyst..."
                        value={customRole}
                        onChange={(e) => handleCustomRoleChange(e.target.value)}
                        className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-300 bg-white/80 backdrop-blur-sm transition-all duration-200"
                      />
                      <p className="text-xs text-slate-500 mt-2">
                        💡 This role will be analyzed using O*NET database for industry-standard keywords
                      </p>
                    </div>
                    
                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-3">Resume Content</label>
                      
                      {/* File Upload Area */}
                      <div className="mb-4">
                        <div
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          className={`border-2 border-dashed rounded-2xl p-6 text-center transition-all duration-200 ${
                            isDragOver 
                              ? 'border-pink-400 bg-pink-50' 
                              : 'border-slate-200 hover:border-pink-300 hover:bg-slate-50'
                          }`}
                        >
                          <div className="flex flex-col items-center space-y-3">
                            <div className="w-12 h-12 bg-gradient-to-br from-pink-100 to-rose-100 rounded-2xl flex items-center justify-center">
                              <svg className="w-6 h-6 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                              </svg>
                            </div>
                            <div>
                              <p className="text-base font-semibold text-slate-700">
                                {file ? `File uploaded: ${file.name}` : 'Drop your resume here or click to browse'}
                              </p>
                              <p className="text-sm text-slate-500 mt-1">
                                Supports PDF, DOC, DOCX, TXT (Max 10MB)
                              </p>
                            </div>
                            <input
                              type="file"
                              accept=".pdf,.doc,.docx,.txt"
                              onChange={handleFileChange}
                              className="hidden"
                              id="file-upload-custom"
                            />
                            <label htmlFor="file-upload-custom" className="cursor-pointer">
                              <button className="px-4 py-2 bg-gradient-to-r from-pink-500 to-rose-500 text-white rounded-xl hover:from-pink-600 hover:to-rose-600 transition-all duration-200 font-medium">
                                Choose File
                              </button>
                            </label>
                          </div>
                        </div>
                      </div>

                      {/* Or paste content manually */}
                      <div className="text-center mb-3">
                        <span className="text-sm text-slate-500">— OR —</span>
                      </div>
                      
                      <textarea
                        placeholder="Paste your resume content here..."
                        value={resumeText}
                        onChange={(e) => setResumeText(e.target.value)}
                        rows={6}
                        className="w-full p-4 border border-slate-200 rounded-xl focus:ring-2 focus:ring-pink-500 focus:border-pink-300 bg-white/80 backdrop-blur-sm transition-all duration-200 resize-none"
                      />
                      <p className="text-xs text-slate-500 mt-2">
                        💡 You can either upload a file or paste content directly
                      </p>
                    </div>
                    
                    <button 
                      onClick={performONetAnalysis}
                      disabled={onetLoading || (!resumeText.trim() && !file) || !customRole.trim() || !industry}
                      className="w-full bg-gradient-to-r from-pink-500 to-rose-500 text-white py-4 px-8 rounded-2xl hover:from-pink-600 hover:to-rose-600 disabled:from-slate-400 disabled:to-slate-500 disabled:cursor-not-allowed transition-all duration-300 font-semibold text-lg flex items-center justify-center space-x-3 shadow-lg hover:shadow-xl"
                    >
                      {onetLoading ? (
                        <>
                          <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                          <span>Analyzing with O*NET...</span>
                        </>
                      ) : (
                        <>
                          <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                          </svg>
                          <span>Analyze Custom Role</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Keywords Tab */}
            {currentTab === 'keywords' && (
              <div className="space-y-6">
                <div className="text-center py-12">
                  <div className="w-20 h-20 bg-gradient-to-br from-indigo-100 to-purple-100 rounded-3xl flex items-center justify-center mx-auto mb-6">
                    <svg className="w-10 h-10 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" />
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold text-slate-800 mb-4">DebX Keyword Database</h3>
                  <p className="text-slate-600 mb-8 max-w-md mx-auto">
                    Explore our comprehensive keyword database for different roles and industries.
                  </p>
                  
                  <div className="max-w-2xl mx-auto">
                    <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl p-8 border border-indigo-100">
                      <h4 className="text-lg font-semibold text-slate-800 mb-4">Available Keywords</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <h5 className="font-semibold text-indigo-700 mb-2">Technical Skills</h5>
                          <ul className="space-y-1 text-slate-600">
                            <li>• Programming Languages</li>
                            <li>• Frameworks & Libraries</li>
                            <li>• Cloud Platforms</li>
                            <li>• Database Technologies</li>
                            <li>• DevOps Tools</li>
                          </ul>
                        </div>
                        <div>
                          <h5 className="font-semibold text-indigo-700 mb-2">Soft Skills</h5>
                          <ul className="space-y-1 text-slate-600">
                            <li>• Leadership & Management</li>
                            <li>• Communication</li>
                            <li>• Problem Solving</li>
                            <li>• Team Collaboration</li>
                            <li>• Project Management</li>
                          </ul>
                        </div>
                      </div>
                      <p className="text-xs text-slate-500 mt-4 text-center">
                                                  💡 DebX database includes 5,990+ unique tech keywords across 36 specialized roles
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>



        {/* O*NET Analysis Results */}
        {onetAnalysis && (
          <div className="mt-12 bg-gradient-to-r from-pink-50 to-rose-50 rounded-2xl shadow-xl border border-pink-200 p-6 sm:p-8">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 bg-gradient-to-br from-pink-500 to-rose-500 rounded-2xl flex items-center justify-center">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 100 4m0-4v2m0-6V4" />
                </svg>
              </div>
              <h3 className="text-xl sm:text-2xl font-bold text-gray-900">DebX O*NET Analysis Results</h3>
            </div>
            
            {/* Role Information */}
            <div className="text-center mb-8">
              <div className="text-2xl sm:text-3xl lg:text-4xl font-bold text-pink-600 mb-2">{onetAnalysis.role}</div>
              <div className="text-base sm:text-lg text-gray-600 mb-4">{onetAnalysis.industry} • {onetAnalysis.experienceLevel}</div>
              <div className="text-4xl sm:text-5xl lg:text-6xl font-bold text-pink-600 mb-2">{onetAnalysis.score}/100</div>
              <div className="text-lg sm:text-xl text-gray-600">O*NET Match Score</div>
            </div>

            {/* Keywords Found */}
            <div className="mb-8">
              <h4 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">Keywords Found ({onetAnalysis.keywords.length})</h4>
              <div className="flex flex-wrap gap-2">
                {onetAnalysis.keywords.map((keyword, index) => (
                  <span key={index} className="px-3 py-1 bg-pink-100 text-pink-800 rounded-full text-sm font-medium">
                    {keyword}
                  </span>
                ))}
              </div>
              {onetAnalysis.keywords.length === 0 && (
                <p className="text-gray-500 italic">No specific keywords found. Consider adding more role-specific terms.</p>
              )}
            </div>

            {/* Skills & Tools */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              <div className="bg-white/60 rounded-xl p-4 sm:p-6 border border-pink-200">
                <h5 className="text-base sm:text-lg font-semibold text-gray-900 mb-3">Technical Skills Found</h5>
                <div className="space-y-2">
                  {onetAnalysis.skills.map((skill, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
                      <span className="text-gray-700">{skill}</span>
                    </div>
                  ))}
                  {onetAnalysis.skills.length === 0 && (
                    <p className="text-gray-500 italic">No technical skills found</p>
                  )}
                </div>
              </div>
              
              <div className="bg-white/60 rounded-xl p-4 sm:p-6 border border-pink-200">
                <h5 className="text-base sm:text-lg font-semibold text-gray-900 mb-3">Tools & Technologies</h5>
                <div className="space-y-2">
                  {onetAnalysis.tools.map((tool, index) => (
                    <div key={index} className="flex items-center space-x-2">
                      <div className="w-2 h-2 bg-pink-500 rounded-full"></div>
                      <span className="text-gray-700">{tool}</span>
                    </div>
                  ))}
                  {onetAnalysis.tools.length === 0 && (
                    <p className="text-gray-500 italic">No tools found</p>
                  )}
                </div>
              </div>
            </div>

            {/* Recommendations */}
            {onetAnalysis.recommendations && onetAnalysis.recommendations.length > 0 && (
                              <div className="bg-white/60 rounded-xl p-4 sm:p-6 border border-pink-200">
                  <h4 className="text-base sm:text-lg font-semibold text-gray-900 mb-4">DebX O*NET Recommendations</h4>
                <div className="space-y-3">
                  {onetAnalysis.recommendations.map((rec: string, index: number) => (
                    <div key={index} className="flex items-start space-x-3">
                      <div className="w-2 h-2 bg-pink-500 rounded-full mt-2 flex-shrink-0"></div>
                      <p className="text-gray-700">{rec}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* O*NET Information */}
            <div className="mt-6 text-center">
              <p className="text-sm text-gray-500">
                💡 DebX analysis based on O*NET occupational database standards
              </p>
            </div>
          </div>
        )}

        {/* Quick Feedback Modal */}
        {showQuickFeedback && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-2xl p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-xl font-semibold text-slate-800">Quick Feedback 💡</h3>
                <button
                  onClick={() => setShowQuickFeedback(false)}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">What's missing?</label>
                  <select 
                    value={feedbackType} 
                    onChange={(e) => setFeedbackType(e.target.value)}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  >
                    <option value="">Select feedback type</option>
                    <option value="missing-role">Missing Role/Job Title</option>
                    <option value="scoring-issue">Scoring seems incorrect</option>
                    <option value="keyword-suggestion">Keyword suggestions</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Tell us more</label>
                  <textarea
                    value={feedbackMessage}
                    onChange={(e) => setFeedbackMessage(e.target.value)}
                    placeholder="e.g., 'Need role: AI Research Scientist' or 'Scoring seems too low'"
                    rows={3}
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-700 mb-2">Email (optional)</label>
                  <input
                    type="email"
                    value={feedbackEmail}
                    onChange={(e) => setFeedbackEmail(e.target.value)}
                    placeholder="your.email@example.com"
                    className="w-full px-4 py-3 border border-slate-300 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                  />
                  <p className="text-xs text-slate-500 mt-1">We'll notify you when we add your requested role</p>
                </div>

                <div className="flex space-x-3 pt-2">
                  <button
                    onClick={() => setShowQuickFeedback(false)}
                    className="flex-1 px-4 py-3 border border-slate-300 text-slate-700 rounded-xl hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      handleFeedbackSubmit();
                      setShowQuickFeedback(false);
                    }}
                    disabled={!feedbackType || !feedbackMessage.trim()}
                    className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-3 px-4 rounded-xl hover:from-indigo-700 hover:to-purple-700 disabled:from-slate-400 disabled:to-slate-500 disabled:cursor-not-allowed transition-all duration-300 font-semibold"
                  >
                    Submit
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
