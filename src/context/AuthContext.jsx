import React from 'react';
import {createContext, useContext, useState, useEffect} from 'react';
import {supabase, isSupabaseReady} from '../services/supabaseClient.js';

const Ctx = createContext(null);

export function AuthProvider({children}) {
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('wn_user') || 'null')
        } catch {
            return null
        }
    });
    const [role, setRole] = useState(() => localStorage.getItem('wn_role') || 'seeker');
    const [pendingEmail, setPendingEmail] = useState(() => localStorage.getItem('wn_pending_email') || '');
    const [loading, setLoading] = useState(false);
    useEffect(() => {
        if (!isSupabaseReady) return;
        supabase.auth.getSession().then(({data}) => {
            const u = data?.session?.user;
            if (u) setUser({
                id: u.id,
                email: u.email,
                name: u.user_metadata?.name || '',
                role: u.user_metadata?.role || 'seeker'
            }); if (!u) setUser(null);
        });
        const {data: listener} = supabase.auth.onAuthStateChange((event, session) => {
            const u = session?.user;
            if (u) setUser({
                id: u.id,
                email: u.email,
                name: u.user_metadata?.name || '',
                role: u.user_metadata?.role || 'seeker'
            });
            if (event === 'SIGNED_OUT') setUser(null);
        });
        return () => listener?.subscription?.unsubscribe();
    }, []);
    useEffect(() => {
        localStorage.setItem('wn_role', role);
        if (user) localStorage.setItem('wn_user', JSON.stringify(user));
        else localStorage.removeItem('wn_user');
    }, [user, role]);
    return <Ctx.Provider value={{
        user,
        setUser,
        role,
        setRole,
        pendingEmail,
        setPendingEmail,
        loading,
        setLoading
    }}>{children}</Ctx.Provider>;
}

export const useAuth = () => useContext(Ctx);
