
import React from 'react';
import { DeviceData } from '../types';
import { AnalysisCard } from './AnalysisCard';
import { KeyboardIcon } from './IconComponents';

interface DeviceAnalysisProps {
  deviceData: DeviceData;
}

const StatBox: React.FC<{ value: number; label: string }> = ({ value, label }) => (
    <div className="bg-brand-bg p-4 rounded-lg text-center border border-brand-border">
        <p className="text-4xl font-bold text-brand-primary">{value}</p>
        <p className="text-sm font-semibold text-brand-muted">{label}</p>
    </div>
);


export const DeviceAnalysis: React.FC<DeviceAnalysisProps> = ({ deviceData }) => {
    const { riskScore, keyboardBursts, appSwitches, lastEvent } = deviceData;

    const getRiskColor = (score: number) => {
        if (score > 66) return 'text-brand-danger';
        if (score > 33) return 'text-brand-warning';
        return 'text-brand-success';
    };

    return (
        <AnalysisCard title="Device & Environment" icon={<KeyboardIcon />}>
            <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                    <StatBox value={keyboardBursts} label="Keyboard Bursts" />
                    <StatBox value={appSwitches} label="App Switches" />
                </div>
                <div>
                    <h3 className="font-semibold text-white mb-1">Last Event</h3>
                    <div className="w-full bg-brand-bg p-3 rounded-lg border border-brand-border min-h-[48px]">
                        <p className="text-sm text-brand-secondary">{lastEvent}</p>
                    </div>
                </div>
                <div className="flex justify-between items-center bg-brand-bg p-3 rounded-lg">
                    <span className="font-semibold text-white">Device Risk Score:</span>
                    <span className={`text-2xl font-bold ${getRiskColor(riskScore)}`}>
                        {riskScore.toFixed(0)}
                    </span>
                </div>
            </div>
        </AnalysisCard>
    );
};