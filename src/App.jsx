import React from 'react';
import {useState, useEffect} from 'react';
import {AuthProvider, useAuth} from './context/AuthContext.jsx';
import {JobsProvider} from './context/JobsContext.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import VerifyEmail from './pages/VerifyEmail.jsx';
import Dashboard from './pages/Dashboard.jsx';
import './index.css';

function Shell() {
    const [view, setView] = useState(() => sessionStorage.getItem('wn_view') || 'home');
    const {user, pendingEmail} = useAuth();
    useEffect(() => { sessionStorage.setItem('wn_view', view); }, [view]);
    useEffect(() => { if (view === 'dashboard' && !user) setView('home'); }, [view, user]);
    const [verifyEmail, setVerifyEmail] = useState('');
    if (view === 'login') return <Login onBack={() => setView('home')} onGoRegister={() => setView('register')}
                                        onGoVerify={(e) => {
                                            setVerifyEmail(e);
                                            setView('verify');
                                        }} onSuccess={() => setView('dashboard')}/>;
    if (view === 'register') return <Register onBack={() => setView('home')} onGoVerify={(e) => {
        setVerifyEmail(e);
        setView('verify');
    }} onGoLogin={() => setView('login')}/>;
    if (view === 'verify') return <VerifyEmail email={verifyEmail || pendingEmail} onBack={() => setView('register')}
                                               onSuccess={() => setView('dashboard')}/>;
    if (view === 'dashboard') return <Dashboard initialView='dashboard'/>;
    return <Dashboard initialView='home' onGoRegister={() => setView('register')}/>;
}

export default function App() {
    return (<AuthProvider><JobsProvider><Shell/></JobsProvider></AuthProvider>);
}
