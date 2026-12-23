import React from 'react';
import {useMemo, useState, useEffect} from "react";
import {CATEGORIES, LOCATIONS} from "../data/jobs.js";
import {loginUser, logoutUser} from "../services/authService.js";
import {supabase, isSupabaseReady} from "../services/supabaseClient.js";
// index.css already imported in main.jsx
const fmt = (n) => "₦" + Number(n).toLocaleString();
const mapJob = (r) => ({
    id: r.id,
    title: r.title,
    company: r.company,
    category: r.category,
    location: r.location,
    type: r.type,
    salary: r.salary,
    featured: r.featured,
    posted: new Date(r.created_at).toLocaleDateString("en-NG", {day: "numeric", month: "short"}),
    views: r.views || 0,
    tags: r.tags?.length ? r.tags : [r.category, r.type, r.location],
    desc: r.description || "",
    req: r.requirements ? r.requirements.split(",").map(s => s.trim()).filter(Boolean) : [],
    owner_id: r.owner_id,
    owner_email: r.owner_email
});
const MOCK = [
    {
        id: 1,
        name: "Adaeze Okafor",
        role: "Frontend Developer",
        location: "Lagos",
        exp: "3 yrs",
        skills: "React • TypeScript • Tailwind",
        status: "New",
        jobId: 1,
        phone: "+234 803 123 4567",
        cv: "Adaeze CV — React, 3 projects, BSc Computer Science"
    },
    {
        id: 2,
        name: "Chinedu Eze",
        role: "Frontend Developer",
        location: "Abuja",
        exp: "2 yrs",
        skills: "React • JavaScript",
        status: "New",
        jobId: 1,
        phone: "+234 805 987 6543",
        cv: "Chinedu CV — 2 yrs, 5 apps"
    },
    {
        id: 3,
        name: "Fatima Bello",
        role: "Nurse",
        location: "Kano",
        exp: "4 yrs",
        skills: "ICU • Patient Care",
        status: "Reviewed",
        jobId: 13,
        phone: "+234 806 222 3344",
        cv: "Fatima CV — RN, 4 yrs hospital"
    },
    {
        id: 4,
        name: "Tunde Bakare",
        role: "Driver",
        location: "Lagos",
        exp: "5 yrs",
        skills: "Defensive Driving • Lagos routes",
        status: "Shortlisted",
        jobId: 6,
        phone: "+234 802 555 7788",
        cv: "Tunde CV — Valid licence, 5 yrs"
    },
    {
        id: 5,
        name: "Amaka Nwosu",
        role: "Teacher",
        location: "Enugu",
        exp: "3 yrs",
        skills: "English • Classroom Mgt",
        status: "New",
        jobId: 10,
        phone: "+234 809 111 2233",
        cv: "Amaka CV — B.Ed English"
    },
    {
        id: 6,
        name: "Yusuf Musa",
        role: "Accountant",
        location: "Lagos",
        exp: "4 yrs",
        skills: "Excel • QuickBooks • Audit",
        status: "New",
        jobId: 12,
        phone: "+234 807 444 5566",
        cv: "Yusuf CV — ICAN in view"
    },
];
export default function Dashboard({initialView, onGoRegister}) {
    const [view, setView] = useState(initialView || "home");
    const [user, setUser] = useState(null);
    const [role, setRole] = useState("seeker");
    const [jobs, setJobs] = useState([]);
    const [myJobs, setMyJobs] = useState([]);
    const [applicants, setApplicants] = useState([]);
    const [dashTab, setDashTab] = useState("dashboard");
    const [drawer, setDrawer] = useState(false);
    const [q, setQ] = useState("");
    const [cat, setCat] = useState("All");
    const [loc, setLoc] = useState("All Locations");
    const [sort, setSort] = useState("Newest");
    const [saved, setSaved] = useState(new Set());
    const [applied, setApplied] = useState(new Set());
    const [cancelJob, setCancelJob] = useState(null);
    const [deleteJobTarget, setDeleteJobTarget] = useState(null);
    const [selected, setSelected] = useState(null);
    const [menu, setMenu] = useState(false);
    const [toast, setToast] = useState("");
    const [viewApplicant, setViewApplicant] = useState(null);
    const [profile, setProfile] = useState({
        name: "",
        skills: "React, Design",
        location: "Lagos",
        bio: "I dey find good work for Naija. I sabi my work well.",
        phone: "",
        cv: "My CV.pdf"
    });
    const [settings, setSettings] = useState({
        emailNotif: true,
        smsNotif: false,
        jobAlerts: true,
        publicProfile: true,
        dark: false
    });
    const [postForm, setPostForm] = useState({
        title: "",
        company: "",
        category: "Tech",
        location: "Lagos",
        type: "Full-time",
        salary: "",
        desc: "",
        req: ""
    });
    const [posting, setPosting] = useState(false);
    const showToast = (m) => {
        setToast(m);
        setTimeout(() => setToast(""), 3200);
    };
    useEffect(() => {
        document.body.classList.toggle("dark-mode", settings.dark);
    }, [settings.dark]);
    useEffect(() => {
        if (!isSupabaseReady) return;
        supabase.auth.getSession().then(({data}) => {
            const u = data.session?.user;
            if (!u) return;
            const name = u.user_metadata?.name || u.email.split("@")[0];
            if (u.user_metadata?.role) setRole(u.user_metadata.role);
            setUser({name, email: u.email, role: u.user_metadata?.role || role});
            setProfile(p => ({
                ...p,
                name,
                skills: u.user_metadata?.skills || p.skills,
                location: u.user_metadata?.location || p.location,
                bio: u.user_metadata?.bio || p.bio,
                phone: u.user_metadata?.phone || "",
                cv: u.user_metadata?.cv || p.cv
            }));
            setView("dashboard");
        });
    }, []);
    useEffect(() => {
        if (!isSupabaseReady) return;
        (async () => {
            const {data, error} = await supabase.from("jobs").select("*").order("created_at", {ascending: false});
            if (error || !data) return;
            const real = data.map(mapJob);
            setJobs(real);
            const {data: {session}} = await supabase.auth.getSession();
            if (session?.user) setMyJobs(real.filter(j => j.owner_id === session.user.id));
        })();
    }, [user?.email]);
    useEffect(() => {
        if (!isSupabaseReady) return;
        (async () => {
            const {data: {session}} = await supabase.auth.getSession();
            if (!session?.user) return;
            const {data, error} = await supabase.from("applications").select("*").order("created_at", {ascending: false});
            if (error || !data) return;
            const real = data.map(a => ({
                id: a.id,
                name: a.seeker_name || a.seeker_email,
                role: "Applicant",
                location: a.location || "—",
                exp: "—",
                skills: a.skills || "—",
                status: a.status,
                jobId: a.job_id,
                phone: a.phone || "—",
                cv: a.cv || "—",
                seeker_id: a.seeker_id
            }));
            setApplicants(real);
            setApplied(new Set(data.filter(a => a.seeker_id === session.user.id).map(a => a.job_id)));
        })();
    }, [user?.email]);
    const filtered = useMemo(() => {
        let list = jobs.filter(j => {
            const mq = (j.title + " " + j.company + " " + j.location + " " + j.category).toLowerCase().includes(q.toLowerCase());
            return mq && (cat === "All" || j.category === cat) && (loc === "All Locations" || j.location === loc);
        });
        if (sort === "Highest Salary") list = [...list].sort((a, b) => b.salary - a.salary);
        if (sort === "Lowest Salary") list = [...list].sort((a, b) => a.salary - b.salary);
        if (sort === "Most Viewed") list = [...list].sort((a, b) => b.views - a.views);
        return list;
    }, [jobs, q, cat, loc, sort]);
    const toggleSave = async (id) => {
        const wasSaved = saved.has(id);
        setSaved(p => {
            const n = new Set(p);
            wasSaved ? n.delete(id) : n.add(id);
            return n;
        });

        const {data: {session}} = await supabase.auth.getSession();
        const authUser = session?.user;
        if (!authUser) {
            showToast("Login first to save jobs");
            setSaved(p => {
                const n = new Set(p);
                wasSaved ? n.add(id) : n.delete(id);
                return n;
            });
            return;
        }

        const query = wasSaved
            ? supabase.from("saved_jobs").delete()
                .eq("user_id", authUser.id)
                .eq("job_id", String(id))
            : supabase.from("saved_jobs").insert({
                user_id: authUser.id,
                job_id: String(id)
            });

        const {error} = await query;
        if (error) {
            showToast(error.message);
            setSaved(p => {
                const n = new Set(p);
                wasSaved ? n.add(id) : n.delete(id);
                return n;
            });
        }
    };

    useEffect(() => {
        (async () => {
            const {data: {session}} = await supabase.auth.getSession();
            const authUser = session?.user;
            if (!authUser) return;
            const {data, error} = await supabase
                .from("saved_jobs")
                .select("job_id")
                .eq("user_id", authUser.id);
            if (error) { console.error(error); return; }
            setSaved(new Set((data || []).map(r =>
                /^\d+$/.test(r.job_id) ? Number(r.job_id) : r.job_id
            )));
        })();
    }, [user?.email]);
    const doApply = async (j) => {
        if (!user) { setView("login"); return; }
        if (role === "recruiter") { showToast("Recruiters no fit apply. Login as Job Seeker."); return; }
        if (applied.has(j.id)) { setCancelJob(j); return; }
        if (!j.owner_id) { showToast("Na demo job be this. Apply for real posted jobs."); return; }
        //if (applied.has(j.id)) { showToast("You don already apply"); return; }
        const {data: {session}} = await supabase.auth.getSession();
        const auth = session;
        if (!auth?.user) { setView("login"); return; }
        if (applied.has(j.id)) { setCancelJob(j); return; }
        const {data, error} = await supabase.from("applications").insert({
            job_id: j.id,
            seeker_id: auth.user.id,
            seeker_email: auth.user.email,
            seeker_name: profile.name || user.name,
            phone: profile.phone || null,
            skills: profile.skills,
            location: profile.location,
            cv: profile.cv
        }).select().single();
        if (error) {
            if (error.code === "23505") {
                setApplied(p => new Set(p).add(j.id));
                showToast("You don already apply for this job");
            } else showToast(error.message);
            return;
        }
        setApplied(p => new Set(p).add(j.id));
        setApplicants(p => [{
            id: data.id, name: data.seeker_name || data.seeker_email, role: j.title,
            location: data.location || "—", exp: "—", skills: data.skills || "—",
            status: data.status, jobId: data.job_id, phone: data.phone || "—",
            cv: data.cv || "—", seeker_id: data.seeker_id
        }, ...p]);
        showToast(`✅ Application sent to ${j.company}!`);
        setSelected(null);
    };
    const doCancel = async () => {
        if (!cancelJob) return;
        const {data: {session}} = await supabase.auth.getSession();
        if (!session?.user) { setCancelJob(null); setView("login"); return; }
        const {error} = await supabase.from("applications").delete().eq("job_id", cancelJob.id).eq("seeker_id", session.user.id);
        if (error) { showToast("Cancel no work: " + error.message); return; }
        setApplied(p => { const n = new Set(p); n.delete(cancelJob.id); return n; });
        setApplicants(p => p.filter(a => !(a.jobId === cancelJob.id && a.seeker_id === session.user.id)));
        setCancelJob(null);
        setSelected(null);
        showToast("Application cancelled");
    };
    const doLogin = async (e) => {
        e.preventDefault();
        const email = e.target.email.value;
        const password = e.target.password.value;
        const r = await loginUser({email, password, expectedRole: role});
        if (!r.ok) {
            showToast(r.error || "Login fail. Check email/password.");
            return;
        }
        const name = r.user?.user_metadata?.name || email.split("@")[0];
        setRole(r.role);
        setUser({name, email, role: r.role});
        setProfile(p => ({...p, name}));
        setView("dashboard");
        setDashTab("dashboard");
        showToast(`Welcome, ${name}! 👋`);
    };
    const submitPost = async (e) => {
        e.preventDefault();
        if (!postForm.title || !postForm.company || !postForm.salary) {
            showToast("Fill Title, Company & Salary abeg");
            return;
        }
        const {data: {session}} = await supabase.auth.getSession();
        const auth = session;
        if (!auth?.user) {
            showToast("Login first before you post job");
            return;
        }
        if (posting) return;
        setPosting(true);
        const {data, error} = await supabase.from("jobs").insert({
            title: postForm.title,
            company: postForm.company,
            category: postForm.category,
            location: postForm.location,
            type: postForm.type,
            salary: Number(postForm.salary),
            description: postForm.desc || `We are hiring a ${postForm.title} at ${postForm.company}.`,
            requirements: postForm.req || "Good communication, Ready to resume ASAP",
            tags: [postForm.category, postForm.type, postForm.location],
            owner_id: auth.user.id,
            owner_email: auth.user.email
        }).select().single();
        if (error) {
            setPosting(false);
            showToast(error.message);
            return;
        }
        const nj = mapJob(data);
        setJobs(p => [nj, ...p]);
        setMyJobs(p => [nj, ...p]);
        setPostForm({title: "", company: "", category: "Tech", location: "Lagos", type: "Full-time", salary: "", desc: "", req: ""});
        setDashTab("myjobs");
        showToast("🎉 Job posted! E don save for Supabase.");
        setPosting(false);
    };
    const doDeleteJob = async () => {
        if (!deleteJobTarget) return;
        const job = deleteJobTarget;
        const {data, error} = await supabase.from("jobs").delete().eq("id", job.id).select();
        if (error) { showToast(error.message); return; }
        if (!data?.length) { showToast("Delete no work: no be your job or RLS block am"); return; }
        setJobs(p => p.filter(j => j.id !== job.id));
        setMyJobs(p => p.filter(j => j.id !== job.id));
        setApplicants(p => p.filter(a => a.jobId !== job.id));
        setDeleteJobTarget(null);
        setSelected(null);
        showToast("Job deleted 🗑️");
    };
    const updateApplicant = async (id, status) => {
        if (typeof id === "string") {
            const {error} = await supabase.from("applications").update({status}).eq("id", id);
            if (error) { showToast(error.message); return; }
        }
        setApplicants(p => p.map(a => a.id === id ? {...a, status} : a));
        showToast(status === "Shortlisted" ? "Applicant shortlisted ✅" : "Applicant rejected");
    };
    const myApplicants = role === "recruiter" ? applicants.filter(a => myJobs.some(j => j.id === a.jobId)) : applicants;
    const myApplications = jobs.filter(j => applied.has(j.id));
    const savedJobs = jobs.filter(j => saved.has(j.id));
    const goTab = (t) => {
        setDashTab(t);
        setDrawer(false);
        window.scrollTo({top: 0});
    };
    const Nav = () => (<nav className="side-nav">
        <button className={dashTab === "dashboard" ? "active" : ""} onClick={() => goTab("dashboard")}><span
            className="nav-ico">🏠</span><span className="nav-label">Dashboard</span><i>›</i></button>
        <button className={dashTab === "browse" ? "active" : ""} onClick={() => goTab("browse")}><span
            className="nav-ico">🔍</span><span className="nav-label">Browse Jobs</span><b
            className="count">{jobs.length}</b></button>
        {role === "recruiter" && <>
            <button className={dashTab === "post" ? "active" : ""} onClick={() => goTab("post")}><span
                className="nav-ico">➕</span><span className="nav-label">Post a Job</span><i>›</i></button>
            <button className={dashTab === "myjobs" ? "active" : ""} onClick={() => goTab("myjobs")}><span
                className="nav-ico">🏢</span><span className="nav-label">My Jobs</span><b
                className="count">{myJobs.length}</b></button>
            <button className={dashTab === "applicants" ? "active" : ""} onClick={() => goTab("applicants")}><span
                className="nav-ico">👥</span><span className="nav-label">Applicants</span><b
                className="count">{myApplicants.length}</b></button>
        </>}
        {role === "seeker" && <>
            <button className={dashTab === "saved" ? "active" : ""} onClick={() => goTab("saved")}><span
                className="nav-ico">❤️</span><span className="nav-label">Saved</span><b
                className="count">{jobs.filter(j => saved.has(j.id)).length}</b></button>
            <button className={dashTab === "applications" ? "active" : ""} onClick={() => goTab("applications")}><span
                className="nav-ico">📄</span><span className="nav-label">Applications</span><b
                className="count">{jobs.filter(j => applied.has(j.id)).length}</b></button>
        </>}
        <button className={dashTab === "profile" ? "active" : ""} onClick={() => goTab("profile")}><span
            className="nav-ico">👤</span><span className="nav-label">My Profile</span><i>›</i></button>
        <button className={dashTab === "settings" ? "active" : ""} onClick={() => goTab("settings")}><span
            className="nav-ico">⚙️</span><span className="nav-label">Settings</span><i>›</i></button>
    </nav>);
    if (view === "login") return (<div className="auth-wrap">
        <div className="auth-card">
            <button className="back" onClick={() => setView("home")}>← Back to Home</button>
            <div className="logo big">W<span>ork</span>Naija 🇳🇬</div>
            <span className="v7-badge"><i>◆</i> V7 • PROFESSIONAL NAIJA</span><h1>Welcome back</h1><p
            className="muted">Login to enter your dashboard.</p>
            <div className="role-switch">
                <button className={role === "seeker" ? "on" : ""} onClick={() => setRole("seeker")}>Job Seeker</button>
                <button className={role === "recruiter" ? "on" : ""} onClick={() => setRole("recruiter")}>Recruiter
                </button>
            </div>
            <form onSubmit={doLogin} className="auth-form"><label>Email<input name="email" type="email" placeholder="you@gmail.com" required/></label><label>Password<input name="password" type="password" placeholder="••••••••" required/></label>
                <button className="btn-primary lg w-full" type="submit">Login → Enter Dashboard</button>
            </form>
            <p className="center small">No account? <button className="link-btn" onClick={onGoRegister}>Register + Verify Email →</button></p>
        </div>
        <div className="auth-side"><h2>Your dashboard dey wait.<br/>96+ jobs inside.</h2><p>Login to browse, apply, or
            post job.</p>
            <div className="auth-stats"><span><b>96+</b>Jobs</span><span><b>52</b>Companies</span><span><b>11</b>Categories</span>
            </div>
        </div>
        {toast && <div className="toast">{toast}</div>}</div>);
    if (view === "dashboard") return (<div className="dash">
        <div className={`drawer-bg ${drawer ? "show" : ""}`} onClick={() => setDrawer(false)}/>
        <aside className={`sidebar ${drawer ? "open" : ""}`}>
            <div className="side-top">
                <div className="logo">W<span>ork</span>Naija</div>
                <button className="drawer-close" onClick={() => setDrawer(false)}>✕</button>
            </div>
            <span className="v7-badge"><i>◆</i> V7 • PROFESSIONAL NAIJA</span>
            <div className="profile-card">
                <div className="profile-row">
                    <div className="avatar lg">{(user?.name || "B")[0]}</div>
                    <div className="profile-info"><p className="profile-name">{user?.name}</p><p
                        className="profile-role">{role === "recruiter" ? "Recruiter" : "Job Seeker"} • {profile.location}</p>
                    </div>
                </div>
                <div className="profile-meta"><span className="verified-badge">✓ Verified Account</span><span
                    className="profile-plan">{role === "recruiter" ? "Pro Recruiter" : "Premium Seeker"}</span></div>
                <p className="profile-bio">{role === "recruiter" ? "Post jobs & manage applicants" : "Find & apply for jobs"}</p>
            </div>
            <Nav/>
            <button className="logout" onClick={async () => {
                await logoutUser();
                setUser(null);
                setView("home");
                showToast("You don logout 👋");
            }}>← Logout
            </button>
        </aside>
        <div className="dash-wrap">
            <header className="dash-header">
                <button className="icon-btn" onClick={() => setDrawer(true)} aria-label="Open menu">☰</button>
                <div className="dash-search-mini"><span>🔍</span><input placeholder="Search jobs..." value={q}
                                                                       onChange={e => {
                                                                           setQ(e.target.value);
                                                                           if (dashTab !== "browse") setDashTab("browse");
                                                                       }}/></div>
                <button className="icon-btn bell" aria-label="Notifications">🔔<i>3</i></button>
                <div className="avatar sm" onClick={() => goTab("profile")}>{(user?.name || "B")[0]}</div>
            </header>
            <main className="dash-main">
                {dashTab === "dashboard" && (<>
                    <div className="welcome-banner">
                        <div className="welcome-text"><span
                            className="eyebrow light">GOOD {new Date().getHours() < 12 ? "MORNING" : new Date().getHours() < 17 ? "AFTERNOON" : "EVENING"} • {new Date().toLocaleDateString("en-NG", {
                            weekday: "long",
                            day: "numeric",
                            month: "long"
                        })}</span><h1>Welcome back, {user?.name?.split(" ")[0]}</h1>
                            <p>{role === "recruiter" ? "Post job, see who apply, manage everything here — all in one place." : "Your next job fit dey one click away. Keep going, you dey close."}</p>
                            <div className="banner-btns">
                                <button className="btn-white" onClick={() => goTab("browse")}>Browse Jobs →</button>
                                {role === "recruiter" &&
                                    <button className="btn-gold" onClick={() => goTab("post")}>+ Post a Job</button>}
                            </div>
                        </div>
                        <div className="banner-art">
                            <div className="art-card">
                                <span>🎯</span><b>{role === "recruiter" ? myApplicants.length : applied.size}</b><small>{role === "recruiter" ? "Applicants" : "Applications"}</small>
                            </div>
                            <div className="art-card gold"><span>🔥</span><b>{jobs.length}</b><small>Live Jobs</small>
                            </div>
                        </div>
                    </div>
                    <div className="kpi">{role === "recruiter" ? <>
                        <div className="kpi-card green"><span className="kpi-ico">🏢</span><b>{myJobs.length}</b><small>My
                            Posted Jobs</small><em>+{myJobs.length} this week</em></div>
                        <div className="kpi-card blue"><span
                            className="kpi-ico">👥</span><b>{myApplicants.length}</b><small>Total
                            Applicants</small><em>{myApplicants.filter(a => a.status === "New").length} new today</em>
                        </div>
                        <div className="kpi-card gold"><span
                            className="kpi-ico">⭐</span><b>{myApplicants.filter(a => a.status === "Shortlisted").length}</b><small>Shortlisted</small><em>Ready
                            to interview</em></div>
                        <div className="kpi-card purple"><span className="kpi-ico">👀</span><b>{jobs.length}</b><small>Live
                            Jobs</small><em>On platform</em></div>
                    </> : <>
                        <div className="kpi-card green"><span className="kpi-ico">📄</span><b>{jobs.filter(j => applied.has(j.id)).length}</b><small>Applications
                            Sent</small><em>Keep applying</em></div>
                        <div className="kpi-card blue"><span className="kpi-ico">❤️</span><b>{jobs.filter(j => saved.has(j.id)).length}</b><small>Saved
                            Jobs</small><em>Apply before e close</em></div>
                        <div className="kpi-card gold"><span className="kpi-ico">👀</span><b>{jobs.length}</b><small>Live
                            Jobs</small><em>Updated today</em></div>
                        <div className="kpi-card purple"><span className="kpi-ico">🎯</span><b>86%</b><small>Profile
                            Complete</small><em onClick={() => goTab("profile")}>Complete →</em></div>
                    </>}</div>
                    <div className="dash-split">
                        <div className="dash-col">
                            <div className="section-row">
                                <h2>{role === "recruiter" ? "Recent Applicants" : "Recommended For You"}</h2>
                                <button className="link-btn"
                                        onClick={() => goTab(role === "recruiter" ? "applicants" : "browse")}>View all →
                                </button>
                            </div>
                            {role === "recruiter" ? <div className="applicant-list">{myApplicants.slice(0, 4).map(a => {
                                    const job = jobs.find(j => j.id === a.jobId);
                                    return <div className="applicant-row" key={a.id}>
                                        <div className="avatar">{a.name[0]}</div>
                                        <div className="flex1">
                                            <b>{a.name}</b><span>For: {job?.title || a.role} • {a.location}</span><small>{a.skills}</small>
                                        </div>
                                        <span className={`status ${a.status.toLowerCase()}`}>{a.status}</span>
                                        <button className="btn-outline small-btn" onClick={() => setViewApplicant(a)}>View
                                        </button>
                                    </div>
                                })}{myApplicants.length === 0 &&
                                    <p className="muted">No applicants yet. Post a job first.</p>}</div> :
                                <div className="job-list-compact">{jobs.slice(0, 4).map(j => (
                                    <article className="job-row" key={j.id} onClick={() => setSelected(j)}>
                                        <div className="avatar">{j.company[0]}</div>
                                        <div className="flex1">
                                            <b>{j.title}</b><span>{j.company} • {j.location} • {j.posted}</span></div>
                                        <div className="job-row-right"><b className="salary-sm">{fmt(j.salary)}</b><span
                                            className="type">{j.type}</span></div>
                                        <button className="btn-primary small-btn" onClick={(e) => {
                                            e.stopPropagation();
                                            doApply(j);
                                        }}>{applied.has(j.id) ? "✓ Applied" : "Apply"}</button>
                                    </article>))}</div>}
                        </div>
                        <div className="dash-col side-col">
                            <div className="insight-card"><h3>Tip of the day</h3>
                                <p>{role === "recruiter" ? "Jobs with salary show 3x more applicants. Always put salary." : "Complete profile + apply early morning — recruiters dey check first."}</p>
                            </div>
                            <div className="insight-card dark"><h3>Trending</h3><p>Tech, Driver & Health jobs dey hot
                                this week for Lagos & Abuja.</p>
                                <button className="btn-white small" onClick={() => goTab("browse")}>See Trending →
                                </button>
                            </div>
                            <div className="progress-card"><h3>Your Progress</h3>
                                <div className="progress"><i style={{width: "86%"}}/></div>
                                <p>86% — Add phone number to reach 100%</p>
                                <button className="btn-outline w-full" onClick={() => goTab("profile")}>Complete
                                    Profile
                                </button>
                            </div>
                        </div>
                    </div>
                </>)}
                {dashTab === "browse" && (<>
                    <div className="page-head">
                        <div><h1>Browse Jobs</h1><p>{filtered.length} jobs — search, filter & apply sharp sharp.</p>
                        </div>
                    </div>
                    <div className="filter-bar">
                        <div className="search-big"><span>🔍</span><input placeholder="Search job title, company..."
                                                                         value={q}
                                                                         onChange={e => setQ(e.target.value)}/></div>
                        <select value={loc} onChange={e => setLoc(e.target.value)}>{LOCATIONS.map(l => <option
                            key={l}>{l}</option>)}</select><select value={sort} onChange={e => setSort(e.target.value)}>
                        <option>Newest</option>
                        <option>Highest Salary</option>
                        <option>Lowest Salary</option>
                        <option>Most Viewed</option>
                    </select></div>
                    <div className="cat-row">{CATEGORIES.map(c => <button key={c}
                                                                          className={cat === c ? "cat active" : "cat"}
                                                                          onClick={() => setCat(c)}>{c}</button>)}</div>
                    <div className="grid">{filtered.map(j => (<article className="card" key={j.id}>
                        <div className="card-top">
                            <div className="avatar">{j.company[0]}</div>
                            <button className={saved.has(j.id) ? "heart saved" : "heart"}
                                    onClick={() => toggleSave(j.id)}
                                    aria-label="Save job">{saved.has(j.id) ? "❤️" : "🤍"}</button>
                        </div>
                        <span className="cat-tag">{j.category} • {j.posted} • 👁️ {j.views}</span><h3>{j.title}</h3><p
                        className="company">{j.company} • 📍 {j.location}</p>
                        <div className="meta"><span className="salary">{fmt(j.salary)}<small>/month</small></span><span
                            className="type">{j.type}</span></div>
                        <div className="tags">{j.tags.map(t => <i key={t}>{t}</i>)}</div>
                        <div className="card-actions">
                            <button className="btn-outline" onClick={() => setSelected(j)}>Details</button>
                            <button className="btn-primary"
                                    onClick={() => doApply(j)}>{applied.has(j.id) ? "✓ Applied" : "Apply →"}</button>
                        </div>
                    </article>))}</div>
                    {filtered.length === 0 && <div className="empty"><h3>No job match</h3>
                        <button className="btn-primary" onClick={() => {
                            setQ("");
                            setCat("All");
                            setLoc("All Locations")
                        }}>Clear Filters
                        </button>
                    </div>}</>)}
                {dashTab === "post" && role === "recruiter" && (<>
                    <div className="page-head">
                        <div><h1>Post a Job</h1><p>Put wetin you need — seekers go see am immediately.</p></div>
                    </div>
                    <form className="form-card premium-form" onSubmit={submitPost}>
                        <div className="form-grid"><label>Job Title *<input value={postForm.title}
                                                                            onChange={e => setPostForm({
                                                                                ...postForm,
                                                                                title: e.target.value
                                                                            })}
                                                                            placeholder="e.g. Frontend Developer, Driver"
                                                                            required/></label><label>Company Name
                            *<input value={postForm.company}
                                    onChange={e => setPostForm({...postForm, company: e.target.value})}
                                    placeholder="e.g. PayNest" required/></label><label>Category<select
                            value={postForm.category} onChange={e => setPostForm({
                            ...postForm,
                            category: e.target.value
                        })}>{CATEGORIES.slice(1).map(c => <option key={c}>{c}</option>)}</select></label><label>Location<select
                            value={postForm.location} onChange={e => setPostForm({
                            ...postForm,
                            location: e.target.value
                        })}>{LOCATIONS.slice(1).map(l => <option key={l}>{l}</option>)}</select></label><label>Job
                            Type<select value={postForm.type}
                                        onChange={e => setPostForm({...postForm, type: e.target.value})}>
                                <option>Full-time</option>
                                <option>Part-time</option>
                                <option>Contract</option>
                                <option>Remote</option>
                                <option>Hybrid</option>
                            </select></label><label>Salary (₦ / month) *<input type="number" value={postForm.salary}
                                                                               onChange={e => setPostForm({
                                                                                   ...postForm,
                                                                                   salary: e.target.value
                                                                               })} placeholder="250000"
                                                                               required/></label></div>
                        <label>Job Description<textarea rows={4} value={postForm.desc}
                                                        onChange={e => setPostForm({...postForm, desc: e.target.value})}
                                                        placeholder="Wetin the person go dey do day-to-day?"/></label><label>Requirements
                        (comma separated)<input value={postForm.req}
                                                onChange={e => setPostForm({...postForm, req: e.target.value})}
                                                placeholder="2 years experience, Good communication"/></label>
                        <div className="form-actions">
                            <button className="btn-primary lg" type="submit" disabled={posting}>{posting ? "Posting..." : "Publish Job → Live Now"}</button>
                            <button type="button" className="btn-outline" onClick={() => goTab("myjobs")}>See My Jobs
                            </button>
                        </div>
                        <p className="muted small">Preview: {postForm.title || "Job Title"} • {postForm.salary ? fmt(postForm.salary) + "/month" : "—"}</p>
                    </form>
                </>)}
                {dashTab === "myjobs" && role === "recruiter" && (<>
                    <div className="page-head">
                        <div><h1>My Posted Jobs</h1><p>{myJobs.length} jobs you post.</p></div>
                        <button className="btn-primary" onClick={() => goTab("post")}>+ Post New</button>
                    </div>
                    {myJobs.length === 0 ? <div className="empty"><h3>You never post any job yet</h3>
                        <button className="btn-primary" onClick={() => goTab("post")}>+ Post First Job</button>
                    </div> : <div className="grid">{myJobs.map(j => (
                        <article className="card" key={j.id}><span className="cat-tag">{j.category} • {j.posted}</span>
                            <h3>{j.title}</h3><p className="company">{j.company} • 📍 {j.location}</p>
                            <div className="meta"><span
                                className="salary">{fmt(j.salary)}<small>/month</small></span><span
                                className="type">{j.type}</span></div>
                            <p className="muted small">{applicants.filter(a => a.jobId === j.id).length} applicants</p>
                            <div className="card-actions">
                                <button className="btn-outline" onClick={() => goTab("applicants")}>Applicants →
                                </button>
                                <button className="btn-primary" onClick={() => setSelected(j)}>View Job</button>
                                <button className="btn-outline" style={{color: "#dc2626", borderColor: "#dc2626"}} onClick={() => setDeleteJobTarget(j)}>Delete</button>
                            </div>
                        </article>))}</div>}</>)}
                {dashTab === "applicants" && role === "recruiter" && (<>
                    <div className="page-head">
                        <div><h1>Applicants</h1><p>All people wey apply. Shortlist, reject, view CV.</p></div>
                    </div>
                    <div className="applicant-list">{myApplicants.map(a => {
                        const job = jobs.find(j => j.id === a.jobId);
                        return <div className="applicant-row" key={a.id}>
                            <div className="avatar">{a.name[0]}</div>
                            <div className="flex1">
                                <b>{a.name}</b><span>For: {job?.title || a.role} • {a.location} • {a.exp} • {a.phone}</span><small>{a.skills}</small>
                            </div>
                            <span className={`status ${a.status.toLowerCase()}`}>{a.status}</span>
                            <div className="row-btns">
                                <button className="btn-outline small-btn" onClick={() => setViewApplicant(a)}>View CV
                                </button>
                                <button className="btn-primary small-btn"
                                        onClick={() => updateApplicant(a.id, "Shortlisted")}>Shortlist
                                </button>
                                <button className="btn-danger small-btn"
                                        onClick={() => updateApplicant(a.id, "Rejected")}>Reject
                                </button>
                            </div>
                        </div>
                    })}{myApplicants.length === 0 && <p className="muted">No applicants yet.</p>}</div>
                </>)}
                {dashTab === "saved" && (<>
                    <div className="page-head">
                        <div><h1>Saved Jobs</h1><p>{savedJobs.length} jobs you save.</p></div>
                    </div>
                    {savedJobs.length === 0 ? <div className="empty"><h3>No saved jobs yet</h3>
                        <button className="btn-primary" onClick={() => goTab("browse")}>Browse Jobs →</button>
                    </div> : <div className="grid">{savedJobs.map(j => (
                        <article className="card" key={j.id}><h3>{j.title}</h3><p className="company">{j.company} •
                            📍 {j.location}</p>
                            <div className="meta"><span className="salary">{fmt(j.salary)}</span><span
                                className="type">{j.type}</span></div>
                            <div className="card-actions">
                                <button className="btn-outline" onClick={() => setSelected(j)}>Details</button>
                                <button className="btn-primary" onClick={() => doApply(j)}>Apply →</button>
                            </div>
                        </article>))}</div>}</>)}
                {dashTab === "applications" && (<>
                    <div className="page-head">
                        <div><h1>My Applications</h1><p>{myApplications.length} applications you don send.</p></div>
                    </div>
                    {myApplications.length === 0 ? <div className="empty"><h3>You never apply yet</h3>
                        <button className="btn-primary" onClick={() => goTab("browse")}>Browse Jobs →</button>
                    </div> : <div className="applicant-list">{myApplications.map(j => (
                        <div className="applicant-row" key={j.id}>
                            <div className="avatar">{j.company[0]}</div>
                            <div className="flex1">
                                <b>{j.title}</b><span>{j.company} • {j.location} • {fmt(j.salary)}/month</span><small>Status:
                                Under Review</small></div>
                            <span className="status new">Sent</span>
                            <button className="btn-outline small-btn" onClick={() => setSelected(j)}>View Job</button>
                        </div>))}</div>}</>)}
                {dashTab === "profile" && (<>
                    <div className="page-head">
                        <div><h1>My Profile</h1><p>Wetin recruiters go see.</p></div>
                    </div>
                    <form className="form-card" onSubmit={async (e) => {
                        e.preventDefault();
                        const {error} = await supabase.auth.updateUser({
                            data: {
                                name: profile.name,
                                role,
                                skills: profile.skills,
                                location: profile.location,
                                bio: profile.bio,
                                phone: profile.phone,
                                cv: profile.cv
                            }
                        });
                        if (error) { showToast(error.message); return; }
                        setUser(u => u ? {...u, name: profile.name} : u);
                        showToast("Profile saved ✅");
                        goTab("dashboard");
                    }}>
                        <div className="form-grid"><label>Full Name<input value={profile.name}
                                                                          onChange={e => setProfile({
                                                                              ...profile,
                                                                              name: e.target.value
                                                                          })}/></label><label>Location<input
                            value={profile.location} onChange={e => setProfile({
                            ...profile,
                            location: e.target.value
                        })}/></label><label>Phone<input value={profile.phone}
                                                        onChange={e => setProfile({...profile, phone: e.target.value})}
                                                        placeholder="+234 ..."/></label><label>CV File<input
                            value={profile.cv} onChange={e => setProfile({...profile, cv: e.target.value})}/></label>
                        </div>
                        <label>Skills<input value={profile.skills} onChange={e => setProfile({
                            ...profile,
                            skills: e.target.value
                        })}/></label><label>Bio<textarea rows={3} value={profile.bio}
                                                         onChange={e => setProfile({...profile, bio: e.target.value})}/></label>
                        <button className="btn-primary lg" type="submit">Save Profile ✅</button>
                    </form>
                    <div className="profile-preview">
                        <div className="avatar lg">{(profile.name || "B")[0]}</div>
                        <div className="profile-preview-info"><b>{profile.name || "Your Name"}</b><p
                            className="muted">{profile.skills} • {profile.location}</p><p>{profile.bio}</p>
                            <small>CV: {profile.cv}</small></div>
                    </div>
                </>)}
                {dashTab === "settings" && (<>
                    <div className="page-head">
                        <div><h1>Settings</h1><p>Control your account & notifications.</p></div>
                    </div>
                    <form className="form-card" onSubmit={(e) => {
                        e.preventDefault();
                        showToast("Settings saved ✅");
                    }}>
                        <div className="setting-row">
                            <div><b>Email Notifications</b><small>Get email when recruiter reply</small></div>
                            <label className="switch"><input type="checkbox" checked={settings.emailNotif}
                                                             onChange={e => setSettings({
                                                                 ...settings,
                                                                 emailNotif: e.target.checked
                                                             })}/><span></span></label></div>
                        <div className="setting-row">
                            <div><b>SMS Notifications</b><small>Text alerts for interviews</small></div>
                            <label className="switch"><input type="checkbox" checked={settings.smsNotif}
                                                             onChange={e => setSettings({
                                                                 ...settings,
                                                                 smsNotif: e.target.checked
                                                             })}/><span></span></label></div>
                        <div className="setting-row">
                            <div><b>Job Alerts</b><small>Daily alerts for matching jobs</small></div>
                            <label className="switch"><input type="checkbox" checked={settings.jobAlerts}
                                                             onChange={e => setSettings({
                                                                 ...settings,
                                                                 jobAlerts: e.target.checked
                                                             })}/><span></span></label></div>
                        <div className="setting-row">
                            <div><b>Public Profile</b><small>Allow recruiters to find you</small></div>
                            <label className="switch"><input type="checkbox" checked={settings.publicProfile}
                                                             onChange={e => setSettings({
                                                                 ...settings,
                                                                 publicProfile: e.target.checked
                                                             })}/><span></span></label></div>
                        <div className="setting-row">
                            <div><b>Dark Mode (Dashboard)</b><small>Easy for eye for night</small></div>
                            <label className="switch"><input type="checkbox" checked={settings.dark}
                                                             onChange={e => setSettings({
                                                                 ...settings,
                                                                 dark: e.target.checked
                                                             })}/><span></span></label></div>
                        <div className="form-grid"><label>Display Name<input value={profile.name}
                                                                             onChange={e => setProfile({
                                                                                 ...profile,
                                                                                 name: e.target.value
                                                                             })}/></label><label>Change Password<input
                            type="password" placeholder="New password"/></label></div>
                        <button className="btn-primary lg" type="submit">Save Settings ✅</button>
                        <p className="muted small">Email {settings.emailNotif ? "ON" : "OFF"} •
                            SMS {settings.smsNotif ? "ON" : "OFF"} • Alerts {settings.jobAlerts ? "ON" : "OFF"} •
                            Profile {settings.publicProfile ? "Public" : "Private"} •
                            Dark {settings.dark ? "ON" : "OFF"}</p></form>
                </>)}
            </main>
            <nav className="bottom-nav">
                <button className={dashTab === "dashboard" ? "active" : ""}
                        onClick={() => goTab("dashboard")}>🏠<span>Home</span></button>
                <button className={dashTab === "browse" ? "active" : ""}
                        onClick={() => goTab("browse")}>🔍<span>Jobs</span></button>
                {role === "recruiter" ?
                    <button className="fab" onClick={() => goTab("post")} aria-label="Post job">+</button> :
                    <button className={dashTab === "saved" ? "active" : ""}
                            onClick={() => goTab("saved")}>❤️<span>Saved</span></button>}
                <button className={dashTab === "profile" ? "active" : ""}
                        onClick={() => goTab("profile")}>👤<span>Profile</span></button>
                <button className={dashTab === "settings" ? "active" : ""}
                        onClick={() => goTab("settings")}>⚙️<span>Settings</span></button>
            </nav>
        </div>
        {selected && <Modal j={selected} onClose={() => setSelected(null)} saved={saved} toggleSave={toggleSave}
                            onApply={() => doApply(selected)} applied={applied}/>}
        {viewApplicant && <div className="modal-bg" onClick={() => setViewApplicant(null)}>
            <div className="modal" onClick={e => e.stopPropagation()}>
                <button className="close" onClick={() => setViewApplicant(null)}>✕</button>
                <div className="avatar lg">{viewApplicant.name[0]}</div>
                <h2>{viewApplicant.name}</h2><p
                className="company">{viewApplicant.role} • {viewApplicant.location} • {viewApplicant.exp}</p><p>
                <b>Skills:</b> {viewApplicant.skills}</p><p><b>Phone:</b> {viewApplicant.phone}</p><p>
                <b>CV:</b> {viewApplicant.cv}</p><p><b>Status:</b> {viewApplicant.status}</p>{role === "recruiter" &&
                <div className="modal-actions">
                    <button className="btn-primary" onClick={() => {
                        updateApplicant(viewApplicant.id, "Shortlisted");
                        setViewApplicant(null);
                    }}>Shortlist ✅
                    </button>
                    <button className="btn-danger" onClick={() => {
                        updateApplicant(viewApplicant.id, "Rejected");
                        setViewApplicant(null);
                    }}>Reject
                    </button>
                </div>}</div>
        </div>}
        {cancelJob && <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.6)",zIndex:99999,display:"grid",placeItems:"center",padding:16}} onClick={() => setCancelJob(null)}>
            <div style={{background:"#fff",borderRadius:20,padding:22,maxWidth:640,width:"100%"}} onClick={e => e.stopPropagation()}>
                <h3 style={{marginTop:0}}>Cancel this application?</h3>
                <p style={{opacity:.75}}>You go withdraw your application for <b>{cancelJob.title}</b>{cancelJob.company ? <> at <b>{cancelJob.company}</b></> : null}. Employer no go see am again.</p>
                <div style={{display:"flex",gap:10,justifyContent:"center",marginTop:20}}>
                    <button onClick={() => setCancelJob(null)} style={{padding:"10px 18px",borderRadius:10,border:"1px solid #ccc",background:"transparent",cursor:"pointer"}}>No, keep am</button>
                    <button onClick={doCancel} style={{padding:"10px 18px",borderRadius:10,border:"none",background:"#dc2626",color:"#fff",fontWeight:700,cursor:"pointer"}}>Yes, cancel</button>
                </div>
            </div>
        </div>}
        {deleteJobTarget && <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.6)",zIndex:99999,display:"grid",placeItems:"center",padding:16}} onClick={() => setDeleteJobTarget(null)}>
            <div style={{background:"#fff",borderRadius:20,padding:22,maxWidth:640,width:"100%"}} onClick={e => e.stopPropagation()}>
                <h3 style={{marginTop:0}}>Delete this job?</h3>
                <p style={{opacity:.75}}>You go delete <b>{deleteJobTarget.title}</b>. Applicants for this job go loss too. This one no fit reverse.</p>
                <div style={{display:"flex",gap:10,justifyContent:"center",marginTop:20}}>
                    <button onClick={() => setDeleteJobTarget(null)} style={{padding:"10px 18px",borderRadius:10,border:"1px solid #ccc",background:"transparent",cursor:"pointer"}}>No, keep am</button>
                    <button onClick={doDeleteJob} style={{padding:"10px 18px",borderRadius:10,border:"none",background:"#dc2626",color:"#fff",fontWeight:700,cursor:"pointer"}}>Yes, delete</button>
                </div>
            </div>
        </div>}
        {toast && <div className="toast">{toast}</div>}
    </div>);
    return (<div className="wn">
        <div className="announce">Join 12,000+ Nigerians wey don find work — <b onClick={() => setView("login")}>Login
            to see jobs →</b></div>
        <header className="topbar">
            <div className="topbar-inner">
                <div className="logo">W<span>ork</span>Naija 🇳🇬</div>
                <span className="v7-badge"><i>◆</i> V7 • PROFESSIONAL NAIJA</span>
                <nav className={menu ? "nav open" : "nav"}><a href="#why">Why WorkNaija</a><a
                    href="#cats">Categories</a><a href="#how">How It Works</a><a href="#recruiter">For Recruiters</a>
                </nav>
                <div className="top-actions">
                    <button className="btn-ghost" onClick={() => setView("login")}>Login</button>
                    <button className="btn-primary" onClick={onGoRegister}>Get Started →</button>
                    <button className="hamburger" onClick={() => setMenu(!menu)}>☰</button>
                </div>
            </div>
        </header>
        <section className="hero">
            <div className="hero-grid">
                <div className="hero-left"><span className="badge">Trusted by 12,000+ Nigerians • 4.9 Rating</span>
                    <h1>Find Work Wey <em>Fit You</em><br/>For Naija.</h1><p>Real jobs, real companies, real pay. Login
                        to enter your dashboard — na there jobs dey.</p>
                    <div className="hero-btns">
                        <button className="btn-primary lg" onClick={() => setView("login")}>Enter Dashboard → See Jobs
                        </button>
                        <button className="btn-white lg" onClick={() => {
                            setRole("recruiter");
                            setView("login");
                        }}>I be Recruiter — Post Job
                        </button>
                    </div>
                    <div className="avatars">👩🏾 👨🏾 👩🏾‍🦱 👨🏾‍🦱 <span><b>2,400+</b> people don get job this month</span>
                    </div>
                </div>
                <div className="hero-card">
                    <div className="hero-card-head"><span>Inside Dashboard</span><span className="live">● LIVE</span>
                    </div>
                    <h3>96+ Live Jobs Dey Wait You</h3><p className="muted">Tech • Driver • Teaching • Health • Fashion
                    • Sales & more.</p>
                    <div className="mini-jobs">
                        <div><b>Frontend Developer</b><span>PayNest • ₦680k</span></div>
                        <div><b>Professional Driver</b><span>SwiftRide • ₦190k</span></div>
                        <div><b>Registered Nurse</b><span>HealthPlus • ₦280k</span></div>
                    </div>
                    <button className="btn-primary w-full" onClick={() => setView("login")}>Login to Browse All Jobs →
                    </button>
                    <p className="center small muted">Login takes 30 seconds • Free</p></div>
            </div>
            <div className="hero-stats">
                <div><b>96+</b><span>Live Jobs</span></div>
                <div><b>52</b><span>Companies</span></div>
                <div><b>12k+</b><span>Seekers</span></div>
                <div><b>2,400+</b><span>Hired</span></div>
            </div>
        </section>
        <div className="trust">
            <span>TRUSTED BY</span><b>PayNest</b><b>CrestBank</b><b>SwiftRide</b><b>EduBright</b><b>HealthPlus</b></div>
        <main className="container">
            <section id="why" className="why"><span className="eyebrow">WHY WORKNAIJA</span><h2>Why Nigerians choose
                WorkNaija</h2>
                <div className="why-grid">
                    <div><span>✅</span><h3>Verified Jobs Only</h3><p>We check companies before job go live. No scam.</p>
                    </div>
                    <div><span>⚡</span><h3>Apply in 30 Seconds</h3><p>One click apply inside dashboard.</p></div>
                    <div><span>💰</span><h3>Real Salary Upfront</h3><p>Every job show salary before you apply.</p></div>
                    <div><span>🇳🇬</span><h3>For Every Nigerian</h3><p>From Tech to Driver to Tailor.</p></div>
                </div>
            </section>
            <div id="cats" className="section-head">
                <div><span className="eyebrow">CATEGORIES</span><h2>Categories inside dashboard</h2></div>
            </div>
            <div className="cat-grid">{CATEGORIES.slice(1).map(c => {
                const n = jobs.filter(j => j.category === c).length;
                const icon = {
                    Tech: "💻",
                    Fashion: "👗",
                    Driver: "🚗",
                    Sales: "💼",
                    Teaching: "📚",
                    Marketing: "📣",
                    Finance: "💰",
                    Health: "🏥",
                    Hospitality: "🍽️",
                    Design: "🎨",
                    Engineering: "🏗️"
                }[c];
                return <button key={c} className="cat-card" onClick={() => setView("login")}>
                    <span>{icon}</span><b>{c}</b><small>{n} jobs • Login →</small></button>
            })}</div>
            <section className="testimonials"><span className="eyebrow">SUCCESS STORIES</span><h2>Dem don get job. You
                fit be next.</h2>
                <div className="testi-grid">
                    <div><p>“I apply for Driver job for morning, by evening SwiftRide don call me.”</p><b>Tunde B. —
                        Driver, Lagos</b><span>⭐⭐⭐⭐⭐</span></div>
                    <div><p>“As recruiter, I post Teacher job, I see 12 applicants same day.”</p><b>Mrs. EduBright —
                        Abuja</b><span>⭐⭐⭐⭐⭐</span></div>
                    <div><p>“I don apply for 3 Tech jobs, I get 2 interviews.”</p><b>Adaeze O. —
                        Developer</b><span>⭐⭐⭐⭐⭐</span></div>
                </div>
            </section>
            <section id="how" className="how"><span className="eyebrow light">HOW E DEY WORK</span><h2>From homepage to
                hired in 3 steps</h2>
                <div className="how-grid">
                    <div><span className="num">01</span><h3>Login</h3><p>Enter dashboard as Seeker or Recruiter.</p>
                    </div>
                    <div><span className="num">02</span><h3>Browse / Post</h3><p>Seekers browse & apply. Recruiters
                        post.</p></div>
                    <div><span className="num">03</span><h3>Get Hired</h3><p>Chat, interview, resume, collect pay.</p>
                    </div>
                </div>
            </section>
            <section id="recruiter" className="recruiter">
                <div><span className="coming">FOR RECRUITERS • LIVE</span><h2>Hiring? Post job in 2 minutes.</h2>
                    <p>Login as Recruiter → Post Job → See applicants, shortlist, view CV.</p>
                    <button className="btn-white" onClick={() => {
                        setRole("recruiter");
                        setView("login");
                    }}>Login as Recruiter →
                    </button>
                </div>
                <div className="recruiter-card"><h3>Recruiter Dashboard Get:</h3>
                    <ul>
                        <li>✅ Post Job Yourself</li>
                        <li>✅ See All Applicants</li>
                        <li>✅ Shortlist / Reject</li>
                        <li>✅ View CV & Phone</li>
                    </ul>
                </div>
            </section>
        </main>
        <footer><b>WorkNaija 🇳🇬 •
            V7</b><span>Made for Naija • Lagos • Abuja • Everywhere</span><span>© 2026 WorkNaija</span></footer>
        {cancelJob && <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.6)",zIndex:99999,display:"grid",placeItems:"center",padding:16}} onClick={() => setCancelJob(null)}>
            <div style={{background:"#fff",borderRadius:20,padding:22,maxWidth:640,width:"100%"}} onClick={e => e.stopPropagation()}>
                <h3 style={{marginTop:0}}>Cancel this application?</h3>
                <p style={{opacity:.75}}>You go withdraw your application for <b>{cancelJob.title}</b>{cancelJob.company ? <> at <b>{cancelJob.company}</b></> : null}. Employer no go see am again.</p>
                <div style={{display:"flex", gap:10, justifyContent:"center", marginTop:20}}>
                    <button onClick={() => setCancelJob(null)} style={{padding:"10px 18px", borderRadius:10, border:"1px solid #ccc", background:"transparent", cursor:"pointer"}}>No, keep am</button>
                    <button onClick={doCancel} style={{padding:"10px 18px", borderRadius:10, border:"none", background:"#dc2626", color:"#fff", fontWeight:700, cursor:"pointer"}}>Yes, cancel</button>
                </div>
            </div>
        </div>}
        {toast && <div className="toast">{toast}</div>}</div>);
}

function Modal({j, onClose, saved, toggleSave, onApply, applied}) {
    return <div className="modal-bg" onClick={onClose}>
        <div className="modal" onClick={e => e.stopPropagation()}>
            <button className="close" onClick={onClose}>✕</button>
            <span className="cat-tag">{j.category} • {j.type} • 👁️ {j.views}</span><h2>{j.title}</h2><p
            className="company">{j.company} • 📍 {j.location}</p><h3
            className="salary big-salary">{fmt(j.salary)}/month</h3><p>{j.desc}</p><h4>Requirements</h4>
            <ul>{j.req.map(r => <li key={r}>{r}</li>)}</ul>
            <div className="modal-actions">
                <button className="btn-primary big"
                        onClick={onApply}>{applied.has(j.id) ? "✓ Applied · Cancel" : "Apply Now →"}</button>
                <button className="btn-outline"
                        onClick={() => toggleSave(j.id)}>{saved.has(j.id) ? "❤️ Saved" : "🤍 Save Job"}</button>
            </div>
        </div>
    </div>;
}

