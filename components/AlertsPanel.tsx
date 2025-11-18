
import React from 'react';
import { Alert } from '../types';
import { AlertTriangle, Zap } from './IconComponents';

const AlertItem: React.FC<{ alert: Alert }> = ({ alert }) => {
    const isDanger = alert.type === 'danger';
    return (
        <div className="flex items-start gap-3 p-2 border-b border-brand-border/50 last:border-b-0">
            {isDanger ? (
                <AlertTriangle className="w-5 h-5 text-brand-danger mt-1 flex-shrink-0" />
            ) : (
                <Zap className="w-5 h-5 text-brand-warning mt-1 flex-shrink-0" />
            )}
            <div>
                <p className={`font-semibold ${isDanger ? 'text-white' : 'text-brand-secondary'}`}>{alert.message}</p>
                <p className="text-xs text-brand-muted">{alert.timestamp}</p>
            </div>
        </div>
    );
};


export const AlertsPanel: React.FC<{ alerts: Alert[] }> = ({ alerts }) => {
    return (
        <div className="bg-brand-surface border border-brand-border rounded-lg p-4 flex flex-col h-full">
            <h2 className="text-xl font-bold text-white mb-2">Real-Time Alerts</h2>
            <div className="flex-grow bg-brand-bg rounded-lg overflow-y-auto min-h-[100px]">
                {alerts.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <p className="text-brand-muted">No alerts yet.</p>
                    </div>
                ) : (
                    [...alerts].reverse().map(alert => <AlertItem key={alert.id} alert={alert} />)
                )}
            </div>
        </div>
    );
};