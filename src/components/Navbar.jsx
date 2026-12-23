import React from 'react';

export default function Navbar({onLogin}) {
    return (<header className='topbar'>
        <div className='topbar-inner'>
            <div className='logo'>W<span>ork</span>Naija 🇳🇬</div>
            <span className='v7-badge'><i>◆</i> V7 • PROFESSIONAL NAIJA</span>
            <div className='top-actions'>
                <button className='btn-ghost' onClick={onLogin}>Login</button>
                <button className='btn-primary' onClick={onLogin}>Get Started →</button>
            </div>
        </div>
    </header>);
}

