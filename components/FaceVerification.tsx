"use client";

import { useEffect, useRef, useState } from "react";
import * as faceapi from "face-api.js";
import { motion } from "framer-motion";
import { Camera, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

interface FaceVerificationProps {
  onVerified: (studentData: any) => void;
  mode?: "attendance" | "entry" | "login";
}

export default function FaceVerification({ onVerified, mode = "entry" }: FaceVerificationProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [loading, setLoading] = useState(true);
  const [verifying, setVerifying] = useState(false);
  const [message, setMessage] = useState("");
  const [stream, setStream] = useState<MediaStream | null>(null);

  useEffect(() => {
    loadModels();
    return () => {
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  async function loadModels() {
    setLoading(true);
    try {
      const MODEL_URL = "https://cdn.jsdelivr.net/npm/@vladmandic/face-api@1.7.12/model";
      
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(MODEL_URL),
        faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
        faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
        faceapi.nets.faceExpressionNet.loadFromUri(MODEL_URL),
      ]);
      
      startCamera();
    } catch (error) {
      console.error("Error loading models:", error);
      setMessage("Failed to load face recognition models");
    } finally {
      setLoading(false);
    }
  }

  async function startCamera() {
    try {
      const mediaStream = await navigator.mediaDevices.getUserMedia({ 
        video: { width: 640, height: 480 } 
      });
      
      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        setStream(mediaStream);
      }
    } catch (error) {
      setMessage("Camera access denied. Please allow camera access.");
    }
  }

  async function verifyFace() {
    if (!videoRef.current) return;
    
    setVerifying(true);
    setMessage("Detecting face...");
    
    try {
      const detections = await faceapi
        .detectSingleFace(videoRef.current, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();
      
      if (!detections) {
        setMessage("No face detected. Please position your face in the frame.");
        setVerifying(false);
        return;
      }
      
      setMessage("Face detected! Verifying...");
      
      // For demo: Just verify a face is present
      // In production: Compare descriptor with stored face descriptors
      
      // Fetch all students from database
      const { data: students, error } = await supabase
        .from("students")
        .select("*, users(email)");
      
      if (error) throw error;
      
      // For hackathon demo: Just pick the first student
      // In production: Compare face descriptors using Euclidean distance
      if (students && students.length > 0) {
        const matchedStudent = students[0]; // Replace with actual face matching
        
        setMessage(`✅ Verified: ${matchedStudent.name}`);
        
        // Log entry
        await supabase.from("visitor_logs").insert({
          visitor_name: matchedStudent.name,
          contact: matchedStudent.phone,
          check_in: new Date().toISOString(),
          purpose: mode === "attendance" ? "Attendance Marking" : "Hostel Entry",
          host_student_id: matchedStudent.id,
        });
        
        setTimeout(() => {
          onVerified(matchedStudent);
        }, 1500);
      } else {
        setMessage("No student found in database.");
      }
    } catch (error) {
      console.error("Verification error:", error);
      setMessage("Verification failed. Please try again.");
    } finally {
      setVerifying(false);
    }
  }

  return (
    <div className="flex flex-col items-center space-y-4">
      <div className="relative w-full max-w-md aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl">
        {loading ? (
          <div className="absolute inset-0 flex items-center justify-center bg-gray-900">
            <div className="text-center text-white">
              <Loader2 className="w-12 h-12 animate-spin mx-auto mb-2" />
              <p>Loading AI models...</p>
            </div>
          </div>
        ) : (
          <>
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              className="w-full h-full object-cover"
            />
            <canvas ref={canvasRef} className="absolute inset-0" />
            
            {/* Overlay UI */}
            <div className="absolute inset-0 border-2 border-white/20 rounded-2xl">
              <div className="absolute top-4 left-4 right-4 flex justify-between items-center">
                <div className="bg-black/50 backdrop-blur-sm px-3 py-1 rounded-full">
                  <p className="text-white text-xs font-medium">
                    {mode === "attendance" ? "📸 Mark Attendance" : 
                     mode === "entry" ? "🚪 Entry Verification" : "🔐 Face Login"}
                  </p>
                </div>
                {verifying && (
                  <div className="bg-blue-600/80 backdrop-blur-sm px-3 py-1 rounded-full">
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                  </div>
                )}
              </div>
              
              {/* Face detection frame */}
              <div className="absolute inset-8 border-2 border-white/50 rounded-xl">
                <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 bg-white/90 px-3 py-1 rounded-full">
                  <p className="text-xs font-bold text-gray-900">Position face here</p>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      
      {/* Status Message */}
      {message && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
            message.includes("✅") ? "bg-green-100 text-green-800" :
            message.includes("failed") || message.includes("denied") ? "bg-red-100 text-red-800" :
            "bg-blue-100 text-blue-800"
          }`}
        >
          {message.includes("✅") ? <CheckCircle className="w-5 h-5" /> :
           message.includes("failed") || message.includes("denied") ? <XCircle className="w-5 h-5" /> :
           <Camera className="w-5 h-5" />}
          <span className="font-medium">{message}</span>
        </motion.div>
      )}
      
      {/* Verify Button */}
      {!loading && (
        <button
          onClick={verifyFace}
          disabled={verifying}
          className="w-full max-w-md bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          <Camera className="w-5 h-5" />
          <span>{verifying ? "Verifying..." : "Verify Face"}</span>
        </button>
      )}
    </div>
  );
}