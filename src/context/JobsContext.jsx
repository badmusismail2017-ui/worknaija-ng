import React from 'react';
import {createContext, useContext, useState, useEffect, useMemo} from 'react';
import {supabase, isSupabaseReady} from '../services/supabaseClient.js';
import {notifyNewJob} from '../services/emailService.js';

const Ctx = createContext(null);
export const MOCK_APPLICANTS = [
    {
        id: 1,
        name: 'Adaeze Okafor',
        role: 'Frontend Developer',
        location: 'Lagos',
        exp: '3 yrs',
        skills: 'React • TypeScript • Tailwind',
        status: 'New',
        jobId: 1,
        phone: '+234 803 123 4567',
        cv: 'Adaeze CV — React, 3 projects, BSc Computer Science'
    },
    {
        id: 2,
        name: 'Chinedu Eze',
        role: 'Frontend Developer',
        location: 'Abuja',
        exp: '2 yrs',
        skills: 'React • JavaScript',
        status: 'New',
        jobId: 1,
        phone: '+234 805 987 6543',
        cv: 'Chinedu CV — 2 yrs, 5 apps'
    },
    {
        id: 3,
        name: 'Fatima Bello',
        role: 'Nurse',
        location: 'Kano',
        exp: '4 yrs',
        skills: 'ICU • Patient Care',
        status: 'Reviewed',
        jobId: 13,
        phone: '+234 806 222 3344',
        cv: 'Fatima CV — RN, 4 yrs hospital'
    },
    {
        id: 4,
        name: 'Tunde Bakare',
        role: 'Driver',
        location: 'Lagos',
        exp: '5 yrs',
        skills: 'Defensive Driving • Lagos routes',
        status: 'Shortlisted',
        jobId: 6,
        phone: '+234 802 555 7788',
        cv: 'Tunde CV — Valid licence, 5 yrs'
    },
    {
        id: 5,
        name: 'Amaka Nwosu',
        role: 'Teacher',
        location: 'Enugu',
        exp: '3 yrs',
        skills: 'English • Classroom Mgt',
        status: 'New',
        jobId: 10,
        phone: '+234 809 111 2233',
        cv: 'Amaka CV — B.Ed English'
    },
    {
        id: 6,
        name: 'Yusuf Musa',
        role: 'Accountant',
        location: 'Lagos',
        exp: '4 yrs',
        skills: 'Excel • QuickBooks • Audit',
        status: 'New',
        jobId: 12,
        phone: '+234 807 444 5566',
        cv: 'Yusuf CV — ICAN in view'
    },
];

export function JobsProvider({children}) {
    const [jobs, setJobs] = useState([]);
    const [myJobs, setMyJobs] = useState(() => JSON.parse(localStorage.getItem('wn_myjobs') || '[]'));
    const [applicants, setApplicants] = useState([]);
    const [saved, setSaved] = useState(new Set(JSON.parse(localStorage.getItem('wn_saved') || '[]')));
    const [applied, setApplied] = useState(new Set(JSON.parse(localStorage.getItem('wn_applied') || '[]')));
    useEffect(() => {
        localStorage.setItem('wn_jobs', JSON.stringify(jobs))
    }, [jobs]);
    useEffect(() => {
        localStorage.setItem('wn_myjobs', JSON.stringify(myJobs))
    }, [myJobs]);
    useEffect(() => {
        localStorage.setItem('wn_applicants', JSON.stringify(applicants))
    }, [applicants]);
    useEffect(() => {
        localStorage.setItem('wn_saved', JSON.stringify([...saved]))
    }, [saved]);
    useEffect(() => {
        localStorage.setItem('wn_applied', JSON.stringify([...applied]))
    }, [applied]);
    // Supabase Realtime: recruiter job appears for ALL seekers instantly
    useEffect(() => {
        if (!isSupabaseReady) return;
        (async () => {
            const {data} = await supabase.from('jobs').select('*').order('created_at', {ascending: false});
            if (data) {
                const mapped = data.map(j => ({
                    id: j.id,
                    owner_id: j.owner_id || j.recruiter_id,
                    title: j.title,
                    company: j.company,
                    category: j.category,
                    location: j.location,
                    type: j.type,
                    salary: Number(j.salary),
                    posted: j.posted || 'Just now',
                    views: j.views || 1,
                    featured: j.featured,
                    tags: j.tags || [],
                    desc: j.description || '',
                    req: j.requirements || []
                }));
                setJobs(mapped);
            }
        })();
        const ch = supabase.channel('jobs-realtime').on('postgres_changes', {
            event: 'INSERT',
            schema: 'public',
            table: 'jobs'
        }, payload => {
            const j = payload.new;
            const nj = {
                id: j.id,
                title: j.title,
                company: j.company,
                category: j.category,
                location: j.location,
                type: j.type,
                salary: Number(j.salary),
                posted: 'Just now',
                views: 1,
                featured: false,
                tags: j.tags || [],
                desc: j.description || '',
                req: j.requirements || []
            };
            setJobs(p => [nj, ...p.filter(x => x.id !== nj.id)]);
        }).subscribe();
        return () => supabase.removeChannel(ch);
    }, []);
    const addJob = async (job, recruiterId) => {
        setJobs(p => [job, ...p]);
        setMyJobs(p => [job, ...p]);
        if (isSupabaseReady) {
            await supabase.from('jobs').insert({
                title: job.title,
                company: job.company,
                category: job.category,
                location: job.location,
                type: job.type,
                salary: job.salary,
                description: job.desc,
                requirements: job.req,
                tags: job.tags,
                recruiter_id: recruiterId || null
            });
        }
        await notifyNewJob(job);
        return job;
    };
    const value = useMemo(() => ({
        jobs,
        setJobs,
        myJobs,
        setMyJobs,
        applicants,
        setApplicants,
        saved,
        setSaved,
        applied,
        setApplied,
        addJob
    }), [jobs, myJobs, applicants, saved, applied]);
    return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useJobs = () => useContext(Ctx);

