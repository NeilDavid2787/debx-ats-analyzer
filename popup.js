// DebX Analytics Chrome Extension - Popup Logic
class DebXPopup {
    constructor() {
        this.currentStep = 'context';
        this.industry = '';
        this.experienceLevel = '';
        this.role = '';
        this.file = null;
        this.analysisResult = null;
        
        this.init();
    }

    init() {
        this.bindEvents();
        this.loadRoles();
    }

    bindEvents() {
        // Industry selection
        document.getElementById('industry-select').addEventListener('change', (e) => {
            this.industry = e.target.value;
            this.updateRoleSection();
            this.checkContinueButton();
        });

        // Experience level selection
        document.getElementById('experience-select').addEventListener('change', (e) => {
            this.experienceLevel = e.target.value;
            this.checkContinueButton();
        });

        // Role input
        const roleInput = document.getElementById('role-input');
        roleInput.addEventListener('input', (e) => {
            this.role = e.target.value;
            this.filterRoles(e.target.value);
            this.checkContinueButton();
        });

        // Continue button
        document.getElementById('continue-btn').addEventListener('click', () => {
            this.showUploadSection();
        });

        // Back button
        document.getElementById('back-btn').addEventListener('click', () => {
            this.showContextSection();
        });

        // File input
        document.getElementById('file-input').addEventListener('change', (e) => {
            this.handleFileSelect(e.target.files[0]);
        });

        // Analyze button
        document.getElementById('analyze-btn').addEventListener('click', () => {
            this.analyzeResume();
        });

        // New analysis button
        document.getElementById('new-analysis-btn').addEventListener('click', () => {
            this.resetToContext();
        });
    }

    loadRoles() {
        // Load roles data from storage or use default
        this.rolesData = {
            'Tech': ['AI/ML Engineer', 'Generative AI Prompt Engineer', 'Site Reliability Engineer (SRE)', 'Full Stack Developer (GenAI-enabled)', 'Cloud Security Architect', 'Blockchain Developer', 'Software Engineer', 'Data Scientist'],
            'Finance': ['Financial Analyst', 'Investment Analyst', 'Finance Manager'],
            'Healthcare': ['Nurse', 'Doctor'],
            'Management': ['Project Manager', 'Operations Manager'],
            'Education': ['Teacher'],
            'Other': ['Marketing Specialist', 'Sales Representative', 'Human Resources', 'Customer Service', 'Administrative Assistant']
        };
    }

    updateRoleSection() {
        const roleSection = document.getElementById('role-section');
        const roleInput = document.getElementById('role-input');
        
        if (this.industry && this.rolesData[this.industry]) {
            roleSection.classList.remove('hidden');
            roleInput.placeholder = `Search ${this.industry} roles...`;
            this.filterRoles('');
        } else {
            roleSection.classList.add('hidden');
            this.role = '';
        }
    }

    filterRoles(searchTerm) {
        if (!this.industry || !this.rolesData[this.industry]) return;

        const suggestions = document.getElementById('role-suggestions');
        const filteredRoles = this.rolesData[this.industry].filter(role =>
            role.toLowerCase().includes(searchTerm.toLowerCase())
        );

        if (filteredRoles.length > 0 && searchTerm) {
            suggestions.innerHTML = filteredRoles.map(role => 
                `<div class="p-2 hover:bg-gray-100 cursor-pointer text-sm" onclick="popup.selectRole('${role}')">${role}</div>`
            ).join('');
            suggestions.classList.remove('hidden');
        } else {
            suggestions.classList.add('hidden');
        }
    }

    selectRole(role) {
        this.role = role;
        document.getElementById('role-input').value = role;
        document.getElementById('role-suggestions').classList.add('hidden');
        this.checkContinueButton();
    }

    checkContinueButton() {
        const continueBtn = document.getElementById('continue-btn');
        if (this.industry && this.experienceLevel && this.role) {
            continueBtn.classList.remove('hidden');
        } else {
            continueBtn.classList.add('hidden');
        }
    }

    showUploadSection() {
        document.getElementById('context-section').classList.add('hidden');
        document.getElementById('upload-section').classList.remove('hidden');
        this.currentStep = 'upload';
    }

    showContextSection() {
        document.getElementById('upload-section').classList.add('hidden');
        document.getElementById('context-section').classList.remove('hidden');
        this.currentStep = 'context';
    }

    handleFileSelect(file) {
        if (!file) return;

        this.file = file;
        document.getElementById('file-name').textContent = file.name;
        document.getElementById('file-info').classList.remove('hidden');
        document.getElementById('analyze-btn').classList.remove('hidden');
    }

    async analyzeResume() {
        if (!this.file) return;

        this.showLoading();
        
        try {
            const text = await this.extractTextFromFile(this.file);
            const result = this.performAnalysis(text);
            
            this.analysisResult = result;
            this.showResults(result);
        } catch (error) {
            console.error('Analysis failed:', error);
            this.showError('Failed to analyze resume. Please try again.');
        }
    }

    async extractTextFromFile(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                if (file.type === 'text/plain') {
                    resolve(e.target.result);
                } else if (file.type === 'application/pdf') {
                    // For PDFs, we'll use a simple text extraction
                    // In a real extension, you'd use PDF.js
                    resolve('PDF content extracted - ' + e.target.result.substring(0, 100));
                } else if (file.type.includes('word')) {
                    // For Word docs, we'll use a simple text extraction
                    resolve('Word document content extracted - ' + e.target.result.substring(0, 100));
                } else {
                    resolve(e.target.result);
                }
            };
            
            reader.onerror = reject;
            
            if (file.type === 'text/plain') {
                reader.readAsText(file);
            } else {
                reader.readAsArrayBuffer(file);
            }
        });
    }

    performAnalysis(text) {
        // Enhanced ATS analysis using our scoring system
        try {
            // Import the enhanced scoring system
            const { EnhancedATSScoring } = await import('./app/utils/enhancedATSScoring.js');
            
            const analysis = EnhancedATSScoring.analyzeResume(
                text,
                this.industry,
                this.role,
                this.experienceLevel
            );
            
            return {
                score: analysis.overallScore,
                wordCount: text.split(/\s+/).length,
                hasContactInfo: analysis.detailedFeedback.structureIssues.includes('Missing contact information') ? false : true,
                hasExperience: analysis.detailedFeedback.structureIssues.includes('Missing experience section') ? false : true,
                hasEducation: analysis.detailedFeedback.structureIssues.includes('Missing education section') ? false : true,
                hasSkills: analysis.detailedFeedback.structureIssues.includes('Missing skills section') ? false : true,
                industry: this.industry,
                role: this.role,
                experienceLevel: this.experienceLevel,
                // Enhanced analysis data
                keywordScore: analysis.keywordScore,
                actionVerbScore: analysis.actionVerbScore,
                structureScore: analysis.structureScore,
                contentScore: analysis.contentScore,
                detailedFeedback: analysis.detailedFeedback,
                roleData: analysis.roleData
            };
        } catch (error) {
            console.error('Enhanced analysis failed, falling back to basic analysis:', error);
            
            // Fallback to basic analysis
            const wordCount = text.split(/\s+/).length;
            const hasContactInfo = /[\w\.-]+@[\w\.-]+\.\w+/.test(text) || /\d{3}[-.]?\d{3}[-.]?\d{4}/.test(text);
            const hasExperience = /\b(experience|work|employment|career)\b/i.test(text);
            const hasEducation = /\b(education|degree|university|college|school)\b/i.test(text);
            const hasSkills = /\b(skills|technologies|tools|languages)\b/i.test(text);
            
            let score = 0;
            if (wordCount > 200) score += 20;
            if (hasContactInfo) score += 20;
            if (hasExperience) score += 20;
            if (hasEducation) score += 20;
            if (hasSkills) score += 20;

            return {
                score: score,
                wordCount: wordCount,
                hasContactInfo: hasContactInfo,
                hasExperience: hasExperience,
                hasEducation: hasEducation,
                hasSkills: hasSkills,
                industry: this.industry,
                role: this.role,
                experienceLevel: this.experienceLevel
            };
        }
    }

    showLoading() {
        document.getElementById('upload-section').classList.add('hidden');
        document.getElementById('loading-section').classList.remove('hidden');
    }

    showResults(result) {
        document.getElementById('loading-section').classList.add('hidden');
        document.getElementById('results-section').classList.remove('hidden');
        
        document.getElementById('score-display').textContent = `${result.score}/100`;
        document.getElementById('score-description').textContent = 
            `Your resume scored ${result.score}/100 for ${result.role} positions in ${result.industry} industry`;
        
        // Display enhanced analysis if available
        if (result.detailedFeedback) {
            this.displayEnhancedResults(result);
        }
    }
    
    displayEnhancedResults(result) {
        const resultsSection = document.getElementById('results-section');
        
        // Create detailed analysis display
        const detailedAnalysis = document.createElement('div');
        detailedAnalysis.className = 'space-y-4 mt-4';
        detailedAnalysis.innerHTML = `
            <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h3 class="font-medium text-gray-800 mb-3">📊 Detailed Analysis</h3>
                
                <!-- Score Breakdown -->
                <div class="grid grid-cols-2 gap-4 mb-4">
                    <div class="text-center">
                        <div class="text-lg font-bold text-blue-600">${result.keywordScore || 0}/100</div>
                        <div class="text-xs text-gray-600">Keywords</div>
                    </div>
                    <div class="text-center">
                        <div class="text-lg font-bold text-green-600">${result.actionVerbScore || 0}/100</div>
                        <div class="text-xs text-gray-600">Action Verbs</div>
                    </div>
                    <div class="text-center">
                        <div class="text-lg font-bold text-purple-600">${result.structureScore || 0}/100</div>
                        <div class="text-xs text-gray-600">Structure</div>
                    </div>
                    <div class="text-center">
                        <div class="text-lg font-bold text-orange-600">${result.contentScore || 0}/100</div>
                        <div class="text-xs text-gray-600">Content</div>
                    </div>
                </div>
                
                <!-- Keyword Matches -->
                ${result.detailedFeedback.keywordMatches.length > 0 ? `
                    <div class="mb-3">
                        <h4 class="text-sm font-medium text-gray-700 mb-2">✅ Keywords Found:</h4>
                        <div class="flex flex-wrap gap-1">
                            ${result.detailedFeedback.keywordMatches.slice(0, 8).map(keyword => 
                                `<span class="px-2 py-1 bg-green-100 text-green-800 text-xs rounded">${keyword}</span>`
                            ).join('')}
                        </div>
                    </div>
                ` : ''}
                
                <!-- Missing Keywords -->
                ${result.detailedFeedback.missingKeywords.length > 0 ? `
                    <div class="mb-3">
                        <h4 class="text-sm font-medium text-gray-700 mb-2">❌ Missing Keywords:</h4>
                        <div class="flex flex-wrap gap-1">
                            ${result.detailedFeedback.missingKeywords.slice(0, 6).map(keyword => 
                                `<span class="px-2 py-1 bg-red-100 text-red-800 text-xs rounded">${keyword}</span>`
                            ).join('')}
                        </div>
                    </div>
                ` : ''}
                
                <!-- Recommendations -->
                ${result.detailedFeedback.recommendations.length > 0 ? `
                    <div class="mb-3">
                        <h4 class="text-sm font-medium text-gray-700 mb-2">💡 Recommendations:</h4>
                        <ul class="text-xs text-gray-600 space-y-1">
                            ${result.detailedFeedback.recommendations.slice(0, 3).map(rec => 
                                `<li class="flex items-start">
                                    <span class="text-blue-500 mr-2">•</span>
                                    ${rec}
                                </li>`
                            ).join('')}
                        </ul>
                    </div>
                ` : ''}
            </div>
        `;
        
        // Insert before the premium features section
        const premiumSection = resultsSection.querySelector('.bg-blue-50');
        if (premiumSection) {
            premiumSection.parentNode.insertBefore(detailedAnalysis, premiumSection);
        }
    }

    showError(message) {
        // Simple error display
        alert(message);
        this.showUploadSection();
    }

    resetToContext() {
        this.industry = '';
        this.experienceLevel = '';
        this.role = '';
        this.file = null;
        this.analysisResult = null;
        
        document.getElementById('industry-select').value = '';
        document.getElementById('experience-select').value = '';
        document.getElementById('role-input').value = '';
        document.getElementById('file-input').value = '';
        
        document.getElementById('results-section').classList.add('hidden');
        document.getElementById('context-section').classList.remove('hidden');
        this.currentStep = 'context';
        
        this.updateRoleSection();
        this.checkContinueButton();
    }
}

// Initialize the popup when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.popup = new DebXPopup();
});
