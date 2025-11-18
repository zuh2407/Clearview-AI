import { useState, useRef, useCallback, useEffect } from 'react';
import { AnalysisState, Alert, QuestionType } from '../types';
import { analyzeTranscript } from '../services/geminiService';

// Fix: Add type definitions for Web Speech API to fix TypeScript errors.
// These types are not part of the standard TypeScript DOM library.
interface SpeechRecognition extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  onresult: (event: SpeechRecognitionEvent) => void;
  onspeechstart: () => void;
  onspeechend: () => void;
  onerror: (event: any) => void;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionEvent extends Event {
  resultIndex: number;
  results: SpeechRecognitionResultList;
}

interface SpeechRecognitionResultList {
  [index: number]: SpeechRecognitionResult;
  length: number;
}

interface SpeechRecognitionResult {
  isFinal: boolean;
  [index: number]: { transcript: string };
  length: number;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognition;
    webkitSpeechRecognition: new () => SpeechRecognition;
  }
}

// Fix: Rename constant to avoid name collision with the SpeechRecognition interface type.
const SpeechRecognitionApi = window.SpeechRecognition || window.webkitSpeechRecognition;

const INITIAL_STATE: AnalysisState = {
  isAnalyzing: false,
  statusMessage: 'Waiting for candidate to connect...',
  videoStream: null,
  interviewerStream: null,
  transcript: '',
  isProcessingGemini: false,
  gazeData: { riskScore: 0, details: 'Normal eye movement', isReading: false, eyeContactPercentage: 90, headPose: 'Stable' },
  cadenceData: { preSpeechPause: 0, speechDuration: 0, riskScore: 0 },
  linguisticData: { riskScore: 0, analysis: 'N/A', keyIndicators: [] },
  deviceData: { riskScore: 0, keyboardBursts: 0, appSwitches: 0, lastEvent: 'None' },
  behavioralData: { confidence: 100, stress: 0, hesitation: 0 },
  sessionNotes: '',
  overallRisk: 0,
  alerts: [],
  riskHistory: [],
  isMuted: false,
  isCameraOff: false,
  isScreenSharing: false,
};

const MAX_HISTORY = 50; // Max data points for the timeline chart

export const useAnalysis = () => {
  const [analysisState, setAnalysisState] = useState<AnalysisState>(INITIAL_STATE);
  
  // Create a ref to hold the latest state to prevent stale closures in callbacks.
  const analysisStateRef = useRef(analysisState);
  analysisStateRef.current = analysisState;

  const recognitionRef = useRef<SpeechRecognition | null>(null);
  const questionTimeRef = useRef<number | null>(null);
  const speechStartTimeRef = useRef<number | null>(null);
  const finalTranscriptRef = useRef<string>('');
  const analysisIntervalRef = useRef<number | null>(null);
  const questionTypeRef = useRef<QuestionType>('Behavioral');
  const isAnsweringQuestionRef = useRef(false);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const screenStreamRef = useRef<MediaStream | null>(null);
  const cameraVideoTrackRef = useRef<MediaStreamTrack | null>(null);


  const addAlert = useCallback((alert: Omit<Alert, 'id' | 'timestamp'>) => {
    const newAlert: Alert = {
        ...alert,
        id: Date.now().toString() + Math.random(),
        timestamp: new Date().toLocaleTimeString()
    };
    setAnalysisState(prev => ({
        ...prev,
        alerts: [newAlert, ...prev.alerts].slice(0, 15)
    }));
  }, []);

  const updateOverallRisk = useCallback(() => {
    setAnalysisState(prevState => {
      const { gazeData, cadenceData, linguisticData, deviceData } = prevState;
      // Weighted average: Gaze 25%, Cadence 25%, Linguistics 35%, Device 15%
      const overall = gazeData.riskScore * 0.25 + cadenceData.riskScore * 0.25 + linguisticData.riskScore * 0.35 + deviceData.riskScore * 0.15;
      const newRisk = Math.min(100, overall);
      
      const newHistory = [...prevState.riskHistory, { time: Date.now(), risk: newRisk }].slice(-MAX_HISTORY);

      const confidence = Math.max(0, 100 - (newRisk * 1.2));
      const stress = Math.min(100, (gazeData.riskScore * 0.5 + cadenceData.riskScore * 0.5));
      const hesitation = Math.min(100, (cadenceData.preSpeechPause * 10));

      return { 
          ...prevState,
          overallRisk: newRisk,
          riskHistory: newHistory,
          behavioralData: { confidence, stress, hesitation },
      };
    });
  }, []);

  useEffect(() => {
    if(analysisState.isAnalyzing) {
        const timer = setInterval(updateOverallRisk, 1000);
        return () => clearInterval(timer);
    }
  }, [analysisState.isAnalyzing, updateOverallRisk]);
  
  const handleGazeAndDevice = useCallback(() => {
    // This is simulation logic that would be replaced by real data from the candidate client
    const readingProbability = questionTypeRef.current === 'Technical' ? 0.5 : (isAnsweringQuestionRef.current ? 0.6 : 0.1);
    const isReading = Math.random() < readingProbability;
    const gazeRisk = isReading ? 70 + Math.random() * 25 : Math.random() * 20;
    
    setAnalysisState(prev => ({
      ...prev,
      gazeData: { riskScore: gazeRisk, isReading, details: '', eyeContactPercentage: isReading ? 20 + Math.random() * 30 : 80 + Math.random() * 20, headPose: 'Stable' }
    }));

    if (Math.random() < (isAnsweringQuestionRef.current ? 0.3 : 0.05)) {
      const isKeyboard = Math.random() > 0.5;
      addAlert({ type: 'warning', message: isKeyboard ? 'Keyboard burst detected.' : 'App switch detected.' });
      setAnalysisState(prev => {
        const newKeyboardBursts = isKeyboard ? prev.deviceData.keyboardBursts + 1 : prev.deviceData.keyboardBursts;
        const newAppSwitches = !isKeyboard ? prev.deviceData.appSwitches + 1 : prev.deviceData.appSwitches;
        return {
          ...prev,
          deviceData: { ...prev.deviceData, keyboardBursts: newKeyboardBursts, appSwitches: newAppSwitches, riskScore: Math.min(100, newKeyboardBursts * 5 + newAppSwitches * 10) }
        };
      });
    }
  }, [addAlert]);

  const startAnalysis = useCallback(async () => {
    setAnalysisState(prev => ({ ...INITIAL_STATE, isAnalyzing: true, statusMessage: 'Initializing cameras...' }));
    finalTranscriptRef.current = '';

    try {
      const selfStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      mediaStreamRef.current = selfStream;
      cameraVideoTrackRef.current = selfStream.getVideoTracks()[0];
      
      setAnalysisState(prev => ({ ...prev, interviewerStream: selfStream, statusMessage: 'Waiting for candidate to connect...' }));
      
      setTimeout(() => {
        setAnalysisState(prev => ({ ...prev, videoStream: selfStream, statusMessage: 'Candidate connected. Waiting for question...' }));
      }, 2500);

      analysisIntervalRef.current = window.setInterval(handleGazeAndDevice, 2000);

      if (SpeechRecognitionApi) {
        recognitionRef.current = new SpeechRecognitionApi();
        recognitionRef.current.continuous = true;
        recognitionRef.current.interimResults = true;

        recognitionRef.current.onresult = (event) => {
          let interimTranscript = '';
          for (let i = event.resultIndex; i < event.results.length; ++i) {
            if (event.results[i].isFinal) {
              finalTranscriptRef.current += event.results[i][0].transcript;
            } else {
              interimTranscript += event.results[i][0].transcript;
            }
          }
          setAnalysisState(prev => ({ ...prev, transcript: finalTranscriptRef.current + interimTranscript }));
        };

        recognitionRef.current.onspeechstart = () => {
            speechStartTimeRef.current = Date.now();
            isAnsweringQuestionRef.current = true;
            const pause = questionTimeRef.current ? (Date.now() - questionTimeRef.current) / 1000 : 0;
            setAnalysisState(prev => ({ ...prev, cadenceData: { ...prev.cadenceData, preSpeechPause: pause }, statusMessage: 'Candidate is speaking...' }));
        };

        recognitionRef.current.onspeechend = async () => {
          const speechEnd = Date.now();
          const duration = speechStartTimeRef.current ? (speechEnd - speechStartTimeRef.current) / 1000 : 0;
          
          setAnalysisState(prev => {
              const pause = prev.cadenceData.preSpeechPause;
              let risk = 0;
              if (pause > 3 && duration > 10) risk = Math.min(100, (pause * 10) + (duration * 2));
              if (pause > 5 && duration > 15) addAlert({type: 'danger', message: `Unnatural speech pattern: ${pause.toFixed(1)}s pause, ${duration.toFixed(1)}s speech.`});

              return {
                  ...prev,
                  cadenceData: { ...prev.cadenceData, speechDuration: duration, riskScore: risk },
                  statusMessage: 'Processing transcript...',
                  isProcessingGemini: true
              };
          });

          const transcriptToAnalyze = finalTranscriptRef.current;
          finalTranscriptRef.current = '';
          if (transcriptToAnalyze) {
            const linguisticResult = await analyzeTranscript(transcriptToAnalyze);
            setAnalysisState(prev => ({
                ...prev,
                linguisticData: linguisticResult,
                isProcessingGemini: false,
            }));
             if(linguisticResult.riskScore > 75) addAlert({ type: 'danger', message: 'Speech style strongly resembles LLM output.' });
          } else {
             setAnalysisState(prev => ({ ...prev, isProcessingGemini: false }));
          }
          
          isAnsweringQuestionRef.current = false;
          questionTimeRef.current = null;
          setAnalysisState(prev => ({ ...prev, statusMessage: 'Candidate connected. Waiting for question...' }));
        };
        
        recognitionRef.current.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
             setAnalysisState(prev => ({ ...prev, statusMessage: 'Speech recognition error. Please try again.' }));
        };

        recognitionRef.current.start();
      }

    } catch (error) {
      console.error('Error starting analysis:', error);
      setAnalysisState(prev => ({ ...prev, isAnalyzing: false, statusMessage: 'Failed to access camera/mic.' }));
    }
  }, [handleGazeAndDevice, addAlert]);

  const stopAnalysis = useCallback(() => {
    // Stop all active processes
    if (mediaStreamRef.current) { mediaStreamRef.current.getTracks().forEach(track => track.stop()); }
    if (screenStreamRef.current) { screenStreamRef.current.getTracks().forEach(track => track.stop()); }
    if (recognitionRef.current) { recognitionRef.current.stop(); }
    if (analysisIntervalRef.current) { clearInterval(analysisIntervalRef.current); }
      
    // Clear refs
    mediaStreamRef.current = null;
    screenStreamRef.current = null;
    cameraVideoTrackRef.current = null;
    analysisIntervalRef.current = null;
    recognitionRef.current = null;

    // Use the ref to get the absolute latest state for the report.
    // This reliably prevents the stale state bug that would cause an empty report.
    const finalStateForReport = { ...analysisStateRef.current, isAnalyzing: false };
    
    // Reset the state for a new session.
    setAnalysisState(INITIAL_STATE);
    
    // Return the captured state.
    return finalStateForReport;
  }, []);

  const toggleMute = useCallback(() => {
    if (!mediaStreamRef.current) return;
    mediaStreamRef.current.getAudioTracks().forEach(track => {
        track.enabled = !track.enabled;
    });
    setAnalysisState(prev => ({...prev, isMuted: !prev.isMuted }));
  }, []);

  const toggleCamera = useCallback(() => {
    if (analysisStateRef.current.isScreenSharing) return; // Don't toggle camera during screen share
    if (!cameraVideoTrackRef.current) return;
    cameraVideoTrackRef.current.enabled = !cameraVideoTrackRef.current.enabled;
    setAnalysisState(prev => ({...prev, isCameraOff: !prev.isCameraOff }));
  }, []);

  const toggleScreenShare = useCallback(async () => {
    if (!mediaStreamRef.current || !cameraVideoTrackRef.current) return;
    const currentState = analysisStateRef.current;

    if (currentState.isScreenSharing && screenStreamRef.current) { // Stop screen sharing
        screenStreamRef.current.getTracks().forEach(track => track.stop());
        
        const currentVideoTrack = mediaStreamRef.current.getVideoTracks()[0];
        if (currentVideoTrack) {
          mediaStreamRef.current.removeTrack(currentVideoTrack);
        }
        mediaStreamRef.current.addTrack(cameraVideoTrackRef.current);
        
        setAnalysisState(prev => ({ ...prev, isScreenSharing: false, isCameraOff: false }));
        cameraVideoTrackRef.current.enabled = true;
    } else { // Start screen sharing
        try {
            const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
            const screenTrack = screenStream.getVideoTracks()[0];
            screenStreamRef.current = screenStream;
            
            const currentVideoTrack = mediaStreamRef.current.getVideoTracks()[0];
             if (currentVideoTrack) {
                mediaStreamRef.current.removeTrack(currentVideoTrack);
             }
            mediaStreamRef.current.addTrack(screenTrack);
            
            setAnalysisState(prev => ({ ...prev, isScreenSharing: true, isCameraOff: true }));

            screenTrack.onended = () => { 
                if (!mediaStreamRef.current || !cameraVideoTrackRef.current || !screenStreamRef.current) return;
                
                const currentScreenTrack = mediaStreamRef.current.getVideoTracks()[0];
                if (currentScreenTrack) {
                    mediaStreamRef.current.removeTrack(currentScreenTrack);
                }
                mediaStreamRef.current.addTrack(cameraVideoTrackRef.current);

                setAnalysisState(prev => ({ ...prev, isScreenSharing: false, isCameraOff: false }));
                cameraVideoTrackRef.current!.enabled = true;
            };
        } catch (error) {
            console.error("Error starting screen share:", error);
        }
    }
  }, []);
  
  const simulateQuestion = useCallback((type: QuestionType) => {
    questionTimeRef.current = Date.now();
    questionTypeRef.current = type;
    setAnalysisState(prev => ({...prev, statusMessage: `${type} question asked. Listening...`}));
  }, []);

  const updateNotes = useCallback((notes: string) => {
      setAnalysisState(prev => ({ ...prev, sessionNotes: notes }));
  }, []);

  useEffect(() => {
    // Cleanup on component unmount
    return () => {
      if (mediaStreamRef.current) { mediaStreamRef.current.getTracks().forEach(track => track.stop()); }
      if (screenStreamRef.current) { screenStreamRef.current.getTracks().forEach(track => track.stop()); }
      if (recognitionRef.current) { recognitionRef.current.stop(); }
      if (analysisIntervalRef.current) { clearInterval(analysisIntervalRef.current); }
    };
  }, []);

  return {
    analysisState,
    startAnalysis,
    stopAnalysis,
    simulateQuestion,
    updateNotes,
    toggleMute,
    toggleCamera,
    toggleScreenShare,
  };
};