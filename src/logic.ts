import React, { useState, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { 
  auth, 
  db, 
  signInWithPopup, 
  signOut, 
  googleProvider, 
  handleFirestoreError, 
  OperationType 
} from './firebase';
import { 
  onAuthStateChanged, 
  User as FirebaseUser 
} from 'firebase/auth';
import { 
  collection, 
  query, 
  orderBy, 
  getDocs, 
  addDoc, 
  serverTimestamp, 
  deleteDoc, 
  doc,
  setDoc
} from 'firebase/firestore';

// --- Types ---
export interface RadarScores {
  brandingClarity: number;
  contentConsistency: number;
  engagementSignals: number;
  bioQuality: number;
  visualIdentity: number;
}

export interface AuditReport {
  archetype: { name: string; emoji: string; description: string };
  overallScore: number;
  radarScores: RadarScores;
  strengths: string[];
  weaknesses: string[];
  actionPlan: {
    days12: string;
    days34: string;
    days56: string;
    day7: string;
  };
  platform: string;
  createdAt?: any;
  id?: string;
}

export type Platform = 'Instagram' | 'LinkedIn' | 'Twitter' | 'YouTube' | 'Other';

export const useAppLogic = () => {
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [history, setHistory] = useState<AuditReport[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [profileUrl, setProfileUrl] = useState('');
  const [profileData, setProfileData] = useState('');
  const [selectedPlatform, setSelectedPlatform] = useState<Platform>('Instagram');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<AuditReport | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        syncUserProfile(currentUser);
        loadHistory(currentUser.uid);
      } else {
        setHistory([]);
      }
    });
    return () => unsubscribe();
  }, []);

  const syncUserProfile = async (currentUser: FirebaseUser) => {
    const userRef = doc(db, 'users', currentUser.uid);
    try {
      await setDoc(userRef, {
        email: currentUser.email,
        displayName: currentUser.displayName,
        photoURL: currentUser.photoURL,
        lastActive: new Date().toISOString()
      }, { merge: true });
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `users/${currentUser.uid}`);
    }
  };

  const loadHistory = async (userId: string) => {
    const path = `users/${userId}/audits`;
    try {
      const q = query(collection(db, path), orderBy('createdAt', 'desc'));
      const querySnapshot = await getDocs(q);
      const docs = querySnapshot.docs.map(doc => ({ ...doc.data(), id: doc.id } as AuditReport));
      setHistory(docs);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, path);
    }
  };

  const handleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      console.error('Login failed', err);
      setError('Google Login failed. Please check your connection.');
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      setUser(null);
      setHistory([]);
      setShowHistory(false);
    } catch (err) {
      console.error('Logout failed', err);
    }
  };

  const saveAudit = async (auditData: AuditReport) => {
    if (!user) return;
    const path = `users/${user.uid}/audits`;
    try {
      await addDoc(collection(db, path), {
        ...auditData,
        profileUrl,
        createdAt: serverTimestamp()
      });
      loadHistory(user.uid);
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, path);
    }
  };

  const deleteHistoryItem = async (e: React.MouseEvent, auditId: string) => {
    e.stopPropagation();
    if (!user) return;
    const path = `users/${user.uid}/audits/${auditId}`;
    try {
      await deleteDoc(doc(db, path));
      setHistory(prev => prev.filter(item => item.id !== auditId));
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, path);
    }
  };

  const analyzeProfile = async () => {
    if (!profileData) {
      setError('Please paste profile data to analyze');
      return;
    }

    setIsAnalyzing(true);
    setError(null);
    setReport(null);

    try {
      const ai = new GoogleGenAI({ apiKey: (process.env as any).GEMINI_API_KEY });
      
      const prompt = `
        As a brutally honest yet brilliant Social Media Brand Strategist, conduct a rigorous "Roast & Audit" of this ${selectedPlatform} profile:
        "URL: ${profileUrl}\nData: ${profileData}"

        Tone: Sharp, witty, and slightly roasts the weaknesses, but provides high-value professional insights for growth.
        
        Return ONLY a JSON object with the following structure:
        {
          "archetype": { "name": "Name", "emoji": "🚀", "description": "A sharp, witty summary of their current vibe" },
          "overallScore": number (0-100),
          "radarScores": {
            "brandingClarity": number (0-10),
            "contentConsistency": number (0-10),
            "engagementSignals": number (0-10),
            "bioQuality": number (0-10),
            "visualIdentity": number (0-10)
          },
          "strengths": ["string", "string"],
          "weaknesses": ["string", "string"],
          "actionPlan": {
            "days12": "Immediate fix (The band-aid)",
            "days34": "Structural change (The upgrade)",
            "days56": "Content shift (The pivot)",
            "day7": "Review (The glow up check)"
          },
          "platform": "${selectedPlatform}"
        }
        Return ONLY the JSON. No explanation. No markdown.
      `;

      const result = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt
      });

      const responseText = result.text || '';
      const cleanedJson = responseText.replace(/```json|```/gi, '').trim();
      const parsedReport = JSON.parse(cleanedJson) as AuditReport;
      
      setReport(parsedReport);
      
      if (user) {
        saveAudit(parsedReport);
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to analyze profile. Please try again later.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return {
    isDarkMode, setIsDarkMode,
    user,
    history,
    showHistory, setShowHistory,
    profileUrl, setProfileUrl,
    profileData, setProfileData,
    selectedPlatform, setSelectedPlatform,
    isAnalyzing,
    report, setReport,
    error, setError,
    handleLogin,
    handleLogout,
    analyzeProfile,
    deleteHistoryItem
  };
};
