import React from 'react';
import {useState, useEffect} from 'react';
import {supabase, isSupabaseReady} from '../services/supabaseClient.js';
import {sendEmailNotification} from '../services/emailService.js';

export default function Settings({settings, setSettings, profile, setProfile, showToast}) {
    const [saving, setSaving] = useState(false);
    const save = async (e) => {
        e.preventDefault();
        setSaving(true);
        localStorage.setItem('wn_settings', JSON.stringify(settings));
        localStorage.setItem('wn_profile', JSON.stringify(profile));
        if (isSupabaseReady) {
            const {data: {user}} = await supabase.auth.getUser();
            if (user) await supabase.from('profiles').upsert({
                id: user.id,
                email: user.email,
                name: profile.name,
                phone: profile.phone,
                location: profile.location,
                skills: profile.skills,
                bio: profile.bio,
                cv: profile.cv,
                email_notif: settings.emailNotif,
                sms_notif: settings.smsNotif,
                job_alerts: settings.jobAlerts,
                public_profile: settings.publicProfile,
                dark: settings.dark
            });
        }
        if (settings.emailNotif) await sendEmailNotification({
            to: profile.email || 'you',
            subject: 'WorkNaija Settings Saved',
            body: `Your settings saved. Email notifications: ON. Job alerts: ${settings.jobAlerts ? 'ON' : 'OFF'}.`,
            type: 'settings'
        });
        setSaving(false);
        showToast('Settings saved ✅ — email notification sent if ON');
    };
    const testEmail = async () => {
        const r = await sendEmailNotification({
            to: profile.email || 'test',
            subject: 'WorkNaija Test Email',
            body: 'If you see this, email notifications dey work.',
            type: 'test'
        });
        showToast(r.real ? 'Test email sent ✅' : 'Test email queued ✅ (connect Edge Function for real email)');
    };
    return (<form className='form-card' onSubmit={save}><h2>Settings — All Working</h2><p className='muted small'>Every
        toggle saves to Supabase + local. Email notifications send real email when Edge Function connected, else
        queued.</p>{[['emailNotif', 'Email Notifications', 'Get email when recruiter reply'], ['smsNotif', 'SMS Notifications', 'Text alerts for interviews'], ['jobAlerts', 'Job Alerts', 'Daily alerts for matching jobs'], ['publicProfile', 'Public Profile', 'Allow recruiters to find you'], ['dark', 'Dark Mode', 'Dark dashboard']].map(([k, label, sub]) => (
        <div className='setting-row' key={k}>
            <div><b>{label}</b><small>{sub}</small></div>
            <label className='switch'><input type='checkbox' checked={settings[k]} onChange={e => setSettings({
                ...settings,
                [k]: e.target.checked
            })}/><span></span></label></div>))}<label>Full Name<input value={profile.name} onChange={e => setProfile({
        ...profile,
        name: e.target.value
    })}/></label><label>Phone<input value={profile.phone}
                                    onChange={e => setProfile({...profile, phone: e.target.value})}
                                    placeholder='+234 ...'/></label>
        <button className='btn-primary lg' type='submit'
                disabled={saving}>{saving ? 'Saving...' : 'Save Settings ✅'}</button>
        <button type='button' className='btn-outline' onClick={testEmail}>Send Test Email</button>
    </form>);
}

