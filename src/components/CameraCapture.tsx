import { useRef, useState, useCallback, useEffect } from 'react';
import { Camera, RotateCcw, Check, X, ImageIcon, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface CameraCaptureProps {
  onCapture: (imageUrl: string) => void;
  capturedImage: string | null;
  onClear: () => void;
}

export const CameraCapture = ({ onCapture, capturedImage, onClear }: CameraCaptureProps) => {
  const [isStreaming, setIsStreaming] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [permissionStatus, setPermissionStatus] = useState<'prompt' | 'granted' | 'denied'>('prompt');

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsStreaming(false);
  }, []);

  const startCamera = useCallback(async () => {
    try {
      setIsLoading(true);
      setError(null);

      // Stop any existing stream before starting a new one
      stopCamera();

      const constraints: MediaStreamConstraints = {
        video: {
          facingMode: facingMode,
          width: { ideal: 1920 },
          height: { ideal: 1080 },
        },
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;
      setPermissionStatus('granted');

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        // Wait for video metadata to load so we know dimensions
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play().catch(console.error);
          setIsStreaming(true);
          setIsLoading(false);
        };
      }
    } catch (err: any) {
      console.error('Camera error:', err);
      setIsLoading(false);
      setIsStreaming(false);

      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        setPermissionStatus('denied');
        setError('Camera access denied. Please enable camera permissions in your browser settings to continue.');
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        setError('No camera device found on this device.');
      } else {
        setError('Unable to access camera. Please check your connection or upload an image instead.');
      }
    }
  }, [facingMode, stopCamera]);

  // Handle auto-start on mount or when capturedImage is cleared
  useEffect(() => {
    if (!capturedImage && permissionStatus !== 'denied') {
      startCamera();
    }
    return () => stopCamera();
  }, [capturedImage, startCamera, stopCamera]);

  const capturePhoto = useCallback(() => {
    if (!videoRef.current || !isStreaming) return;

    const canvas = document.createElement('canvas');
    canvas.width = videoRef.current.videoWidth;
    canvas.height = videoRef.current.videoHeight;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(videoRef.current, 0, 0);
      const imageUrl = canvas.toDataURL('image/jpeg', 0.9);
      onCapture(imageUrl);
      stopCamera();
    }
  }, [onCapture, stopCamera, isStreaming]);

  const switchCamera = useCallback(() => {
    setFacingMode(prev => prev === 'user' ? 'environment' : 'user');
  }, []);

  const handleFileUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        onCapture(reader.result as string);
        stopCamera();
      };
      reader.readAsDataURL(file);
    }
  }, [onCapture, stopCamera]);

  const retake = useCallback(() => {
    onClear();
    // useEffect will trigger startCamera
  }, [onClear]);

  // 1. Captured Image Preview State
  if (capturedImage) {
    return (
      <div className="space-y-4">
        <div className="relative rounded-xl overflow-hidden border-2 border-green-500 bg-card shadow-lg">
          <img
            src={capturedImage}
            alt="Captured inspection"
            className="w-full aspect-video object-contain bg-black"
          />
          <div className="absolute top-4 right-4 animate-in fade-in zoom-in duration-300">
            <div className="bg-green-500 text-white px-4 py-2 rounded-full text-sm font-bold flex items-center gap-2 shadow-xl">
              <Check className="w-5 h-5" />
              Photo Captured
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-4">
          <Button
            variant="outline"
            size="lg"
            onClick={retake}
            className="flex-1 h-14 text-lg font-semibold border-2"
          >
            <RotateCcw className="w-6 h-6 mr-2 text-blue-500" />
            Retake Photo
          </Button>
          <Button
            variant="outline"
            size="lg"
            onClick={() => fileInputRef.current?.click()}
            className="flex-1 h-14 text-lg font-semibold border-2"
          >
            <ImageIcon className="w-6 h-6 mr-2 text-accent" />
            Upload Photo
          </Button>
          <Button
            variant="destructive"
            size="lg"
            onClick={onClear}
            className="h-14 px-6 text-lg font-semibold"
          >
            <Trash2 className="w-6 h-6" />
          </Button>
        </div>
        <p className="text-center text-green-600 font-medium text-sm">
          Success: Photo captured and ready for inspection.
        </p>
      </div>
    );
  }

  // 2. Camera Stream / Initialization State
  return (
    <div className="space-y-4">
      {/* Hidden file input for upload */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png"
        onChange={handleFileUpload}
        className="hidden"
      />

      <div className={cn(
        "relative rounded-xl overflow-hidden border-2 bg-black aspect-video flex items-center justify-center",
        error ? "border-destructive/50" : "border-accent shadow-inner"
      )}>
        {isLoading && !error && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-muted/20 backdrop-blur-sm text-foreground">
            <div className="w-12 h-12 border-4 border-accent/30 border-t-accent rounded-full animate-spin mb-4" />
            <p className="font-medium">Initializing camera...</p>
          </div>
        )}

        <video
          ref={videoRef}
          className={cn(
            "w-full h-full object-cover",
            !isStreaming && "hidden"
          )}
          playsInline
          muted
        />

        {!isStreaming && !isLoading && !error && (
          <div className="text-center p-6 space-y-4">
            <div className="w-20 h-20 rounded-full bg-accent/10 flex items-center justify-center mx-auto mb-2">
              <Camera className="w-10 h-10 text-accent" />
            </div>
            <div>
              <p className="text-lg font-bold">Camera Access Required</p>
              <p className="text-muted-foreground">Please allow camera access to start the inspection</p>
            </div>
            <Button onClick={startCamera} size="lg" className="bg-accent text-accent-foreground font-bold px-8 h-12">
              <Camera className="w-5 h-5 mr-2" />
              Grant Permission
            </Button>
          </div>
        )}

        {error && (
          <div className="p-6 w-full max-w-md">
            <Alert variant="destructive" className="bg-destructive/10 border-destructive">
              <AlertCircle className="h-5 w-5" />
              <AlertTitle className="font-bold ml-2">Camera Error</AlertTitle>
              <AlertDescription className="mt-2 text-sm leading-relaxed">
                {error}
              </AlertDescription>
            </Alert>
            <div className="mt-6 flex flex-col gap-3">
              <Button onClick={startCamera} variant="outline" className="w-full border-2 font-bold h-12">
                <RotateCcw className="w-5 h-5 mr-2" />
                Retry Camera
              </Button>
              <Button onClick={() => fileInputRef.current?.click()} variant="secondary" className="w-full font-bold h-12">
                <ImageIcon className="w-5 h-5 mr-2" />
                Upload Instead
              </Button>
            </div>
          </div>
        )}

        {isStreaming && (
          <div className="absolute top-4 left-4 z-20">
            <div className="bg-red-500/80 text-white px-3 py-1 rounded-md text-xs font-bold flex items-center gap-2 backdrop-blur-sm">
              <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
              LIVE PREVIEW
            </div>
          </div>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-4">
        {isStreaming && (
          <>
            <Button
              onClick={capturePhoto}
              size="lg"
              className="flex-1 h-16 bg-accent hover:bg-accent/90 text-accent-foreground text-xl font-bold rounded-2xl shadow-xl transition-all active:scale-95"
            >
              <Camera className="w-8 h-8 mr-3" />
              Capture Photo
            </Button>
            <Button
              variant="outline"
              size="lg"
              onClick={switchCamera}
              className="h-16 w-16 border-2 font-bold flex items-center justify-center p-0"
            >
              <RotateCcw className="w-6 h-6" />
            </Button>
          </>
        )}

        {!isStreaming && !error && !isLoading && (
          <Button
            onClick={startCamera}
            size="lg"
            className="flex-1 h-16 bg-accent hover:bg-accent/90 text-accent-foreground text-xl font-bold rounded-2xl shadow-xl transition-all"
          >
            <Camera className="w-8 h-8 mr-3" />
            Start Camera
          </Button>
        )}

        <Button
          variant="outline"
          size="lg"
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "h-16 border-2 font-bold",
            isStreaming || (!isLoading && !error) ? "w-full sm:w-auto px-8" : "w-full"
          )}
        >
          <ImageIcon className="w-6 h-6 mr-2 text-accent" />
          Upload Photo
        </Button>
      </div>
    </div>
  );
};

// Missing icon import for cleanup
import { Trash2 } from 'lucide-react';

