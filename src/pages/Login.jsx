import React from 'react';
import {useState} from 'react';
import {useAuth} from '../context/AuthContext.jsx';
import {loginUser} from '../services/authService.js';

export default function Login({onBack, onGoRegister, onGoVerify, onSuccess}) {
    const {setUser, setRole, role} = useAuth();
    const [err, setErr] = useState('');
    const [loading, setLoading] = useState(false);
    const submit = async (e) => {
        e.preventDefault();
        setErr('');
        setLoading(true);
        const email = e.target.email.value.trim();
        const password = e.target.password.value;
        const name = email.split('@')[0];
        const r = await loginUser({email, password});
        setLoading(false);
        if (!r.ok) {
            if (r.needsVerification) {
                localStorage.setItem('wn_pending_email', email);
                onGoVerify(email);
            }
            setErr(r.error);
            return;
        }
        setUser({name, email, role});
        onSuccess();
    };
    return (<div className='auth-wrap'>
        <div className='auth-card'>
            <button className='back' onClick={onBack}>← Back to Home</button>
            <div className='logo big'>W<span>ork</span>Naija 🇳🇬</div>
            <span className='v7-badge'><i>◆</i> V8 • PROFESSIONAL NAIJA</span><h1>Welcome back</h1><p
            className='muted'>Login to enter your dashboard. Email must be verified.</p>
            <div className='role-switch'>
                <button type='button' className={role === 'seeker' ? 'on' : ''} onClick={() => setRole('seeker')}>Job
                    Seeker
                </button>
                <button type='button' className={role === 'recruiter' ? 'on' : ''}
                        onClick={() => setRole('recruiter')}>Recruiter
                </button>
            </div>
            <form onSubmit={submit} className='auth-form'><label>Email<input
                name='email' type='email' placeholder='you@gmail.com' required/></label><label>Password<input
                name='password' type='password' placeholder='••••••••' required/></label>{err &&
                <p style={{color: '#b00'}}>{err}</p>}
                <button className='btn-primary lg w-full'
                        disabled={loading}>{loading ? 'Checking...' : 'Login → Enter Dashboard'}</button>
            </form>
            <p className='center small'>No account? <button className='link-btn' onClick={onGoRegister}>Register +
                Verify Email →</button></p>
            <div className='demo'>Strict mode: unverified email cannot enter dashboard.</div>
        </div>
        <div className='auth-side'><h2>Your dashboard dey wait.<br/>96+ jobs inside.</h2><p>Login to browse, apply, or
            post job.</p></div>
    </div>);
}

