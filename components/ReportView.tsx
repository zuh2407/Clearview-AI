import React from 'react';
import { AnalysisState, Alert } from '../types';
import { ShieldCheckIcon, DownloadIcon, FileTextIcon, AlertTriangle, Zap } from './IconComponents';

interface ReportViewProps {
    reportData: AnalysisState;
    onReset: () => void;
}

const ReportSection: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
    <div className="mb-6">
        <h3 className="text-xl font-bold text-brand-primary border-b-2 border-brand-primary/50 pb-2 mb-3">{title}</h3>
        {children}
    </div>
);

const Metric: React.FC<{ label: string; value: string | number; className?: string }> = ({ label, value, className = '' }) => (
    <div className="flex justify-between items-center py-2 border-b border-brand-border/50">
        <span className="font-semibold text-brand-secondary">{label}</span>
        <span className={`font-bold text-white ${className}`}>{value}</span>
    </div>
);

export const ReportView: React.FC<ReportViewProps> = ({ reportData, onReset }) => {
    
    const getRiskColor = (score: number) => {
        if (score > 66) return 'text-brand-danger';
        if (score > 33) return 'text-brand-warning';
        return 'text-brand-success';
    };

    const handlePrint = () => {
        window.print();
    };

    const { overallRisk, alerts, sessionNotes, gazeData, cadenceData, linguisticData, deviceData, behavioralData } = reportData;

    return (
        <>
            {/* On-screen view */}
            <div className="w-full max-w-4xl mx-auto bg-brand-surface border border-brand-border rounded-lg p-8 no-print shadow-2xl">
                <div className="text-center mb-6">
                    <ShieldCheckIcon className="w-12 h-12 text-brand-primary mx-auto mb-3" />
                    <h2 className="text-3xl font-bold text-white">Interview Session Report</h2>
                    <p className="text-brand-muted mt-1">This report summarizes the automated integrity analysis for the session.</p>
                </div>

                <div className="text-center bg-gradient-to-br from-brand-bg to-brand-surface border border-brand-border p-6 rounded-lg mb-6">
                    <h3 className="text-lg font-semibold text-white">Final AI-Usage Likelihood Score</h3>
                    <p className={`text-7xl font-bold my-2 ${getRiskColor(overallRisk)}`}>{Math.round(overallRisk)}%</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                    <div className="bg-brand-bg/50 border border-brand-border p-4 rounded-lg">
                        <h3 className="text-xl font-bold text-white mb-2">Key Metrics</h3>
                        <div className="space-y-1">
                            <Metric label="Gaze Risk Score" value={gazeData.riskScore.toFixed(0)} />
                            <Metric label="Cadence Risk Score" value={cadenceData.riskScore.toFixed(0)} />
                            <Metric label="Linguistic Risk Score" value={linguisticData.riskScore.toFixed(0)} />
                            <Metric label="Device Risk Score" value={deviceData.riskScore.toFixed(0)} />
                        </div>
                    </div>
                     <div className="bg-brand-bg/50 border border-brand-border p-4 rounded-lg">
                        <h3 className="text-xl font-bold text-white mb-2">Detected Alerts</h3>
                         <div className="max-h-40 overflow-y-auto space-y-2">
                            {alerts.length > 0 ? [...alerts].reverse().map(alert => (
                                <div key={alert.id} className="flex items-start gap-2 text-sm">
                                    {alert.type === 'danger' ? <AlertTriangle className="w-4 h-4 text-brand-danger mt-0.5 flex-shrink-0" /> : <Zap className="w-4 h-4 text-brand-warning mt-0.5 flex-shrink-0" />}
                                    <span>{alert.message} <span className="text-xs text-brand-muted">({alert.timestamp})</span></span>
                                </div>
                            )) : <p className="text-brand-muted pt-2">No high-risk alerts were generated.</p>}
                         </div>
                    </div>
                </div>

                <div className="mb-8">
                    <h3 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                        <FileTextIcon /> Interviewer Notes
                    </h3>
                     <div className="bg-brand-bg/50 border border-brand-border p-4 rounded-lg max-h-40 overflow-y-auto text-brand-secondary whitespace-pre-wrap">
                        {sessionNotes || <span className="text-brand-muted">No notes were taken during this session.</span>}
                     </div>
                </div>
                
                <div className="flex flex-col sm:flex-row items-center gap-4">
                     <button
                        onClick={handlePrint}
                        className="w-full sm:w-auto bg-brand-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-500 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/20 text-lg flex items-center justify-center gap-2"
                    >
                        <DownloadIcon />
                        Generate & Print Report
                    </button>
                    <button
                        onClick={onReset}
                        className="w-full sm:w-auto bg-brand-surface border border-brand-border text-brand-secondary px-6 py-3 rounded-lg font-semibold hover:border-brand-primary hover:text-white transition-colors text-lg"
                    >
                        Start New Session
                    </button>
                </div>
            </div>

            {/* Hidden, printable view */}
            <div id="printable-report" className="hidden">
                 <div className="p-8 font-sans text-black">
                    <div className="flex items-center justify-between border-b-2 border-gray-200 pb-4 mb-6">
                        <div>
                            <h1 className="text-3xl font-bold">Interview Integrity Report</h1>
                            <p className="text-gray-600">Generated on {new Date().toLocaleDateString()}</p>
                        </div>
                        <ShieldCheckIcon className="w-16 h-16 text-blue-600" />
                    </div>

                    <ReportSection title="Overall Assessment">
                        <div className="text-center border border-gray-200 p-4 rounded-lg">
                            <p className="text-lg text-gray-700">Final AI-Usage Likelihood Score</p>
                            <p className={`text-7xl font-bold ${getRiskColor(overallRisk)}`}>{Math.round(overallRisk)}</p>
                        </div>
                    </ReportSection>

                    <ReportSection title="Detailed Risk Analysis">
                         <div className="grid grid-cols-2 gap-4">
                            <Metric label="Gaze & Focus Risk" value={gazeData.riskScore.toFixed(1)} />
                            <Metric label="Cognitive Cadence Risk" value={cadenceData.riskScore.toFixed(1)} />
                            <Metric label="Linguistic Signature Risk" value={linguisticData.riskScore.toFixed(1)} />
                            <Metric label="Device & Environment Risk" value={deviceData.riskScore.toFixed(1)} />
                         </div>
                    </ReportSection>
                     <ReportSection title="Behavioral Indicators">
                         <div className="grid grid-cols-3 gap-4">
                            <Metric label="Confidence" value={`${behavioralData.confidence.toFixed(0)}%`} />
                            <Metric label="Stress" value={`${behavioralData.stress.toFixed(0)}%`} />
                            <Metric label="Hesitation" value={`${behavioralData.hesitation.toFixed(0)}%`} />
                         </div>
                    </ReportSection>

                    <ReportSection title="High-Risk Alerts Log">
                         <div className="border border-gray-200 p-4 rounded-lg max-h-60 overflow-y-hidden">
                            {alerts.length > 0 ? [...alerts].reverse().map(alert => (
                                <p key={alert.id} className="py-1 text-sm border-b border-gray-100 last:border-b-0">
                                    <span className="font-semibold">[{alert.timestamp}]</span> [{alert.type.toUpperCase()}]: {alert.message}
                                </p>
                            )) : <p className="text-gray-600">No high-risk alerts were generated during the session.</p>}
                         </div>
                    </ReportSection>

                    <ReportSection title="Interviewer Notes">
                        <div className="border border-gray-200 p-4 rounded-lg min-h-[100px] whitespace-pre-wrap text-gray-800">
                             {sessionNotes || "No notes were taken."}
                        </div>
                    </ReportSection>
                    
                    <div className="text-center text-xs text-gray-500 pt-4 mt-6 border-t border-gray-200">
                        This is an automated report generated by the Interview Integrity Monitoring Engine (IIME). The scores are calculated based on simulated data analysis and should be used as one of several inputs in the hiring decision process.
                    </div>
                </div>
            </div>
        </>
    );
};