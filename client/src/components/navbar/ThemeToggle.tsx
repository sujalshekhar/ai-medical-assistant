import React from 'react';

interface Props {
    isDark: boolean;
    toggleTheme: () => void;
    className?: string; // Allow passing extra classes like 'mobile-only' if needed in future, essentially reusing the button class
}

export const ThemeToggle: React.FC<Props> = ({ isDark, toggleTheme, className = "theme-toggle" }) => {
    return (
        <button
            className={className}
            onClick={toggleTheme}
            aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
        >
            {isDark ? '🌙' : '☀️'}
        </button>
    );
};
