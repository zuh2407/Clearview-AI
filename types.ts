export interface GazeData {
  riskScore: number;
  details: string;
  isReading: boolean;
  eyeContactPercentage: number;
  headPose: 'Stable' | 'Unstable';
}

export interface CadenceData {
  preSpeechPause: number;
  speechDuration: number;
  riskScore: number;
}

export interface LinguisticData {
  riskScore: number;
  analysis: string;
  keyIndicators: string[];
}

export interface DeviceData {
    riskScore: number;
    keyboardBursts: number;
    appSwitches: number;
    lastEvent: string;
}

export interface BehavioralData {
    confidence: number;
    stress: number;
    hesitation: number;
}

export type QuestionType = 'Behavioral' | 'Technical' | 'Situational';

export type UserRole = 'interviewer' | 'candidate' | null;

export interface Alert {
  id: string;
  type: 'danger' | 'warning';
  message: string;
  timestamp: string;
}

export interface AnalysisState {
  isAnalyzing: boolean;
  statusMessage: string;
  videoStream: MediaStream | null; // Candidate's stream
  interviewerStream: MediaStream | null; // Interviewer's self-view stream
  transcript: string;
  isProcessingGemini: boolean;
  gazeData: GazeData;
  cadenceData: CadenceData;
  linguisticData: LinguisticData;
  deviceData: DeviceData;
  behavioralData: BehavioralData;
  sessionNotes: string;
  overallRisk: number;
  alerts: Alert[];
  riskHistory: { time: number; risk: number }[];
  isMuted: boolean;
  isCameraOff: boolean;
  isScreenSharing: boolean;
}