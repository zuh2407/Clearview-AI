import React from 'react';
import { ShieldCheckIcon } from './IconComponents';

export const Header: React.FC = () => {
  return (
    <header className="bg-gradient-to-r from-brand-surface to-brand-bg border-b border-brand-border p-4 shadow-md no-print">
      <div className="container mx-auto flex items-center justify-center text-center sm:text-left sm:justify-start gap-4">
        <ShieldCheckIcon className="w-10 h-10 text-brand-primary flex-shrink-0" />
        <div>
            <h1 className="text-2xl font-bold text-white">Interview Integrity Monitoring Engine (IIME)</h1>
            <p className="text-brand-muted hidden sm:block">Real-Time AI-Usage Detection & Behavioral Analysis</p>
        </div>
      </div>
    </header>
  );
};