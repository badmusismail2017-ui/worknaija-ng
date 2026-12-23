import React from 'react';
import {useJobs} from '../context/JobsContext.jsx';
import JobCard from '../components/JobCard.jsx';

export default function BrowseJobs({filtered, onSave, onApply, onOpen}) {
    const {saved, applied} = useJobs();
    return (<div className='grid'>{filtered.map(j => <JobCard key={j.id} j={j} saved={saved.has(j.id)}
                                                              applied={applied.has(j.id)} onSave={onSave}
                                                              onApply={onApply} onOpen={onOpen}/>)}</div>);
}

