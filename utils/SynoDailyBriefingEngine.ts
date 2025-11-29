interface Task {
    id: string;
    title: string;
    isCompleted: boolean;
    dueDate?: number;
}

interface Event {
    id: string;
    title: string;
    startTime: number;
}

interface Weather {
    condition: string;
    temp: number;
}

interface BriefingContext {
    name: string;
    tasks?: Task[];
    events?: Event[];
    weather?: Weather;
    location?: string;
}

export function getMorningBriefing({
    name,
    tasks = [],
    events = [],
    weather = { condition: 'clear', temp: 72 },
    location = 'your area',
}: BriefingContext): string {
    const overdueCount = tasks.filter(t => !t.isCompleted && t.dueDate && t.dueDate < Date.now()).length;
    const pendingCount = tasks.filter(t => !t.isCompleted).length;

    let briefing = `Here's your morning briefing, ${name}. `;

    briefing += `It's ${weather.condition} and around ${weather.temp}° in ${location} right now. `;

    if (events.length > 0) {
        briefing += `You have ${events.length} events today. `;
    } else {
        briefing += `Your calendar is clear today. `;
    }

    if (pendingCount > 0) {
        briefing += `You have ${pendingCount} tasks, with ${overdueCount} overdue. `;
    } else {
        briefing += `You have no pending tasks. `;
    }

    briefing += `Let me know if I should prioritize anything.`;

    return briefing;
}

export function getEveningBriefing({
    name,
    tasks = [],
}: { name: string; tasks?: Task[] }): string {
    const completedCount = tasks.filter(t => t.isCompleted).length;
    const pendingCount = tasks.filter(t => !t.isCompleted).length;

    let briefing = `Here's your evening summary, ${name}. `;

    if (completedCount > 0) {
        briefing += `You completed ${completedCount} tasks today. `;
    } else {
        briefing += `You didn't complete any tasks today. `;
    }

    if (pendingCount > 0) {
        briefing += `You still have ${pendingCount} tasks left. `;
    } else {
        briefing += `You're all caught up. `;
    }

    briefing += `You did well today. Let's finish strong tomorrow.`;

    return briefing;
}
