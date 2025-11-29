
interface BehavioralMetrics {
    task_completion_times: number[];
    average_task_duration: number;
    most_productive_hour: number;
    consistency_score: number;
    late_task_ratio: number;
    early_task_ratio: number;
    overdue_count: number;
}

// Mock data for initial implementation since we don't have real metrics yet
const DEFAULT_METRICS: BehavioralMetrics = {
    task_completion_times: [],
    average_task_duration: 30, // minutes
    most_productive_hour: 10, // 10 AM
    consistency_score: 50,
    late_task_ratio: 0.2,
    early_task_ratio: 0.3,
    overdue_count: 0,
};

export async function getBehavioralInsight(): Promise<string> {
    // In a real app, fetch from storage
    // const metrics = await SynoStorage.get('behavioral_metrics') || DEFAULT_METRICS;
    const metrics = DEFAULT_METRICS; // Using default for now

    // Randomly select an insight based on metrics
    // In production, this would be more deterministic based on actual data analysis

    const insights = [
        {
            condition: metrics.most_productive_hour >= 18,
            text: "Seems like you get more things done at night. Should I shift your reminders later?",
        },
        {
            condition: metrics.most_productive_hour <= 11,
            text: "You're strongest in the mornings. Want me to group your complex tasks earlier?",
        },
        {
            condition: metrics.consistency_score < 40,
            text: "Your task pattern is irregular. I can help structure your day.",
        },
        {
            condition: metrics.overdue_count > 3,
            text: "You have a tendency to push tasks. Want me to auto-prioritize?",
        },
        {
            condition: true, // Fallback
            text: "Consistency is key. Small steps every day lead to big results.",
        }
    ];

    // Find the first matching insight
    const insight = insights.find(i => i.condition);
    return insight ? insight.text : "Keep pushing forward.";
}

export async function trackTaskCompletion(timestamp: number) {
    // Logic to update metrics would go here
    // await SynoStorage.pushToList('task_completion_times', timestamp);
    // Recalculate metrics...
}
