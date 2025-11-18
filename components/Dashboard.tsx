
import React from 'react';
import { AnalysisState } from '../types';
import { VideoFeed } from './VideoFeed';
import { LinguisticAnalysis } from './LinguisticAnalysis';
import { CadenceAnalysis } from './CadenceAnalysis';
import { DeviceAnalysis } from './DeviceAnalysis';
import { BehavioralInsights } from './BehavioralInsights';

interface DashboardProps {
  analysisState: AnalysisState;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onToggleScreenShare: () => void;
  onEndCall: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({ 
  analysisState,
  onToggleMute,
  onToggleCamera,
  onToggleScreenShare,
  onEndCall
}) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
      <div className="xl:col-span-1">
        <VideoFeed
          stream={analysisState.videoStream}
          interviewerStream={analysisState.interviewerStream}
          gazeData={analysisState.gazeData}
          isAnalyzing={analysisState.isAnalyzing}
          isMuted={analysisState.isMuted}
          isCameraOff={analysisState.isCameraOff}
          isScreenSharing={analysisState.isScreenSharing}
          onToggleMute={onToggleMute}
          onToggleCamera={onToggleCamera}
          onToggleScreenShare={onToggleScreenShare}
          onEndCall={onEndCall}
        />
      </div>
       <div className="xl:col-span-2">
        <LinguisticAnalysis
          transcript={analysisState.transcript}
          linguisticData={analysisState.linguisticData}
          isProcessing={analysisState.isProcessingGemini}
        />
      </div>
      <div className="xl:col-span-1">
         <CadenceAnalysis 
            cadenceData={analysisState.cadenceData}
            statusMessage={analysisState.statusMessage}
          />
      </div>
      <div className="xl:col-span-1">
        <DeviceAnalysis deviceData={analysisState.deviceData} />
      </div>
      <div className="xl:col-span-1">
        <BehavioralInsights behavioralData={analysisState.behavioralData} />
      </div>
    </div>
  );
};