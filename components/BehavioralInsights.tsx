
import React from 'react';
import { BehavioralData } from '../types';
import { AnalysisCard } from './AnalysisCard';
import { BrainCircuitIcon } from './IconComponents';

interface BehavioralInsightsProps {
  behavioralData: BehavioralData;
}

const RadialProgress: React.FC<{ label: string; value: number; color: string }> = ({ label, value, color }) => {
    const circumference = 2 * Math.PI * 45;
    const offset = circumference - (value / 100) * circumference;

    return (
        <div className="flex flex-col items-center">
            <div className="relative w-28 h-28">
                <svg className="w-full h-full" viewBox="0 0 100 100">
                    <circle
                        className="text-brand-border"
                        strokeWidth="10"
                        stroke="currentColor"
                        fill="transparent"
                        r="45"
                        cx="50"
                        cy="50"
                    />
                    <circle
                        className={color}
                        strokeWidth="10"
                        strokeDasharray={circumference}
                        strokeDashoffset={offset}
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="transparent"
                        r="45"
                        cx="50"
                        cy="50"
                        style={{ transform: 'rotate(-90deg)', transformOrigin: '50% 50%' }}
                    />
                </svg>
                <span className="absolute inset-0 flex items-center justify-center text-xl font-bold text-white">
                    {Math.round(value)}%
                </span>
            </div>
            <p className="mt-2 font-semibold text-brand-secondary">{label}</p>
        </div>
    );
};

export const BehavioralInsights: React.FC<BehavioralInsightsProps> = ({ behavioralData }) => {
    const { confidence, stress, hesitation } = behavioralData;
    
    return (
        <AnalysisCard title="Behavioral Insights" icon={<BrainCircuitIcon />}>
             <div className="flex justify-around items-center h-full pt-4">
                <RadialProgress label="Confidence" value={confidence} color="text-brand-success" />
                <RadialProgress label="Stress" value={stress} color="text-brand-warning" />
                <RadialProgress label="Hesitation" value={hesitation} color="text-brand-danger" />
            </div>
        </AnalysisCard>
    );
};