import React from 'react';
import { UserRole } from '../types';
import { ShieldCheckIcon, UserCheckIcon, UserIcon } from './IconComponents';

interface RoleSelectionProps {
    onSelectRole: (role: UserRole) => void;
}

const RoleCard: React.FC<{
    icon: React.ReactNode;
    title: string;
    description: string;
    onClick: () => void;
}> = ({ icon, title, description, onClick }) => (
    <button
        onClick={onClick}
        className="group bg-gradient-to-br from-brand-surface to-brand-bg/50 border border-brand-border rounded-lg p-8 text-left w-full h-full flex flex-col hover:border-brand-primary transition-all duration-300 transform hover:-translate-y-2 hover:shadow-2xl hover:shadow-brand-primary/20"
    >
        <div className="flex items-center gap-4 mb-4">
            <div className="bg-brand-primary/10 text-brand-primary p-3 rounded-lg transition-colors duration-300 group-hover:bg-brand-primary group-hover:text-white">{icon}</div>
            <h3 className="text-2xl font-bold text-white">{title}</h3>
        </div>
        <p className="text-brand-muted flex-grow mb-6">{description}</p>
        <div className="text-right text-brand-primary font-semibold mt-4 transition-transform duration-300 group-hover:translate-x-1 flex justify-end items-center gap-2">
            Select Role
            <span className="transform transition-transform duration-300 group-hover:translate-x-1">&rarr;</span>
        </div>
    </button>
);

export const RoleSelection: React.FC<RoleSelectionProps> = ({ onSelectRole }) => {
    return (
        <div className="w-full max-w-5xl mx-auto animate-fade-in">
             <div className="text-center mb-12">
                <ShieldCheckIcon className="w-16 h-16 text-brand-primary mx-auto mb-4" />
                <h1 className="text-5xl font-bold text-white mb-4 tracking-tight">IIME Platform</h1>
                <p className="text-xl text-brand-muted max-w-3xl mx-auto">
                    The next generation of interview technology. Conduct interviews with confidence using real-time behavioral analysis and AI-usage detection.
                </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <RoleCard
                    icon={<UserCheckIcon className="w-8 h-8" />}
                    title="Join as Interviewer"
                    description="Access the full monitoring dashboard, create a new session, analyze candidate behavior in real-time, and generate a final integrity report."
                    onClick={() => onSelectRole('interviewer')}
                />
                <RoleCard
                    icon={<UserIcon className="w-8 h-8" />}
                    title="Join as Candidate"
                    description="Connect to a secure interview session using a Session ID. This will activate your camera and microphone for a seamless interview experience."
                    onClick={() => onSelectRole('candidate')}
                />
            </div>
        </div>
    );
};