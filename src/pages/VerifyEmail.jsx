import React from 'react';
import {useState} from 'react';
import {useAuth} from '../context/AuthContext.jsx';
import {verifyCode, resendCode} from '../services/authService.js';

export default function VerifyEmail({email, onBack, onSuccess}) {
    const {setUser, role} = useAuth();
    const [code, setCode] = useState('');
    const [err, setErr] = useState('');
    const [msg, setMsg] = useState('');
    const [loading, setLoading] = useState(false);
    const submit = async (e) => {
        e.preventDefault();
        if (code.length !== 8) {
            setErr('Code must be 8 digits');
            return;
        }
        setLoading(true);
        const r = await verifyCode({email, code});
        setLoading(false);
        if (!r.ok) {
            setErr(r.error);
            return;
        }
        const name = JSON.parse(localStorage.getItem('wn_pending_' + email) || '{}').name || r.user?.name || 'Badmus';
        setUser({id: r.user?.id || r.user?.email || email, email, name, role});
        localStorage.removeItem('wn_pending_email');
        onSuccess();
    };
    const resend = async () => {
        const r = await resendCode(email);
        if (r.demo) alert(`DEMO MODE: New code is ${r.code}`); else setMsg('New code sent — check your email (and spam).');
    };
    return (<div className='auth-wrap'>
        <div className='auth-card'>
            <button className='back' onClick={onBack}>← Back</button>
            <div className='logo big'>W<span>ork</span>Naija 🇳🇬</div>
            <h1>Verify your email</h1><p className='muted'>We send 8-digit code to <b>{email || 'your email'}</b>. Enter
            am here. Check spam if you no see am.</p>
            <form onSubmit={submit} className='auth-form'>
                <div className='code-inputs'><input value={code}
                                                    onChange={e => setCode(e.target.value.replace(/\D/g, '').slice(0, 8))}
                                                    placeholder='________' inputMode='numeric'/></div>
                <p className='center small muted'>Enter 8 digits</p>{err && <p style={{color: '#b00'}}>{err}</p>}{msg &&
                <p style={{color: 'green'}}>{msg}</p>}
                <button className='btn-primary lg w-full'
                        disabled={loading}>{loading ? 'Verifying...' : 'Verify Code → Enter Dashboard'}</button>
            </form>
            <p className='center small'>No code? <button className='link-btn' onClick={resend}>Resend code</button></p>
            <div className='verify-box small'>Strict rule: you no fit enter dashboard until email verify.</div>
        </div>
        <div className='auth-side'><h2>Almost there.</h2><p>Verify once, enjoy WorkNaija.</p></div>
    </div>);
}

