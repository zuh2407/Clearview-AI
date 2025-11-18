import React, { useState } from 'react';
import { CopyIcon } from './IconComponents';

interface ConnectionPanelProps {
    sessionId: string;
}

export const ConnectionPanel: React.FC<ConnectionPanelProps> = ({ sessionId }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = () => {
        navigator.clipboard.writeText(sessionId);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    return (
        <div className="bg-brand-surface border border-brand-border rounded-lg p-6 w-full shadow-lg">
            <h2 className="text-2xl font-bold text-white mb-4">Create New Interview Session</h2>
            <p className="text-brand-muted mb-6">Share the following session details with the candidate. They will need to enter the Session ID into their Candidate Client App to connect.</p>
            
            <div className="flex flex-col md:flex-row items-center gap-6">
                {/* QR Code Placeholder */}
                <div className="w-36 h-36 bg-white p-2 rounded-lg flex items-center justify-center flex-shrink-0">
                    <svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 38 38" fill="#161B22">
                        <path d="M0 0h11v11H0zM4 4h3v3H4zM14 0h3v3h-3zM0 14h3v3H0zM14 14h3v3h-3zM27 0h11v11H27zM31 4h3v3h-3zM14 27h3v3h-3zM0 27h11v11H0zM4 31h3v3H4zM27 27h11v11H27zM31 31h3v3h-3zM27 14h3v3h-3z"></path>
                    </svg>
                </div>

                <div className="w-full text-left">
                    <label htmlFor="sessionId" className="block text-sm font-medium text-brand-secondary mb-2">Unique Session ID</label>
                    <div className="flex">
                        <input
                            id="sessionId"
                            type="text"
                            readOnly
                            value={sessionId}
                            className="w-full bg-brand-bg border border-brand-border rounded-l-md px-4 py-2 text-lg font-mono tracking-widest text-white focus:outline-none"
                        />
                        <button
                            onClick={handleCopy}
                            className="bg-brand-primary/20 text-brand-primary px-4 py-2 rounded-r-md font-semibold hover:bg-brand-primary/40 transition-colors flex items-center gap-2"
                        >
                            <CopyIcon className="w-5 h-5" />
                            <span>{copied ? 'Copied!' : 'Copy'}</span>
                        </button>
                    </div>
                     <p className="text-xs text-brand-muted mt-2">This is a single-use ID for this interview session only.</p>
                </div>
            </div>
        </div>
    );
};