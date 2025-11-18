
import React from 'react';
import { CadenceData } from '../types';
import { AnalysisCard } from './AnalysisCard';
import { ClockIcon } from './IconComponents';

interface CadenceAnalysisProps {
  cadenceData: CadenceData;
  statusMessage: string;
}

export const CadenceAnalysis: React.FC<CadenceAnalysisProps> = ({ cadenceData, statusMessage }) => {
    const { preSpeechPause, speechDuration, riskScore } = cadenceData;
    
    const getRiskColor = (score: number) => {
        if (score > 66) return 'text-brand-danger';
        if (score > 33) return 'text-brand-warning';
        return 'text-brand-success';
    };

    const getPauseColor = (pause: number) => {
        if (pause > 4) return 'bg-brand-danger';
        if (pause > 2) return 'bg-brand-warning';
        return 'bg-brand-success';
    }

    return (
        <AnalysisCard title="Cognitive Cadence" icon={<ClockIcon />}>
            <div className="space-y-4">
                 <div className="w-full h-24 bg-brand-bg p-3 rounded-lg border border-brand-border flex items-center justify-center">
                    <p className="text-lg font-medium text-brand-primary text-center">{statusMessage}</p>
                 </div>
                
                <div>
                    <h3 className="font-semibold text-white mb-2">Pause Before Speaking</h3>
                    <div className="w-full bg-brand-bg rounded-full h-6 border border-brand-border p-1">
                        <div 
                           className={`h-full rounded-full transition-all duration-500 ${getPauseColor(preSpeechPause)}`}
                           style={{ width: `${Math.min((preSpeechPause / 10) * 100, 100)}%`}}
                        ></div>
                    </div>
                    <p className="text-right text-sm mt-1 text-brand-muted">{(preSpeechPause).toFixed(2)} seconds</p>
                </div>
                
                <div>
                    <h3 className="font-semibold text-white mb-2">Uninterrupted Speech Duration</h3>
                     <div className="w-full bg-brand-bg rounded-full h-6 border border-brand-border p-1">
                        <div 
                           className="bg-brand-primary h-full rounded-full transition-all duration-500"
                           style={{ width: `${Math.min((speechDuration / 30) * 100, 100)}%`}}
                        ></div>
                    </div>
                    <p className="text-right text-sm mt-1 text-brand-muted">{(speechDuration).toFixed(2)} seconds</p>
                </div>

                <div className="flex justify-between items-center bg-brand-bg p-3 rounded-lg">
                    <span className="font-semibold text-white">Unnatural Pattern Score:</span>
                    <span className={`text-2xl font-bold ${getRiskColor(riskScore)}`}>
                        {riskScore.toFixed(0)}
                    </span>
                </div>
            </div>
        </AnalysisCard>
    );
};