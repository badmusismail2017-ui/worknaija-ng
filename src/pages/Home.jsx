import React from 'react';
import {useAuth} from '../context/AuthContext.jsx';
// Home = original V7 homepage markup preserved. See Dashboard.jsx for dashboard, Login/Register/Verify for auth.
export default function Home({onEnter}) {
    const {setRole} = useAuth();
    return (<div className='wn'>
        <div className='announce'>Join 12,000+ Nigerians wey don find work — <b onClick={onEnter}>Login to see jobs
            →</b></div>
        <section className='hero'>
            <div className='hero-grid'>
                <div className='hero-left'><span className='badge'>Trusted by 12,000+ Nigerians • 4.9 Rating</span>
                    <h1>Find Work Wey <em>Fit You</em><br/>For Naija.</h1><p>Real jobs, real companies, real pay. Login
                        to enter your dashboard — na there jobs dey.</p>
                    <div className='hero-btns'>
                        <button className='btn-primary lg' onClick={onEnter}>Enter Dashboard → See Jobs</button>
                        <button className='btn-white lg' onClick={() => {
                            setRole('recruiter');
                            onEnter();
                        }}>I be Recruiter — Post Job
                        </button>
                    </div>
                    <div className='avatars'>👩🏾 👨🏾 👩🏾‍🦱 👨🏾‍🦱 <span><b>2,400+</b> people don get job this month</span>
                    </div>
                </div>
                <div className='hero-card'>
                    <div className='hero-card-head'><span>Inside Dashboard</span><span className='live'>● LIVE</span>
                    </div>
                    <h3>96+ Live Jobs Dey Wait You</h3><p className='muted'>Tech • Driver • Teaching • Health • Fashion
                    • Sales & more.</p>
                    <button className='btn-primary w-full' onClick={onEnter}>Login to Browse All Jobs →</button>
                    <p className='center small muted'>Login takes 30 seconds • Free • Email verification</p></div>
            </div>
        </section>
    </div>);
}

