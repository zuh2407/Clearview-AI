import React from 'react';
import { LinguisticData } from '../types';
import { AnalysisCard } from './AnalysisCard';
import { SpeechIcon } from './IconComponents';

interface LinguisticAnalysisProps {
  transcript: string;
  linguisticData: LinguisticData;
  isProcessing: boolean;
}

export const LinguisticAnalysis: React.FC<LinguisticAnalysisProps> = ({ transcript, linguisticData, isProcessing }) => {
    const getRiskColor = (score: number) => {
        if (score > 66) return 'text-brand-danger';
        if (score > 33) return 'text-brand-warning';
        return 'text-brand-success';
    };

    return (
        <AnalysisCard title="Linguistic Signature" icon={<SpeechIcon />}>
            <div className="space-y-4">
                <div>
                    <h3 className="font-semibold text-white mb-2">Live Transcript</h3>
                    <div className="w-full h-32 bg-brand-bg p-3 rounded-lg border border-brand-border text-brand-secondary overflow-y-auto">
                        {transcript || <span className="text-brand-muted">Awaiting speech input...</span>}
                    </div>
                </div>

                 <div>
                    <h3 className="font-semibold text-white mb-2">Key Indicators Detected</h3>
                    <div className="flex flex-wrap gap-2 min-h-[52px]">
                        {linguisticData.keyIndicators && linguisticData.keyIndicators.length > 0 ? (
                            linguisticData.keyIndicators.map((indicator, index) => (
                                <span key={index} className="bg-brand-warning/10 text-brand-warning border border-brand-warning/30 text-xs font-medium px-2.5 py-1 rounded-full">
                                    {indicator}
                                </span>
                            ))
                        ) : (
                            <p className="text-sm text-brand-muted pl-1">None</p>
                        )}
                    </div>
                </div>

                <div>
                    <h3 className="font-semibold text-white mb-2">Gemini AI Analysis</h3>
                     <div className="w-full h-20 bg-brand-bg p-3 rounded-lg border border-brand-border flex items-center justify-center">
                        {isProcessing ? (
                             <div className="flex items-center gap-2 text-brand-muted">
                                <svg className="animate-spin h-5 w-5 text-brand-primary" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                <span>Processing...</span>
                             </div>
                        ) : (
                            <p className="text-sm text-center text-brand-muted">{linguisticData.analysis}</p>
                        )}
                    </div>
                </div>

                <div className="flex justify-between items-center bg-brand-bg p-3 rounded-lg">
                    <span className="font-semibold text-white">AI-Likeness Score:</span>
                    <span className={`text-2xl font-bold ${getRiskColor(linguisticData.riskScore)}`}>
                        {linguisticData.riskScore.toFixed(0)}
                    </span>
                </div>
            </div>
        </AnalysisCard>
    );
};