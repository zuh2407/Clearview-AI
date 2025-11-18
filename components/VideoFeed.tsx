import React, { useRef, useEffect, useState } from 'react';
import { GazeData } from '../types';
import { AnalysisCard } from './AnalysisCard';
import { EyeIcon, UserIcon } from './IconComponents';
import { VideoControls } from './VideoControls';

interface VideoFeedProps {
  stream: MediaStream | null;
  interviewerStream: MediaStream | null;
  gazeData: GazeData;
  isAnalyzing: boolean;
  isMuted: boolean;
  isCameraOff: boolean;
  isScreenSharing: boolean;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onToggleScreenShare: () => void;
  onEndCall: () => void;
}

export const VideoFeed: React.FC<VideoFeedProps> = ({ 
    stream, 
    interviewerStream, 
    gazeData, 
    isAnalyzing,
    isMuted,
    isCameraOff,
    isScreenSharing,
    onToggleMute,
    onToggleCamera,
    onToggleScreenShare,
    onEndCall
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const interviewerViewRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [isFullScreen, setIsFullScreen] = useState(false);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  useEffect(() => {
    if (interviewerViewRef.current && interviewerStream) {
      interviewerViewRef.current.srcObject = interviewerStream;
    }
  }, [interviewerStream]);

  const handleFullScreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
        containerRef.current.requestFullscreen();
        setIsFullScreen(true);
    } else {
        document.exitFullscreen();
        setIsFullScreen(false);
    }
  };

  useEffect(() => {
    const onFullScreenChange = () => {
        setIsFullScreen(!!document.fullscreenElement);
    };
    document.addEventListener('fullscreenchange', onFullScreenChange);
    return () => document.removeEventListener('fullscreenchange', onFullScreenChange);
  }, []);

  return (
    <AnalysisCard title="Live Interview Feed" icon={<EyeIcon />}>
      <div className="space-y-4" ref={containerRef}>
        <div className="group aspect-video bg-black rounded-lg overflow-hidden border border-brand-border relative">
          {isAnalyzing && stream ? (
            <>
              {isCameraOff && !isScreenSharing ? (
                <div className="w-full h-full flex flex-col items-center justify-center bg-brand-bg">
                    <UserIcon className="w-24 h-24 text-brand-border" />
                    <p className="mt-4 text-brand-muted font-semibold">Candidate's camera is off</p>
                </div>
              ) : (
                <video ref={videoRef} autoPlay muted className="w-full h-full object-cover transform scale-x-[-1]"></video>
              )}
            </>
          ) : (
             <div className="w-full h-full flex items-center justify-center">
                <p className="text-brand-muted">{isAnalyzing ? 'Waiting for candidate to connect...' : 'Session not started.'}</p>
             </div>
          )}

          {isAnalyzing && (
            <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
              <VideoControls 
                isMuted={isMuted}
                isCameraOff={isCameraOff}
                isScreenSharing={isScreenSharing}
                isFullScreen={isFullScreen}
                onToggleMute={onToggleMute}
                onToggleCamera={onToggleCamera}
                onToggleScreenShare={onToggleScreenShare}
                onEndCall={onEndCall}
                onToggleFullScreen={handleFullScreen}
              />
            </div>
          )}
          
          {/* Interviewer's self-view (PiP) */}
          {isAnalyzing && interviewerStream && (
              <div className="absolute bottom-20 right-3 w-1/4 max-w-[120px] rounded-md overflow-hidden border-2 border-brand-border shadow-lg">
                  <video ref={interviewerViewRef} autoPlay muted className="w-full h-full object-cover transform scale-x-[-1]"></video>
              </div>
          )}
        </div>
      </div>
    </AnalysisCard>
  );
};