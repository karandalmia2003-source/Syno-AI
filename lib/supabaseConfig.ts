/**
 * Supabase Configuration
 * 
 * Lightweight REST API client for fetching ElevenLabs credentials from Supabase
 * Uses direct fetch() calls instead of @supabase/supabase-js to avoid React Native compatibility issues
 */

// Supabase configuration from environment variables
const SUPABASE_URL = process.env.EXPO_PUBLIC_SUPABASE_URL || '';
const SUPABASE_ANON_KEY = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || '';

export interface ElevenLabsConfig {
    elevenlabs_api_key: string;
    elevenlabs_voice_id: string;
}

/**
 * Fetch ElevenLabs configuration from Supabase
 * Uses Supabase REST API directly
 */
export async function fetchElevenLabsConfig(): Promise<ElevenLabsConfig | null> {
    try {
        if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
            console.error('[SupabaseConfig] Missing Supabase URL or anon key');
            return null;
        }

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
            console.error('[SupabaseConfig] Failed to fetch config:', response.statusText);
            return null;
        }

        const data = await response.json();

        // Supabase REST API returns an array
        if (!Array.isArray(data) || data.length === 0) {
            console.error('[SupabaseConfig] No config found in app_config table. Check if the table is empty or if Row Level Security (RLS) policies are blocking access.');
            return null;
        }

        const config = data[0];

        if (!config.elevenlabs_api_key || !config.elevenlabs_voice_id) {
            console.error('[SupabaseConfig] Missing ElevenLabs credentials in config');
            return null;
        }

        console.log('[SupabaseConfig] Successfully fetched ElevenLabs config');
        return {
            elevenlabs_api_key: config.elevenlabs_api_key,
            elevenlabs_voice_id: config.elevenlabs_voice_id,
        };

    } catch (error) {
        console.error('[SupabaseConfig] Error fetching ElevenLabs config:', error);
        return null;
    }
}
