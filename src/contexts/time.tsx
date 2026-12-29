import { createContext, useCallback, useContext, useState, type ReactNode } from "react";

interface TimeContextValue {
    offsetMinutes: number;
    setOffsetMinutes: (minutes: number) => void;
    now: () => Date;
}

const TimeContext = createContext<TimeContextValue | null>(null);

export const TimeProvider = ({ children }: { children: ReactNode }) => {

    const [offsetMinutes, setOffsetMinutes] = useState(0);
    const now = useCallback(() => new Date(Date.now() + offsetMinutes * 60000), [offsetMinutes]);

    return <TimeContext.Provider value={{ offsetMinutes, setOffsetMinutes, now }}>{children}</TimeContext.Provider>;
};

export const useTime = () => {
    const context = useContext(TimeContext);
    if (!context) throw new Error("useTime must be used within TimeProvider");
    return context;
};
