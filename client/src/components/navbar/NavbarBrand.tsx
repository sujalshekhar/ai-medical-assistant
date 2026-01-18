import React from 'react';
import { Link } from 'react-router-dom';

export const NavbarBrand: React.FC = () => {
    return (
        <div className="brand">
            <Link to="/">MedInsight</Link>
        </div>
    );
};
