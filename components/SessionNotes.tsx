import React from 'react';
import { FileTextIcon } from './IconComponents';

interface SessionNotesProps {
    notes: string;
    onNotesChange: (notes: string) => void;
}

export const SessionNotes: React.FC<SessionNotesProps> = ({ notes, onNotesChange }) => {
    return (
        <div>
            <label htmlFor="session-notes" className="flex items-center gap-2 mb-2 text-base font-semibold text-white">
                <FileTextIcon className="w-5 h-5 text-brand-muted" />
                Interviewer Notes
            </label>
            <textarea
                id="session-notes"
                value={notes}
                onChange={(e) => onNotesChange(e.target.value)}
                placeholder="Type your notes here..."
                className="w-full h-24 bg-brand-bg border border-brand-border rounded-md px-3 py-2 text-brand-secondary focus:outline-none focus:ring-2 focus:ring-brand-primary resize-none"
            />
        </div>
    );
};