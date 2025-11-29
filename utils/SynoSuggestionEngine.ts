interface SuggestionContext {
    tasks?: any[];
    overdueTasks?: number;
    events?: any[];
}

export function getMicroSuggestion({
    tasks = [],
    overdueTasks = 0,
    events = [],
}: SuggestionContext): string {
    const completedCount = tasks.filter(t => t.isCompleted).length;
    const pendingCount = tasks.length - completedCount;

    if (completedCount > 5 && pendingCount > 0) {
        return "Want to batch the remaining items?";
    }

    if (overdueTasks > 0) {
        return "Should I push the overdue tasks to top priority?";
    }

    if (events.length > 3) {
        return "Want me to block a focus window?";
    }

    if (tasks.length === 0) {
        return "Want a quick daily plan?";
    }

    if (pendingCount > 5) {
        return "Let's focus on just one big task for now.";
    }

    return "Take a moment to breathe.";
}
