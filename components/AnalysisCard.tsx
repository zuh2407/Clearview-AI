import React from 'react';

interface AnalysisCardProps {
  title: string;
  icon: React.ReactNode;
  children: React.ReactNode;
}

export const AnalysisCard: React.FC<AnalysisCardProps> = ({ title, icon, children }) => {
  return (
    <div className="bg-gradient-to-br from-brand-surface to-brand-bg border border-brand-border rounded-lg p-4 h-full shadow-lg transition-all duration-300 hover:border-brand-primary/50 hover:shadow-brand-primary/10">
      <div className="flex items-center gap-3 mb-4">
        <div className="text-brand-primary">
          {icon}
        </div>
        <h2 className="text-xl font-bold text-white">{title}</h2>
      </div>
      <div>{children}</div>
    </div>
  );
};