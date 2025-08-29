// DebX Analytics Chrome Extension - Background Service Worker

// Handle extension installation
chrome.runtime.onInstalled.addListener(() => {
    console.log('DebX Analytics extension installed');
    
    // Set default settings
    chrome.storage.local.set({
        'extensionEnabled': true,
        'lastUsedIndustry': '',
        'lastUsedExperience': '',
        'analysisCount': 0
    });
});

// Handle extension icon click
chrome.action.onClicked.addListener((tab) => {
    // This will open the popup automatically due to manifest configuration
    console.log('Extension icon clicked on tab:', tab.id);
});

// Handle messages from popup or content scripts
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
    if (request.action === 'analyzeResume') {
        // Handle resume analysis request
        console.log('Resume analysis requested:', request.data);
        sendResponse({ success: true, message: 'Analysis completed' });
    }
    
    if (request.action === 'updateStats') {
        // Update usage statistics
        chrome.storage.local.get(['analysisCount'], (result) => {
            const newCount = (result.analysisCount || 0) + 1;
            chrome.storage.local.set({ 'analysisCount': newCount });
        });
        sendResponse({ success: true });
    }
    
    return true; // Keep message channel open for async response
});

// Handle storage changes
chrome.storage.onChanged.addListener((changes, namespace) => {
    if (namespace === 'local') {
        console.log('Storage changed:', changes);
    }
});
