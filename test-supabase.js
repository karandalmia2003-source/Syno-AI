const SUPABASE_URL = 'https://tjmuhqidrxjjorhelwjf.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRqbXVocWlkcnhqam9yaGVsd2pmIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQyMDM0NDAsImV4cCI6MjA3OTc3OTQ0MH0.2zkTlpCtlUTUdSEB7EVQB6syq9_as2lGW6xwuRPojwM';

async function testConnection() {
    console.log('Testing Supabase connection...');
    try {
        const response = await fetch(
            `${SUPABASE_URL}/rest/v1/app_config?select=elevenlabs_api_key,elevenlabs_voice_id`,
            {
                method: 'GET',
                headers: {
                    'apikey': SUPABASE_ANON_KEY,
                    'Authorization': `Bearer ${SUPABASE_ANON_KEY}`,
                    'Content-Type': 'application/json',
                },
            }
        );

        if (!response.ok) {
            console.error('Failed to fetch:', response.status, response.statusText);
            const text = await response.text();
            console.error('Response:', text);
            return;
        }

        const data = await response.json();
        console.log('Success! Data received:', JSON.stringify(data, null, 2));

        if (Array.isArray(data) && data.length > 0) {
            console.log('✅ Config found!');
        } else {
            console.log('⚠️ Request succeeded but returned empty array. Table might be empty or RLS still blocking rows.');
        }

    } catch (error) {
        console.error('Error:', error);
    }
}

testConnection();
