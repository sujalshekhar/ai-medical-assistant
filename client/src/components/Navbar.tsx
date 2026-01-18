import React, { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import './Navbar.scss';
import { NavbarBrand } from './navbar/NavbarBrand';
import { NavbarLinks } from './navbar/NavbarLinks';
import { ThemeToggle } from './navbar/ThemeToggle';
import { UserProfile } from './navbar/UserProfile';
import { MobileMenuToggle } from './navbar/MobileMenuToggle';

const Navbar: React.FC = () => {
    const [isDark, setIsDark] = useState<boolean>(() => {
        try {
            const stored = localStorage.getItem('theme');
            if (stored === 'dark') return true;
            if (stored === 'light') return false;
        } catch (e) {
            // ignore
        }
        return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
    });

    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const location = useLocation();

    useEffect(() => {
        const root = document.documentElement;
        if (isDark) {
            root.classList.add('dark');
            try { localStorage.setItem('theme', 'dark'); } catch (e) { }
        } else {
            root.classList.remove('dark');
            try { localStorage.setItem('theme', 'light'); } catch (e) { }
        }
    }, [isDark]);

    // Close menu when route changes
    useEffect(() => {
        setIsMenuOpen(false);
    }, [location]);

    const toggleTheme = () => setIsDark((v) => !v);
    const toggleMenu = () => setIsMenuOpen((v) => !v);

    return (
        <nav className="navbar">
            <div className="navbar-container">
                <NavbarBrand />

                <div className={`nav-menu ${isMenuOpen ? 'is-open' : ''}`}>
                    <NavbarLinks />

                    <div className="mobile-actions">
                        <UserProfile />
                        <ThemeToggle isDark={isDark} toggleTheme={toggleTheme} className="theme-toggle width-full" />
                    </div>
                </div>

                <div className="desktop-actions">
                    <UserProfile />
                    <ThemeToggle isDark={isDark} toggleTheme={toggleTheme} />
                    <MobileMenuToggle isOpen={isMenuOpen} toggleMenu={toggleMenu} />
                </div>
            </div>
        </nav>
    );
};

export default Navbar;