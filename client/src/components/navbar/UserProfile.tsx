import React from 'react';
import { useGetUserProfile, useLogout } from '../../hooks/useUser';
import type { User } from '../../interface/user.interface';

export const UserProfile: React.FC = () => {
    const { data: user, isLoading } = useGetUserProfile();
    const logout = useLogout();

    if (isLoading) return <div className="user-profile-loading">...</div>;
    if (!user) return null;

    const u = user as User;
    const initials = `${u.firstName?.[0] || ''}${u.lastName?.[0] || ''}`.toUpperCase();
    const fullName = `${u.firstName} ${u.lastName}`;

    return (
        <div className="user-profile">
            <div className="user-info">
                <div className="avatar" title={fullName}>
                    {initials || '?'}
                </div>
                <span className="user-name">{fullName}</span>
            </div>

            <button
                className="logout-btn"
                aria-label="Logout"
                title="Logout"
                onClick={logout}
            >
                <span className="icon">⎋</span>
            </button>
        </div>
    );
};
