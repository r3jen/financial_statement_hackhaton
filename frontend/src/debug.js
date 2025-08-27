// Debug script untuk test API call
const API_BASE_URL = 'http://localhost:8000';

async function debugInsightsAPI() {
    console.log('🔍 Starting debug...');
    
    try {
        // Test health check first
        console.log('Testing health check...');
        const healthResponse = await fetch(`${API_BASE_URL}/health`);
        const healthData = await healthResponse.json();
        console.log('✅ Health check result:', healthData);
        
        // Test insights endpoint
        console.log('Testing insights endpoint...');
        const testData = {
            "analysis_data": [
                {
                    "FINANCIAL HIGHLIGHT": "COGS",
                    "Dec-2021": "141216994835.00",
                    "%": "95.40%",
                    "Dec-2022": "164963822778.00"
                },
                {
                    "FINANCIAL HIGHLIGHT": "Net Profit / (Loss)", 
                    "Dec-2021": "3113971755.00",
                    "%": "2.40%",
                    "Dec-2022": "4149000967.00"
                }
            ]
        };

        console.log('Sending data:', testData);

        const response = await fetch(`${API_BASE_URL}/financial-insights`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(testData)
        });

        console.log('Response status:', response.status);
        console.log('Response headers:', response.headers);

        if (!response.ok) {
            const errorText = await response.text();
            console.error('❌ Error response:', errorText);
            throw new Error(`HTTP ${response.status}: ${errorText}`);
        }

        const data = await response.json();
        console.log('✅ Success response:', data);
        return data;

    } catch (error) {
        console.error('❌ Debug error:', error);
        console.error('Error details:', {
            name: error.name,
            message: error.message,
            stack: error.stack
        });
        throw error;
    }
}

// Export untuk browser console
window.debugInsightsAPI = debugInsightsAPI;
console.log('Debug script loaded. Run debugInsightsAPI() in console to test.');
