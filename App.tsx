
import React, { useState, useMemo, useCallback } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { useAnalysis } from './hooks/useAnalysis';
import { AlertsPanel } from './components/AlertsPanel';
import { RiskTimelineChart } from './components/RiskTimelineChart';
import { QuestionType, UserRole, AnalysisState } from './types';
import { ConnectionPanel } from './components/ConnectionPanel';
import { SessionNotes } from './components/SessionNotes';
import { RoleSelection } from './components/RoleSelection';
import { CandidateView } from './components/CandidateView';
import { ReportView } from './components/ReportView';

const App: React.FC = () => {
  const [userRole, setUserRole] = useState<UserRole>(null);
  const [finalReportData, setFinalReportData] = useState<AnalysisState | null>(null);

  const {
    analysisState,
    startAnalysis,
    stopAnalysis,
    simulateQuestion,
    updateNotes,
    toggleMute,
    toggleCamera,
    toggleScreenShare,
  } = useAnalysis();
  
  const [questionType, setQuestionType] = useState<QuestionType>('Behavioral');
  const { isAnalyzing, overallRisk, riskHistory, sessionNotes } = analysisState;

  const sessionId = useMemo(() => Math.random().toString(36).substring(2, 10).toUpperCase(), []);
  
  const handleStopAnalysis = useCallback(() => {
    const finalState = stopAnalysis();
    setFinalReportData(finalState);
  }, [stopAnalysis]);

  const handleReset = () => {
    setFinalReportData(null);
    setUserRole(null);
  };

  const getRiskColor = (score: number) => {
    if (score > 66) return 'text-brand-danger';
    if (score > 33) return 'text-brand-warning';
    return 'text-brand-success';
  };
  
  const getRiskColorHex = (score: number) => {
    if (score > 66) return '#F85149';
    if (score > 33) return '#D29922';
    return '#3FB950';
  }

  const renderContent = () => {
    if (!userRole) {
        return <RoleSelection onSelectRole={setUserRole} />;
    }

    if (userRole === 'candidate') {
        return <CandidateView onDisconnect={handleReset} />;
    }

    if (userRole === 'interviewer') {
        if (finalReportData) {
            return <ReportView reportData={finalReportData} onReset={handleReset} />;
        }
      
        if (!isAnalyzing) {
            return (
                <div className="flex flex-col items-center justify-center h-full max-w-2xl mx-auto text-center">
                    <ConnectionPanel sessionId={sessionId} />
                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full max-w-sm mt-8">
                         <button
                            onClick={handleReset}
                            className="w-full bg-brand-surface border border-brand-border text-brand-secondary px-6 py-3 rounded-lg font-semibold hover:border-brand-primary hover:text-white transition-colors"
                        >
                            Back
                        </button>
                        <button
                            onClick={startAnalysis}
                            className="w-full bg-brand-success text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-600 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-green-500/20 text-lg"
                          >
                            Start Analysis
                        </button>
                    </div>
                     <p className="text-brand-muted mt-4 text-sm">Click "Start Analysis" once the candidate has connected.</p>
                </div>
            );
        }

        return (
          <>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
                {/* Left Column: Controls & Overall Score */}
                <div className="lg:col-span-1 bg-brand-surface border border-brand-border rounded-lg p-4 flex flex-col justify-between shadow-lg">
                  <div>
                     <h2 className="text-xl font-bold text-white mb-4">Session Control</h2>
                     <div className="space-y-4">
                        <div className="flex items-center gap-2">
                            <select
                                value={questionType}
                                onChange={(e) => setQuestionType(e.target.value as QuestionType)}
                                disabled={!isAnalyzing}
                                className="bg-brand-bg border border-brand-border rounded-md px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-brand-primary disabled:opacity-50"
                            >
                                <option value="Behavioral">Behavioral Question</option>
                                <option value="Technical">Technical Question</option>
                                <option value="Situational">Situational Question</option>
                            </select>
                            <button
                                onClick={() => simulateQuestion(questionType)}
                                disabled={!isAnalyzing}
                                className="bg-brand-primary/20 text-brand-primary px-4 py-2 rounded-md font-semibold hover:bg-brand-primary/40 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
                            >
                                Ask Question
                            </button>
                        </div>
                        <SessionNotes notes={sessionNotes} onNotesChange={updateNotes} />
                         <div className="pt-2">
                              <button
                                onClick={handleStopAnalysis}
                                className="w-full bg-brand-danger text-white px-4 py-2 rounded-md font-semibold hover:bg-red-700 transition-colors"
                              >
                                End Session
                              </button>
                        </div>
                     </div>
                  </div>
                   <div className="text-center mt-6">
                     <h2 className="text-lg font-semibold text-white mb-4">AI-Usage Likelihood</h2>
                     <div className="relative w-40 h-40 mx-auto">
                        <svg className="w-full h-full" viewBox="0 0 120 120">
                            <circle cx="60" cy="60" r="50" fill="none" strokeWidth="12" className="stroke-brand-border" />
                            <circle 
                                cx="60" cy="60" r="50" fill="none" strokeWidth="12" 
                                className="stroke-current transition-all duration-500 animate-gauge-fill"
                                strokeLinecap="round"
                                transform="rotate(-90 60 60)"
                                strokeDasharray="314"
                                style={{ '--gauge-offset': 314 - (overallRisk/100) * 314, color: getRiskColorHex(overallRisk) } as React.CSSProperties}
                            />
                        </svg>
                        <div className="absolute inset-0 flex items-center justify-center">
                             <span className={`text-4xl font-bold text-white`}>{Math.round(overallRisk)}%</span>
                        </div>
                    </div>
                  </div>
                </div>

                {/* Middle Column: Alerts & Timeline */}
                <div className="lg:col-span-2 flex flex-col gap-6">
                    <div className="flex-1 min-h-[200px]">
                        <AlertsPanel alerts={analysisState.alerts} />
                    </div>
                    <div className="flex-1 min-h-[200px]">
                        <RiskTimelineChart riskHistory={riskHistory} />
                    </div>
                </div>
            </div>
            <Dashboard 
              analysisState={analysisState} 
              onToggleMute={toggleMute}
              onToggleCamera={toggleCamera}
              onToggleScreenShare={toggleScreenShare}
              onEndCall={handleStopAnalysis}
            />
          </>
        );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-brand-bg text-brand-secondary flex flex-col bg-gradient-to-br from-brand-bg to-[#121822]">
      <Header />
      <main className="flex-grow container mx-auto p-4 sm:p-6 lg:p-8 flex flex-col justify-center">
        {renderContent()}
      </main>
      <footer className="text-center py-4 text-brand-muted text-sm border-t border-brand-border no-print">
        Interview Integrity Monitoring Engine (IIME) &copy; 2024
      </footer>
    </div>
  );
};

export default App;