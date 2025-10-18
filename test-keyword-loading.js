// Test keyword loading directly
console.log('🧪 Testing Keyword Loading...\n');

// Test if we can load the CSV
fetch('/combined_keywords_database.csv')
  .then(response => {
    console.log('📡 Response status:', response.status, response.statusText);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return response.text();
  })
  .then(csvText => {
    console.log('📊 CSV loaded, length:', csvText.length);
    console.log('📊 First 200 chars:', csvText.substring(0, 200));
    
    // Parse CSV
    const lines = csvText.split('\n');
    console.log('📊 Total lines:', lines.length);
    
    // Count keywords by role
    const roleCounts = {};
    for (let i = 1; i < Math.min(100, lines.length); i++) {
      const line = lines[i].trim();
      if (!line) continue;
      
      const parts = line.split(',');
      if (parts.length >= 2) {
        const role = parts[1]?.trim();
        roleCounts[role] = (roleCounts[role] || 0) + 1;
      }
    }
    
    console.log('📊 Sample role distribution:', roleCounts);
    console.log('✅ Keyword loading test completed');
  })
  .catch(error => {
    console.error('❌ Error loading keywords:', error);
  });
