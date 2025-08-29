// DebX Analytics Chrome Extension - Content Script

// Inject a small floating button for quick access
function injectQuickAccessButton() {
    const button = document.createElement('div');
    button.id = 'debx-quick-access';
    button.innerHTML = `
        <div style="
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 50px;
            height: 50px;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            border-radius: 50%;
            cursor: pointer;
            z-index: 10000;
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            font-weight: bold;
            font-size: 18px;
            box-shadow: 0 4px 12px rgba(0,0,0,0.15);
            transition: transform 0.2s;
        " 
        onmouseover="this.style.transform='scale(1.1)'"
        onmouseout="this.style.transform='scale(1)'"
        onclick="window.open('chrome-extension://${chrome.runtime.id}/popup.html', 'debx-popup', 'width=400,height=600')"
        title="DebX Analytics - Resume Optimizer"
        >
            D
        </div>
    `;
    
    document.body.appendChild(button);
}

// Check if we're on a job-related page
function isJobRelatedPage() {
    const url = window.location.href.toLowerCase();
    const jobKeywords = ['job', 'career', 'employment', 'hire', 'recruit', 'apply', 'linkedin', 'indeed', 'glassdoor'];
    
    return jobKeywords.some(keyword => url.includes(keyword)) || 
           document.title.toLowerCase().includes('job') ||
           document.title.toLowerCase().includes('career');
}

// Initialize content script
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}

function init() {
    // Only inject on job-related pages or if explicitly requested
    if (isJobRelatedPage()) {
        injectQuickAccessButton();
    }
    
    // Listen for messages from popup
    chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
        if (request.action === 'getPageInfo') {
            sendResponse({
                url: window.location.href,
                title: document.title,
                isJobPage: isJobRelatedPage()
            });
        }
    });
}
