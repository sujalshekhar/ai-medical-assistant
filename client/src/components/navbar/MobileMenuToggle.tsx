import React from 'react';

interface Props {
    isOpen: boolean;
    toggleMenu: () => void;
}

export const MobileMenuToggle: React.FC<Props> = ({ isOpen, toggleMenu }) => {
    return (
        <button
            className="menu-toggle"
            onClick={toggleMenu}
            aria-label="Toggle menu"
            aria-expanded={isOpen}
        >
            <span className="bar"></span>
            <span className="bar"></span>
            <span className="bar"></span>
        </button>
    );
};
