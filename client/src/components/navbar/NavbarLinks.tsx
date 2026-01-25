import React from 'react';
import { NavLink } from 'react-router-dom';

export const NavbarLinks: React.FC = () => {
    return (
        <ul className='nav-links'>
            <li><NavLink to="/" end className={({ isActive }) => isActive ? 'active' : ''}>Home</NavLink></li>
            <li><NavLink to="/dashboard" className={({ isActive }) => isActive ? 'active' : ''}>Dashboard</NavLink></li>
            <li><NavLink to="/upload" className={({ isActive }) => isActive ? 'active' : ''}>Upload</NavLink></li>
            <li><NavLink to="/reports" className={({ isActive }) => isActive ? 'active' : ''}>Reports</NavLink></li>
        </ul>
    );
};
