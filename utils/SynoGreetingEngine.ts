interface GreetingContext {
    name: string;
    time?: Date;
    weather?: 'sunny' | 'rainy' | 'cloudy' | 'snowy' | 'clear';
    taskCount?: number;
    overdueTasks?: number;
}

export function getSmartGreeting({
    name,
    time = new Date(),
    weather,
    taskCount = 0,
    overdueTasks = 0,
}: GreetingContext): string {
    const hour = time.getHours();

    // 5% chance of Easter Egg
    if (Math.random() < 0.05) {
        const easterEggs = [
            `You're glowing today, ${name}. Let's make it count.`,
            `I predicted your arrival 0.3 seconds ago.`,
            `Systems online. Syno at your service.`,
            `The world is quiet. Let's build something great, ${name}.`,
            `Focus aligned. Ready when you are, ${name}.`
        ];
        return easterEggs[Math.floor(Math.random() * easterEggs.length)];
    }

    // Contextual Overrides
    if (overdueTasks > 0) {
        return `We'll tackle your overdue items together, ${name}.`;
    }

    if (taskCount > 5) {
        return `Big day ahead, ${name}. I've organized everything for you.`;
    }

    if (weather === 'rainy') {
        return `Stay dry, ${name}. I've adjusted your vibe for a rainy day.`;
    }

    // Time-based Greetings
    if (hour >= 5 && hour < 12) {
        return `Good morning, ${name}. Let's set the tone for today.`;
    } else if (hour >= 12 && hour < 17) {
        return `Good afternoon, ${name}. You're doing great.`;
    } else if (hour >= 17 && hour < 23) {
        return `Good evening, ${name}. Want to wrap things nicely?`;
    } else {
        return `Still up, ${name}? I'm here if you need anything.`;
    }
}
