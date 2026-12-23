import React from 'react';
import {useAuth} from '../context/AuthContext.jsx';

export default function ProtectedRoute({children, onNeedLogin}) {
    const {user} = useAuth();
    if (!user) {
        onNeedLogin?.();
        return null;
    }
    return children;
}

