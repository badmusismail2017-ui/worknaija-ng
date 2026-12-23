import {supabase, isSupabaseReady} from './supabaseClient.js';
import {sendEmailNotification} from './emailService.js';

// STRICT: Supabase only. No Demo. If backend no connect, e must FAIL, no enter dashboard.
export async function registerWithCode({name, email, password, role}) {
    if (!isSupabaseReady) {
        return {ok: false, error: 'Backend not connected. Please check Supabase and try again.'};
    }
    // 1) Send OTP code FIRST - no user created yet
    const {error: otpErr} = await supabase.auth.signInWithOtp({email, options: {shouldCreateUser: true}});
    if (otpErr) return {ok: false, error: otpErr.message};
    // Save password temporarily, only until verification
    localStorage.setItem('wn_pending_' + email, JSON.stringify({name, email, password, role, at: Date.now()}));
    await sendEmailNotification({
        to: email,
        subject: 'Your WorkNaija verification code',
        body: `Your WorkNaija code is on its way — check your email and enter it to verify.`,
        type: 'verification'
    });
    return {ok: true};
}

export async function verifyCode({email, code}) {
    if (!isSupabaseReady) {
        return {ok: false, error: 'Backend not connected. Please check Supabase and try again.'};
    }
    const {data, error} = await supabase.auth.verifyOtp({email, token: String(code), type: 'email'});
    if (error) return {ok: false, error: error.message};
    // Now that code is correct, set the password so next login needs no code
    const p = JSON.parse(localStorage.getItem('wn_pending_' + email) || '{}');
    if (p.password) {
        await supabase.auth.updateUser({ password: p.password, data: { name: p.name, role: p.role } });
        localStorage.removeItem('wn_pending_' + email);
    }
    return {ok: true, user: data.user, session: data.session};
}

export async function resendCode(email) {
    if (!isSupabaseReady) {
        return {ok: false, error: 'Backend not connected. Please check Supabase and try again.'};
    }
    const {error} = await supabase.auth.signInWithOtp({email, options: {shouldCreateUser: true}});
    if (error) return {ok: false, error: error.message};
    return {ok: true};
}

export async function loginUser({email, password, expectedRole}) {
    if (!isSupabaseReady) {
        return {ok: false, error: 'Backend not connected. Please check Supabase and try again.'};
    }
    const {data, error} = await supabase.auth.signInWithPassword({email, password});
    if (error) return {ok: false, error: error.message};
    if (data.user && !data.user.email_confirmed_at) {
        await supabase.auth.signOut();
        return {
            ok: false,
            error: 'Email not verified yet. Enter the code we sent to your email.',
            needsVerification: true
        };
    }
    let accountRole = data.user?.user_metadata?.role;
    if (accountRole === 'jobseeker' || accountRole === 'job-seeker') accountRole = 'seeker';
    if (expectedRole && accountRole !== expectedRole) {
        await supabase.auth.signOut();
        return {
            ok: false,
            error: accountRole === 'recruiter'
                ? 'This email is registered as a Recruiter. Please login from the Recruiter tab.'
                : accountRole === 'seeker'
                    ? 'This email is registered as a Job Seeker. Please login from the Job Seeker tab.'
                    : 'This account has no role saved. Please register again with a new email.'
        };
    }
    return {ok: true, user: data.user, role: accountRole};
}

export async function logoutUser() {
    if (isSupabaseReady) await supabase.auth.signOut();
    localStorage.removeItem('wn_user');
}