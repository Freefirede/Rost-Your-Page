import React, { useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Search, 
  Send, 
  RefreshCcw, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  Calendar, 
  Target, 
  Zap, 
  BarChart3,
  Instagram,
  Linkedin,
  Twitter,
  Youtube,
  Globe,
  Loader2,
  Moon,
  Sun,
  LogIn,
  LogOut,
  History,
  Trash2,
  ChevronRight
} from 'lucide-react';
import html2canvas from 'html2canvas';

// Logic and UI Components
import { useAppLogic, Platform } from './logic';
import { RadarChart, ScoreRing } from './components/ReportCharts';

export default function App() {
  const {
    isDarkMode, setIsDarkMode,
    user,
    history,
    showHistory, setShowHistory,
    profileUrl, setProfileUrl,
    profileData, setProfileData,
    selectedPlatform, setSelectedPlatform,
    isAnalyzing,
    report, setReport,
    error,
    handleLogin,
    handleLogout,
    analyzeProfile,
    deleteHistoryItem
  } = useAppLogic();

  const reportRef = useRef<HTMLDivElement>(null);

  const downloadReport = async () => {
    if (!reportRef.current) return;
    try {
      const canvas = await html2canvas(reportRef.current, {
        backgroundColor: '#0a0a0f',
        scale: 2,
        logging: false,
      });
      const link = document.createElement('a');
      link.download = `Roast_Your_Page_Audit_${report?.archetype.name.replace(/\s+/g, '_')}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (err) {
      console.error('Download failed', err);
    }
  };

  const platforms: Platform[] = ['Instagram', 'LinkedIn', 'Twitter', 'YouTube', 'Other'];

  return (
    <div className="min-h-screen selection:bg-purple-500/30 transition-colors duration-500">
      <div className="max-w-[900px] mx-auto p-4 md:p-8 space-y-12">
        
        {/* Top Navbar */}
        <div className="flex justify-between items-center pt-4">
          <div className="flex items-center gap-3">
             {user ? (
               <div className="flex items-center gap-3">
                 <img src={user.photoURL || ''} alt="User" className="w-8 h-8 rounded-full border border-accent/20" />
                 <div className="hidden sm:block">
                   <p className="text-[10px] micro-label leading-none">{user.displayName}</p>
                   <button onClick={handleLogout} className="text-[9px] uppercase tracking-widest text-text-secondary hover:text-accent font-bold mt-1">Disconnect</button>
                 </div>
                 <button 
                  onClick={() => setShowHistory(!showHistory)} 
                  className={`p-2 rounded-lg premium-card transition-all ${showHistory ? 'border-accent bg-accent/5' : ''}`}
                  title="View History"
                 >
                   <History className={`w-4 h-4 ${showHistory ? 'text-accent' : 'text-text-secondary'}`} />
                 </button>
               </div>
             ) : (
               <button 
                onClick={handleLogin}
                className="flex items-center gap-2 px-4 py-2 bg-accent/10 border border-accent/30 rounded-xl text-[10px] font-bold uppercase tracking-widest text-accent hover:bg-accent/20 transition-all"
               >
                 <LogIn className="w-3.5 h-3.5" />
                 Secure Vault Login
               </button>
             )}
          </div>

          <button
            onClick={() => setIsDarkMode(!isDarkMode)}
            className="p-3 rounded-full premium-card hover:scale-110 active:scale-95 transition-all text-text-primary"
            aria-label="Toggle Theme"
          >
            {isDarkMode ? <Sun className="w-5 h-5 text-yellow-400" /> : <Moon className="w-5 h-5 text-accent" />}
          </button>
        </div>

        {/* History Overlay */}
        <AnimatePresence>
          {showHistory && user && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: -20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -20 }}
              className="premium-card rounded-2xl p-6 shadow-2xl z-50 absolute top-24 left-4 right-4 md:left-auto md:right-8 md:w-[400px] max-h-[60vh] overflow-y-auto"
            >
              <div className="flex justify-between items-center mb-6">
                <h3 className="micro-label">Memory Core (Past Roasts)</h3>
                <button onClick={() => setShowHistory(false)} className="text-text-secondary hover:text-text-primary">✕</button>
              </div>
              
              {history.length === 0 ? (
                <p className="text-center py-10 text-xs text-text-secondary italic">No past intelligence found.</p>
              ) : (
                <div className="space-y-3">
                  {history.map((item) => (
                    <div 
                      key={item.id}
                      onClick={() => {
                        setReport(item);
                        setShowHistory(false);
                      }}
                      className="group p-4 bg-bg-primary/50 border border-border rounded-xl hover:border-accent/40 cursor-pointer transition-all flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-2xl">{item.archetype.emoji}</div>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider">{item.archetype.name}</p>
                          <p className="text-[10px] text-text-secondary">{item.platform} • {item.createdAt?.toDate().toLocaleDateString()}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-accent">{item.overallScore}</span>
                        <button 
                          onClick={(e) => deleteHistoryItem(e, item.id!)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 hover:bg-rose-500/10 hover:text-rose-500 rounded-lg transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                        <ChevronRight className="w-4 h-4 text-text-secondary group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {/* Header */}
        <header className="text-center space-y-6 pt-8 pb-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
          >
            <h1 className="text-7xl md:text-9xl font-bold tracking-tightest gradient-text leading-[0.85] uppercase">
              Roast Your Page
            </h1>
            <div className="flex items-center justify-center gap-4 mt-6">
              <div className="h-px w-8 bg-border" />
              <p className="micro-label text-accent">AI BRAND ROAST & AUDIT</p>
              <div className="h-px w-8 bg-border" />
            </div>
          </motion.div>
        </header>

        {/* Input Section */}
        <div className="premium-card rounded-2xl p-6 md:p-12 space-y-10 shadow-2xl relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-accent to-transparent opacity-50" />
          <div className="space-y-8">
            <div className="space-y-3">
              <label className="micro-label">Profile Connection</label>
              <div className="relative group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-text-secondary group-focus-within:text-accent transition-colors" />
                <input
                  type="text"
                  placeholder="https://instagram.com/yourhandle"
                  value={profileUrl}
                  onChange={(e) => setProfileUrl(e.target.value)}
                  className="w-full bg-bg-primary/50 border border-border rounded-xl pl-12 pr-4 py-4 focus:border-accent/40 focus:outline-none transition-all text-sm"
                />
              </div>
            </div>

            <div className="space-y-4">
              <label className="micro-label">Operational Domain</label>
              <div className="flex flex-wrap gap-2">
                {platforms.map((p) => (
                  <button
                    key={p}
                    onClick={() => setSelectedPlatform(p)}
                    className={`px-5 py-2 rounded-lg text-xs font-semibold uppercase tracking-widest border transition-all ${
                      selectedPlatform === p 
                      ? 'bg-accent/10 border-accent text-accent' 
                      : 'bg-transparent border-border text-text-secondary hover:border-white/20'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <label className="micro-label">Intelligence Source</label>
              <textarea
                placeholder="Paste profile biography, metadata, recent posts..."
                value={profileData}
                onChange={(e) => setProfileData(e.target.value)}
                className="w-full h-40 bg-bg-primary/50 border border-border rounded-xl p-5 focus:border-accent/40 focus:outline-none transition-all resize-none text-sm leading-relaxed"
              />
            </div>
          </div>

          <button
            onClick={analyzeProfile}
            disabled={isAnalyzing}
            className={`w-full py-5 rounded-xl text-xs font-bold uppercase tracking-[0.2em] flex items-center justify-center gap-4 transition-all relative overflow-hidden group/btn ${
              isAnalyzing 
              ? 'bg-border cursor-not-allowed text-text-secondary' 
              : 'bg-text-primary text-bg-primary hover:scale-[1.02] active:scale-[0.98]'
            }`}
          >
            {isAnalyzing ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Processing data
              </>
            ) : (
              <>
                Initiate Brand Audit
                <Send className="w-4 h-4" />
              </>
            )}
          </button>

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-500 p-4 rounded-xl flex items-center gap-3 text-sm">
              <AlertCircle className="w-5 h-5" />
              {error}
            </div>
          )}
        </div>

        {/* Results / Report */}
        {report && !isAnalyzing && (
          <div ref={reportRef} className="space-y-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
            <div className="premium-card rounded-2xl p-10 md:p-20 text-center space-y-8 relative overflow-hidden group shadow-2xl">
              <span className="micro-label text-accent bg-accent/5 px-4 py-1.5 rounded-full inline-block">Brand Archetype</span>
              <div className="text-8xl py-4">{report.archetype.emoji}</div>
              <h2 className="text-6xl md:text-8xl font-bold font-serif italic tracking-tight uppercase max-w-2xl mx-auto leading-none gradient-text">
                {report.archetype.name}
              </h2>
              <p className="text-xl md:text-2xl text-text-secondary max-w-2xl mx-auto font-light">{report.archetype.description}</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="premium-card rounded-2xl p-12 flex flex-col items-center justify-center space-y-8">
                <div className="micro-label">Consolidated Score</div>
                <ScoreRing score={report.overallScore} />
              </div>
              <div className="premium-card rounded-2xl p-12 flex flex-col items-center justify-center space-y-8">
                <div className="micro-label">Identity Dimensions</div>
                <RadarChart scores={report.radarScores} />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="premium-card rounded-2xl p-10 space-y-8">
                <div className="flex items-center gap-4">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  <h3 className="micro-label !text-emerald-500">Strengths</h3>
                </div>
                <ul className="space-y-4">
                  {report.strengths.map((s, i) => <li key={i} className="text-sm opacity-80">• {s}</li>)}
                </ul>
              </div>
              <div className="premium-card rounded-2xl p-10 space-y-8">
                <div className="flex items-center gap-4">
                  <AlertCircle className="w-5 h-5 text-amber-500" />
                  <h3 className="micro-label !text-amber-500">Vulnerabilities</h3>
                </div>
                <ul className="space-y-4">
                  {report.weaknesses.map((w, i) => <li key={i} className="text-sm opacity-80">• {w}</li>)}
                </ul>
              </div>
            </div>

            <div className="premium-card rounded-2xl p-10 space-y-10 group overflow-hidden">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <Target className="w-5 h-5 text-accent" />
                  <h3 className="micro-label">7-Day Strategic Correction</h3>
                </div>
                <button onClick={downloadReport} className="flex items-center gap-2 px-4 py-2 bg-text-primary text-bg-primary rounded-lg text-[10px] font-bold uppercase tracking-widest hover:scale-105 transition-all">
                  <Download className="w-3.5 h-3.5" />
                  Export Intelligence
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                {[
                  { label: "Day 1-2", val: report.actionPlan.days12, icon: <RefreshCcw className="w-5 h-5" /> },
                  { label: "Day 3-4", val: report.actionPlan.days34, icon: <Zap className="w-5 h-5" /> },
                  { label: "Day 5-6", val: report.actionPlan.days56, icon: <BarChart3 className="w-5 h-5" /> },
                  { label: "Day 7", val: report.actionPlan.day7, icon: <Calendar className="w-5 h-5" /> }
                ].map((step, idx) => (
                  <div key={idx} className="space-y-4">
                    <div className="text-accent opacity-40">{step.icon}</div>
                    <h4 className="text-[10px] font-bold uppercase tracking-widest text-text-secondary">{step.label}</h4>
                    <p className="text-xs leading-relaxed opacity-80">{step.val}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
