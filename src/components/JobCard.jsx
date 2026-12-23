import React from 'react';
import {fmt} from '../utils/helpers.js';

export default function JobCard({j, saved, applied, onSave, onApply, onOpen}) {
    return (<article className='card'>
        <div className='card-top'>
            <div className='avatar'>{j.company[0]}</div>
            <button className={saved ? 'heart saved' : 'heart'}
                    onClick={() => onSave(j.id)}>{saved ? '❤️' : '🤍'}</button>
        </div>
        <span className='cat-tag'>{j.category} • {j.posted} • 👁️ {j.views}</span><h3
        onClick={() => onOpen(j)}>{j.title}</h3><p className='company'>{j.company} • 📍 {j.location}</p>
        <div className='meta'><span className='salary'>{fmt(j.salary)}<small>/month</small></span><span
            className='type'>{j.type}</span></div>
        <p className='muted small'>{j.desc}</p>
        <div className='card-actions'>
            <button className='btn-outline' onClick={() => onOpen(j)}>Details</button>
            <button className='btn-primary' onClick={() => onApply(j)}>{applied ? '✓ Applied' : 'Apply →'}</button>
        </div>
    </article>);
}

