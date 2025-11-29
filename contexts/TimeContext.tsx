import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';

interface TimeContextType {
    time: string;
    date: string;
}

const TimeContext = createContext<TimeContextType>({
    time: '',
    date: '',
});

export const useTime = () => useContext(TimeContext);

interface TimeProviderProps {
    children: ReactNode;
}

export function TimeProvider({ children }: TimeProviderProps) {
    const [time, setTime] = useState('');
    const [date, setDate] = useState('');

    const updateTime = () => {
        const now = new Date();

        // Format time: "7:32 PM"
        const hours = now.getHours();
        const minutes = now.getMinutes();
        const ampm = hours >= 12 ? 'PM' : 'AM';
        const displayHours = hours % 12 || 12;
        const displayMinutes = minutes.toString().padStart(2, '0');
        const formattedTime = `${displayHours}:${displayMinutes} ${ampm}`;

        // Format date: "Tuesday, Nov 26"
        const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const dayName = days[now.getDay()];
        const monthName = months[now.getMonth()];
        const dayNumber = now.getDate();
        const formattedDate = `${dayName}, ${monthName} ${dayNumber}`;

        setTime(formattedTime);
        setDate(formattedDate);
    };

    useEffect(() => {
        // Initial update
        updateTime();

        // Update every second
        const interval = setInterval(updateTime, 1000);

        // Cleanup
        return () => clearInterval(interval);
    }, []);

    return (
        <TimeContext.Provider value={{ time, date }}>
            {children}
        </TimeContext.Provider>
    );
}
