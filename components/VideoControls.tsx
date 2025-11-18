import React from 'react';
import { MicOnIcon, MicOffIcon, CameraOnIcon, CameraOffIcon, ScreenShareIcon, PhoneOffIcon, FullScreenIcon, ExitFullScreenIcon } from './IconComponents';

interface VideoControlsProps {
  isMuted: boolean;
  isCameraOff: boolean;
  isScreenSharing: boolean;
  isFullScreen: boolean;
  onToggleMute: () => void;
  onToggleCamera: () => void;
  onToggleScreenShare: () => void;
  onEndCall: () => void;
  onToggleFullScreen: () => void;
}

const ControlButton: React.FC<{ onClick: () => void, children: React.ReactNode, className?: string, disabled?: boolean }> = ({ onClick, children, className = '', disabled = false }) => (
    <button
        onClick={onClick}
        disabled={disabled}
        className={`w-12 h-12 rounded-full flex items-center justify-center transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-offset-black/50 focus:ring-brand-primary ${className} disabled:opacity-50 disabled:cursor-not-allowed`}
    >
        {children}
    </button>
);

export const VideoControls: React.FC<VideoControlsProps> = ({
  isMuted,
  isCameraOff,
  isScreenSharing,
  isFullScreen,
  onToggleMute,
  onToggleCamera,
  onToggleScreenShare,
  onEndCall,
  onToggleFullScreen,
}) => {
  return (
    <div className="flex items-center justify-center gap-4">
      <ControlButton
        onClick={onToggleMute}
        className={isMuted ? 'bg-brand-danger text-white' : 'bg-brand-surface/80 text-brand-secondary hover:bg-brand-surface'}
      >
        {isMuted ? <MicOffIcon className="w-6 h-6" /> : <MicOnIcon className="w-6 h-6" />}
      </ControlButton>
      
      <ControlButton
        onClick={onToggleCamera}
        disabled={isScreenSharing}
        className={isCameraOff ? 'bg-brand-danger text-white' : 'bg-brand-surface/80 text-brand-secondary hover:bg-brand-surface'}
      >
        {isCameraOff ? <CameraOffIcon className="w-6 h-6" /> : <CameraOnIcon className="w-6 h-6" />}
      </ControlButton>
      
      <ControlButton
        onClick={onToggleScreenShare}
        className={isScreenSharing ? 'bg-brand-primary text-white' : 'bg-brand-surface/80 text-brand-secondary hover:bg-brand-surface'}
      >
        <ScreenShareIcon className="w-6 h-6" />
      </ControlButton>
      
       <ControlButton
        onClick={onToggleFullScreen}
        className="bg-brand-surface/80 text-brand-secondary hover:bg-brand-surface hidden sm:flex"
      >
        {isFullScreen ? <ExitFullScreenIcon className="w-6 h-6" /> : <FullScreenIcon className="w-6 h-6" />}
      </ControlButton>

      <div className="w-px h-8 bg-brand-border/50 mx-2"></div>

      <ControlButton
        onClick={onEndCall}
        className="bg-brand-danger text-white"
      >
        <PhoneOffIcon className="w-6 h-6" />
      </ControlButton>
    </div>
  );
};