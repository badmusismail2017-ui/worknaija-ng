// Email notifications — Supabase Edge Function + local fallback.
// To send REAL email: create Edge Function 'send-email' (Resend / SendGrid) and set its URL.
// Until then, we log + show toast + store notification in localStorage, so Settings still works and no feature breaks.
export async function sendEmailNotification({to, subject, body, type = 'general'}) {
    const payload = {to, subject, body, type};
    try {
        const fnUrl = import.meta.env.VITE_EMAIL_FUNCTION_URL;
        if (fnUrl) {
            const r = await fetch(fnUrl, {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify(payload)
            });
            if (r.ok) return {ok: true, real: true};
        }
    } catch (e) {
        console.warn('Email function failed, using fallback', e);
    }
    // Fallback: queue locally so user still sees notification history
    const q = JSON.parse(localStorage.getItem('wn_email_queue') || '[]');
    q.unshift({...payload, at: new Date().toISOString()});
    localStorage.setItem('wn_email_queue', JSON.stringify(q.slice(0, 50)));
    console.log('[WorkNaija email queued]', payload);
    return {ok: true, real: false, queued: true};
}

export const notifyNewJob = (job, seekers = []) => sendEmailNotification({
    to: 'seekers',
    subject: `New job: ${job.title} at ${job.company}`,
    body: `New ${job.category} job in ${job.location} — ₦${job.salary}/month. Open WorkNaija to apply.`,
    type: 'new_job'
});
export const notifyApplication = (job, seekerName) => sendEmailNotification({
    to: 'recruiter',
    subject: `New applicant for ${job.title}`,
    body: `${seekerName} just applied for ${job.title}.`,
    type: 'application'
});
export const notifyStatusChange = (email, status, jobTitle) => sendEmailNotification({
    to: email,
    subject: `Your application: ${status}`,
    body: `Your application for ${jobTitle} is now: ${status}.`,
    type: 'status'
});
