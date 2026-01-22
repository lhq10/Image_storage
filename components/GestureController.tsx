
import React, { useEffect, useRef, useState } from 'react';
import * as mpCamera from '@mediapipe/camera_utils';
import * as mpHands from '@mediapipe/hands';
import * as mpDrawing from '@mediapipe/drawing_utils';
import { motion } from 'framer-motion';
import { Hand, Loader2 } from 'lucide-react';

const Hands = (mpHands as any).Hands || (mpHands as any).default?.Hands || (mpHands as any).default;
const Camera = (mpCamera as any).Camera || (mpCamera as any).default?.Camera || (mpCamera as any).default;
const { drawConnectors, drawLandmarks } = mpDrawing as any;
const HAND_CONNECTIONS = (mpHands as any).HAND_CONNECTIONS || (mpHands as any).default?.HAND_CONNECTIONS;

interface GestureControllerProps {
  onGesture: (data: GestureData) => void;
  isActive: boolean;
}

export interface GestureData {
  cursor: { x: number; y: number };
  zoomDelta: number;
  rotationDelta: number;
  isPointing: boolean;
}

const GestureController: React.FC<GestureControllerProps> = ({ onGesture, isActive }) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);
  const lastPinchDist = useRef<number | null>(null);
  const lastHandX = useRef<number | null>(null);
  const handsRef = useRef<any>(null);
  const cameraRef = useRef<any>(null);

  useEffect(() => {
    if (!videoRef.current || !canvasRef.current || !isActive) return;

    // Khởi tạo Hands instance
    const hands = new Hands({
      locateFile: (file: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`,
    });
    handsRef.current = hands;

    hands.setOptions({
      maxNumHands: 1,
      modelComplexity: 0,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.7,
    });

    hands.onResults((results: any) => {
      if (!canvasRef.current || !isActive) return;
      
      const canvasCtx = canvasRef.current.getContext('2d');
      if (!canvasCtx) return;

      canvasCtx.save();
      canvasCtx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
      
      canvasCtx.translate(canvasRef.current.width, 0);
      canvasCtx.scale(-1, 1);
      
      canvasCtx.drawImage(results.image, 0, 0, canvasRef.current.width, canvasRef.current.height);

      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const landmarks = results.multiHandLandmarks[0];
        
        if (drawConnectors && drawLandmarks && HAND_CONNECTIONS) {
          drawConnectors(canvasCtx, landmarks, HAND_CONNECTIONS, { color: '#13b6ec', lineWidth: 2 });
          drawLandmarks(canvasCtx, landmarks, { color: '#ffffff', lineWidth: 1, radius: 2 });
        }

        const indexTip = landmarks[8];
        const thumbTip = landmarks[4];
        const middleTip = landmarks[12];

        const cursorX = (1 - indexTip.x) * 2 - 1; 
        const cursorY = (1 - indexTip.y) * 2 - 1;

        const dist = Math.hypot(indexTip.x - thumbTip.x, indexTip.y - thumbTip.y);
        let zoomDelta = 0;
        if (lastPinchDist.current !== null) {
          zoomDelta = (dist - lastPinchDist.current) * 15;
        }
        lastPinchDist.current = dist;

        const handX = landmarks[0].x; 
        let rotationDelta = 0;
        if (lastHandX.current !== null) {
          rotationDelta = (handX - lastHandX.current) * -8;
        }
        lastHandX.current = handX;

        const isPointing = indexTip.y < middleTip.y - 0.08;

        onGesture({
          cursor: { x: cursorX, y: cursorY },
          zoomDelta,
          rotationDelta,
          isPointing
        });
      } else {
        lastPinchDist.current = null;
        lastHandX.current = null;
      }
      canvasCtx.restore();
    });

    const camera = new Camera(videoRef.current, {
      onFrame: async () => {
        if (videoRef.current && handsRef.current) {
          try {
            await handsRef.current.send({ image: videoRef.current });
          } catch (e) {
            console.error("AI frame processing error:", e);
          }
        }
        if (!isReady) setIsReady(true);
      },
      width: 320,
      height: 240,
    });
    cameraRef.current = camera;
    camera.start();

    return () => {
      // Cleanup triệt để khi component unmount
      if (cameraRef.current) {
        // Kiểm tra xem phương thức stop có tồn tại không trước khi gọi
        if (typeof cameraRef.current.stop === 'function') {
          cameraRef.current.stop();
        }
        cameraRef.current = null;
      }

      // Luôn dừng stream thủ công từ video element để đảm bảo đèn camera tắt ngay lập tức
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        const tracks = stream.getTracks();
        tracks.forEach(track => track.stop());
        videoRef.current.srcObject = null;
      }

      if (handsRef.current) {
        try {
          handsRef.current.close();
        } catch (e) {
          console.error("Error closing hands instance:", e);
        }
        handsRef.current = null;
      }
      setIsReady(false);
    };
  }, [isActive]);

  if (!isActive) return null;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 20 }}
      className="fixed bottom-6 right-6 z-[100]"
    >
      <div className="relative group">
        <div className="absolute -inset-1 bg-gradient-to-r from-primary to-blue-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000"></div>
        <div className="relative bg-background-dark border border-white/10 rounded-2xl overflow-hidden shadow-2xl w-48 h-36 md:w-64 md:h-48">
          <video ref={videoRef} className="hidden" playsInline muted />
          <canvas ref={canvasRef} className="w-full h-full object-cover grayscale opacity-60 group-hover:grayscale-0 group-hover:opacity-100 transition-all" width={320} height={240} />
          
          <div className="absolute top-2 left-2 px-2 py-1 bg-background-dark/80 backdrop-blur-md rounded-md border border-white/5 flex items-center gap-2">
            <Hand className="w-3 h-3 text-primary animate-pulse" />
            <span className="text-[8px] font-black uppercase tracking-[0.2em]">Vision AI Active</span>
          </div>

          {!isReady && (
            <div className="absolute inset-0 bg-background-dark flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-6 h-6 text-primary animate-spin" />
              <span className="text-[10px] text-white/40 uppercase tracking-widest font-bold">Starting AI Camera</span>
            </div>
          )}
        </div>
      </div>
      
      <div className="mt-4 flex flex-col gap-2 items-end">
        <div className="px-3 py-1.5 bg-white/5 backdrop-blur-md border border-white/10 rounded-lg text-[9px] text-white/40 uppercase tracking-widest font-bold">
          Pinch to Zoom • Swipe to Rotate • Point to Select
        </div>
      </div>
    </motion.div>
  );
};

export default GestureController;
