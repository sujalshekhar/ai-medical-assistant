import React from 'react';
import './Footer.scss';

const Footer: React.FC = () => {
    return (
        <footer className="app-footer">
            <div className="footer-container">
                <nav className="footer-nav" aria-label="Developer links">
                    <span className="footer-attribution">
                        Built by <span className="developer-name">Sujal Shekhar</span>
                    </span>
                    <span className="footer-divider" aria-hidden="true">·</span>
                    <a 
                        href="https://www.linkedin.com/in/sujalshekhar/" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="footer-link"
                        aria-label="Visit Sujal's LinkedIn profile"
                    >
                        LinkedIn
                    </a>
                    <span className="footer-divider" aria-hidden="true">·</span>
                    <a 
                        href="https://github.com/sujalshekhar" 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="footer-link"
                        aria-label="Visit Sujal's GitHub profile"
                    >
                        GitHub
                    </a>
                </nav>
            </div>
        </footer>
    );
};

export default Footer;
