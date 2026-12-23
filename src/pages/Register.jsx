import React from 'react';
import {useState} from 'react';
import {useAuth} from '../context/AuthContext.jsx';
import {registerWithCode} from '../services/authService.js';
import {isValidEmail} from '../utils/helpers.js';

export default function Register({onBack, onGoVerify, onGoLogin}) {
    const {role, setRole} = useAuth();
    const [err, setErr] = useState('');
    const [loading, setLoading] = useState(false);
    const submit = async (e) => {
        e.preventDefault();
        setErr('');
        const name = e.target.name.value.trim();
        const email = e.target.email.value.trim();
        const password = e.target.password.value;
        if (!isValidEmail(email)) {
            setErr('Enter correct email — we go send code there.');
            return;
        }
        if (password.length < 8) {
            setErr('Password must be at least 8 characters.');
            return;
        }
        setLoading(true);
        const r = await registerWithCode({name, email, password, role});
        setLoading(false);
        if (!r.ok) {
            setErr(r.error);
            return;
        }
        localStorage.setItem('wn_pending_email', email);
        if (r.demo) alert(`DEMO MODE (no Supabase yet): Your code is ${r.code} — in production Supabase sends it to ${email}`);
        onGoVerify(email);
    };
    return (<div className='auth-wrap'>
        <div className='auth-card'>
            <button className='back' onClick={onBack}>← Back to Home</button>
            <div className='logo big'>W<span>ork</span>Naija 🇳🇬</div>
            <h1>Create account</h1><p className='muted'>We go send 8-digit code to your email to confirm say na your
            email.</p>
            <div className='role-switch'>
                <button type='button' className={role === 'seeker' ? 'on' : ''} onClick={() => setRole('seeker')}>Job
                    Seeker
                </button>
                <button type='button' className={role === 'recruiter' ? 'on' : ''}
                        onClick={() => setRole('recruiter')}>Recruiter
                </button>
            </div>
            <form onSubmit={submit} className='auth-form'><label>Full Name<input name='name' required
                                                                                 placeholder='e.g. Badmus Ade'/></label><label>Email<input
                name='email' type='email' required placeholder='you@gmail.com'/></label><label>Password<input
                name='password' type='password' required placeholder='At least 8 characters'/></label>{err &&
                <p style={{color: '#b00'}}>{err}</p>}
                <button className='btn-primary lg w-full'
                        disabled={loading}>{loading ? 'Sending code...' : 'Register → Send Verification Code'}</button>
            </form>
            <p className='center small'>Already get account? <button className='link-btn'
                                                                     onClick={onGoLogin}>Login</button></p>
        </div>
        <div className='auth-side'><h2>Verify your email.<br/>Enter dashboard sharp.</h2><p>No fake email — code must
            match.</p></div>
    </div>);
}

