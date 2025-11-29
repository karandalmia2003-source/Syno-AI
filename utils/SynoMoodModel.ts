export type SynoMood = 'calm' | 'upbeat' | 'focused' | 'gentle';

interface MoodContext {
    overdueTasks: number;
    weather?: string;
    time?: Date;
}

export function getCurrentSynoMood({
    overdueTasks = 0,
    weather = 'clear',
    time = new Date(),
}: MoodContext): SynoMood {
    const hour = time.getHours();

    // Priority 1: Stress / Workload
    if (overdueTasks > 3) {
        return 'focused';
    }

    // Priority 2: Weather
    if (['rainy', 'snowy', 'cloudy'].includes(weather.toLowerCase())) {
        return 'gentle';
    }

    // Priority 3: Time of Day
    if (hour >= 6 && hour < 12) {
        return 'upbeat';
    }

    if (hour >= 21 || hour < 5) {
        return 'calm';
    }

    // Default
    return 'calm';
}

export function applySynoMoodToReply(mood: SynoMood, text: string): string {
    // This function adjusts the tone of the text based on the mood
    // For now, it mainly adds prefixes/suffixes or adjusts punctuation
    // In a more advanced version, it could rewrite the text using an LLM

    switch (mood) {
        case 'calm':
            return text.replace(/!/g, '.'); // Remove exclamation marks
        case 'upbeat':
            if (!text.endsWith('!') && !text.endsWith('?')) {
                return text + '!'; // Add energy
            }
            return text;
        case 'focused':
            // Remove filler words (simple heuristic)
            return text.replace(/^(Okay|Sure|Got it), /i, '');
        case 'gentle':
            return text; // Keep it natural
        default:
            return text;
    }
}
