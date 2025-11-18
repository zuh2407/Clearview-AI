import React, { useState, useRef, useEffect, useCallback } from 'react';
import { ShieldCheckIcon, UserIcon } from './IconComponents';
import { VideoControls } from './VideoControls';

interface CandidateViewProps {
    onDisconnect: () => void;
}

export const CandidateView: React.FC<CandidateViewProps> = ({ onDisconnect }) => {
    const [sessionId, setSessionId] = useState('');
    const [isConnected, setIsConnected] = useState(false);
    const [status, setStatus] = useState('Please enter your Session ID to connect.');
    const [stream, setStream] = useState<MediaStream | null>(null);
    
    const [isMuted, setIsMuted] = useState(false);
    const [isCameraOff, setIsCameraOff] = useState(false);
    const [isScreenSharing, setIsScreenSharing] = useState(false);
    const [isFullScreen, setIsFullScreen] = useState(false);
    
    const videoRef = useRef<HTMLVideoElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);
    const screenStreamRef = useRef<MediaStream | null>(null);
    const cameraStreamRef = useRef<MediaStream | null>(null);
    const cameraVideoTrackRef = useRef<MediaStreamTrack | null>(null);


    const handleConnect = async () => {
        if (!sessionId.trim()) {
            setStatus('Session ID cannot be empty.');
            return;
        }
        setStatus('Connecting and requesting permissions...');
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
            cameraStreamRef.current = mediaStream;
            cameraVideoTrackRef.current = mediaStream.getVideoTracks()[0];
            setStream(mediaStream);
            setIsConnected(true);
            setStatus('Connected to interview session.');
        } catch (error) {
            console.error('Error accessing media devices.', error);
            setStatus('Failed to access camera/microphone. Please check permissions.');
        }
    };

    const handleDisconnect = () => {
        stream?.getTracks().forEach(track => track.stop());
        screenStreamRef.current?.getTracks().forEach(track => track.stop());
        onDisconnect();
    };

    useEffect(() => {
        if (videoRef.current && stream) {
            videoRef.current.srcObject = stream;
        }
    }, [stream]);
    
    const toggleMute = useCallback(() => {
        if (!stream) return;
        stream.getAudioTracks().forEach(track => { track.enabled = !track.enabled; });
        setIsMuted(prev => !prev);
    }, [stream]);

    const toggleCamera = useCallback(() => {
        if (isScreenSharing || !cameraVideoTrackRef.current) return;
        cameraVideoTrackRef.current.enabled = !cameraVideoTrackRef.current.enabled;
        setIsCameraOff(prev => !prev);
    }, [isScreenSharing]);

    const toggleScreenShare = useCallback(async () => {
        if (!stream || !cameraVideoTrackRef.current) return;

        if (isScreenSharing && screenStreamRef.current) {
            screenStreamRef.current.getTracks().forEach(track => track.stop());
            stream.removeTrack(screenStreamRef.current.getVideoTracks()[0]);
            stream.addTrack(cameraVideoTrackRef.current);
            setIsScreenSharing(false);
        } else {
            try {
                const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
                const screenTrack = screenStream.getVideoTracks()[0];
                screenStreamRef.current = screenStream;

                stream.removeTrack(cameraVideoTrackRef.current);
                stream.addTrack(screenTrack);
                setIsScreenSharing(true);
                setIsCameraOff(true);

                screenTrack.onended = () => {
                    if (!stream || !cameraVideoTrackRef.current || !screenStreamRef.current) return;
                    stream.removeTrack(screenStreamRef.current.getVideoTracks()[0]);
                    stream.addTrack(cameraVideoTrackRef.current);
                    setIsScreenSharing(false);
                    setIsCameraOff(false);
                };
            } catch (err) { console.error("Screen share error", err); }
        }
    }, [stream, isScreenSharing, isCameraOff]);
    
    const handleFullScreen = () => {
        if (!containerRef.current) return;
        if (!document.fullscreenElement) {
            containerRef.current.requestFullscreen().then(() => setIsFullScreen(true));
        } else {
            document.exitFullscreen().then(() => setIsFullScreen(false));
        }
    };

    return (
        <div className="w-full max-w-4xl mx-auto">
            {!isConnected ? (
                <div className="bg-brand-surface border border-brand-border rounded-lg p-8 shadow-lg">
                    <div className="text-center mb-6">
                        <ShieldCheckIcon className="w-12 h-12 text-brand-primary mx-auto mb-3" />
                        <h2 className="text-3xl font-bold text-white">Candidate Connection Portal</h2>
                    </div>
                    <div className="space-y-4">
                        <p className="text-brand-muted text-center">{status}</p>
                        <div>
                            <label htmlFor="candidate-session-id" className="block text-sm font-medium text-brand-secondary mb-2">Session ID</label>
                            <input
                                id="candidate-session-id"
                                type="text"
                                value={sessionId}
                                onChange={(e) => setSessionId(e.target.value.toUpperCase())}
                                placeholder="Enter Session ID"
                                className="w-full bg-brand-bg border border-brand-border rounded-md px-4 py-2 text-lg font-mono tracking-widest text-white focus:outline-none focus:ring-2 focus:ring-brand-primary"
                            />
                        </div>
                        <button
                            onClick={handleConnect}
                            className="w-full bg-brand-primary text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-500 transition-all duration-300 transform hover:scale-105 shadow-lg shadow-blue-500/20 text-lg"
                        >
                            Connect to Interview
                        </button>
                         <button
                            onClick={onDisconnect}
                            className="w-full text-brand-muted hover:text-brand-secondary transition-colors py-2"
                        >
                            Back to Role Selection
                        </button>
                    </div>
                </div>
            ) : (
                <div ref={containerRef} className="bg-brand-bg">
                    <div className="group relative aspect-video bg-black rounded-lg overflow-hidden border border-brand-border w-full">
                        {isCameraOff && !isScreenSharing ? (
                            <div className="w-full h-full flex flex-col items-center justify-center bg-brand-bg">
                                <UserIcon className="w-24 h-24 text-brand-border" />
                                <p className="mt-4 text-brand-muted font-semibold">Your camera is off</p>
                            </div>
                        ) : (
                            <video ref={videoRef} autoPlay muted className="w-full h-full object-cover transform scale-x-[-1]"></video>
                        )}
                        <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/70 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                           <VideoControls
                                isMuted={isMuted}
                                isCameraOff={isCameraOff}
                                isScreenSharing={isScreenSharing}
                                isFullScreen={isFullScreen}
                                onToggleMute={toggleMute}
                                onToggleCamera={toggleCamera}
                                onToggleScreenShare={toggleScreenShare}
                                onEndCall={handleDisconnect}
                                onToggleFullScreen={handleFullScreen}
                            />
                        </div>
                    </div>
                    <div className="mt-4 bg-brand-success/20 text-brand-success border border-brand-success/50 rounded-lg p-3 text-center">
                        <p className="font-semibold">{status}</p>
                    </div>
                </div>
            )}
        </div>
    );
};