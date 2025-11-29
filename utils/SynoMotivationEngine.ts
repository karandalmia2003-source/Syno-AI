import { useEffect, useState } from 'react';

const PREMIUM_QUOTES = [
    "One tiny step today is still progress.",
    "You're closer than you think.",
    "Consistency beats intensity.",
    "Your future self will thank you.",
    "I'm proud of the effort you're giving.",
    "Focus on the step in front of you.",
    "Quiet progress is still progress.",
    "Trust the timing of your life.",
    "Simplicity is the ultimate sophistication.",
    "Breathe. You've got this.",
    "Small wins build big momentum.",
    "Today is a fresh canvas.",
    "Your potential is limitless.",
    "Stay patient and trust your journey.",
    "Excellence is a habit, not an act.",
    "Create the life you can't wait to wake up to.",
    "Do it with passion or not at all.",
    "Your energy introduces you before you speak.",
    "Make today so awesome yesterday gets jealous.",
    "Growth happens outside your comfort zone.",
    "Be the energy you want to attract.",
    "Don't watch the clock; do what it does. Keep going.",
    "Believe you can and you're halfway there.",
    "Act as if what you do makes a difference. It does.",
    "Success is the sum of small efforts repeated.",
    "The best way to predict the future is to create it.",
    "Dream big and dare to fail.",
    "Turn your wounds into wisdom.",
    "Every moment is a fresh beginning.",
    "Change the world by being yourself.",
    "Die with memories, not dreams.",
    "Everything you can imagine is real.",
    "Whatever you do, do it well.",
    "What we think, we become.",
    "All limitations are self-imposed.",
    "Tough times never last but tough people do.",
    "Problems are not stop signs, they are guidelines.",
    "One day or day one. You decide.",
    "It always seems impossible until it's done.",
    "Keep your face always toward the sunshine.",
    "The only way to do great work is to love what you do.",
    "Be so good they can't ignore you.",
    "Start where you are. Use what you have.",
    "Don't wait for opportunity. Create it.",
    "Success is not final, failure is not fatal.",
    "You define your own life.",
    "Make each day your masterpiece.",
    "Happiness depends upon ourselves.",
    "Turn your obstacles into opportunities.",
    "Your only limit is your mind."
];

export function getDailyMotivation(): string {
    const randomIndex = Math.floor(Math.random() * PREMIUM_QUOTES.length);
    return PREMIUM_QUOTES[randomIndex];
}

export function useDailyMotivation(): string {
    const [motivation, setMotivation] = useState('');

    useEffect(() => {
        setMotivation(getDailyMotivation());
    }, []);

    return motivation;
}
