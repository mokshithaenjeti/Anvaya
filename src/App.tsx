import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, Sparkles, Languages, Volume2, VolumeX, Play, Pause, Square, 
  UserPlus, LogIn, LogOut, RefreshCw, FileText, CheckCircle, AlertCircle, 
  Calendar, ChevronRight, Clock, Heart, Trash2, ArrowRight
} from 'lucide-react';
import { PRESET_ARTICLES, PresetArticle } from './data/presets';
import { NewsBrief } from './types';

export default function App() {
  // --- SESSION & USER STATE ---
  const [user, setUser] = useState<{ name: string; email: string; mobile?: string } | null>(() => {
    const saved = localStorage.getItem('bilingual-news-user');
    return saved ? JSON.parse(saved) : null;
  });
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem('bilingual-news-token');
  });

  // --- COMPONENT ACTIVE VIEWS & MODALS ---
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  
  // Auth Form Fields
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPhone, setAuthPhone] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  // --- BRIEFING DESK STATE ---
  const [inputText, setInputText] = useState('');
  const [inputLanguage, setInputLanguage] = useState<'English' | 'Telugu'>('English');
  const [isLoadingBrief, setIsLoadingBrief] = useState(false);
  const [loadingStep, setLoadingStep] = useState('');
  const [briefError, setBriefError] = useState('');
  
  const [activeBrief, setActiveBrief] = useState<NewsBrief | null>(() => {
    const saved = localStorage.getItem('anvaya-active-brief');
    return saved ? JSON.parse(saved) : null;
  });

  const [briefHistory, setBriefHistory] = useState<NewsBrief[]>(() => {
    const saved = localStorage.getItem('anvaya-brief-history');
    return saved ? JSON.parse(saved) : [];
  });

  // --- SPEECH NARRATIVE STATE ---
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);

  // --- SYNC TO STORAGE ---
  useEffect(() => {
    if (user) {
      localStorage.setItem('bilingual-news-user', JSON.stringify(user));
    } else {
      localStorage.removeItem('bilingual-news-user');
    }
  }, [user]);

  useEffect(() => {
    if (token) {
      localStorage.setItem('bilingual-news-token', token);
    } else {
      localStorage.removeItem('bilingual-news-token');
    }
  }, [token]);

  useEffect(() => {
    if (activeBrief) {
      localStorage.setItem('anvaya-active-brief', JSON.stringify(activeBrief));
    } else {
      localStorage.removeItem('anvaya-active-brief');
    }
  }, [activeBrief]);

  useEffect(() => {
    localStorage.setItem('anvaya-brief-history', JSON.stringify(briefHistory));
  }, [briefHistory]);

  // --- SPEECH SYNTHESIS ENGINE ---
  useEffect(() => {
    const updateVoices = () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        setVoices(window.speechSynthesis.getVoices());
      }
    };
    updateVoices();
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      window.speechSynthesis.onvoiceschanged = updateVoices;
    }
    return () => {
      if (typeof window !== 'undefined' && window.speechSynthesis) {
        window.speechSynthesis.onvoiceschanged = null;
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  const handleStartNarration = () => {
    if (!activeBrief) return;
    
    // Cancel any current speaking
    window.speechSynthesis.cancel();

    // Construct unified text with tiny natural pauses for narration
    const isTelugu = activeBrief.language === 'Telugu';
    let textToSpeak = '';
    
    if (isTelugu) {
      textToSpeak = `వార్తా ముఖ్యాంశాలు. శీర్షిక: ${activeBrief.title}. సారాంశం: ${activeBrief.summaryBox}. విశ్లేషణాత్మక అంశాలు: ${activeBrief.bulletPoints.join('. ')}`;
    } else {
      textToSpeak = `News Briefing. Title: ${activeBrief.title}. Summary: ${activeBrief.summaryBox}. Key details: ${activeBrief.bulletPoints.join('. ')}`;
    }

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = isTelugu ? 'te-IN' : 'en-US';
    
    // Find best regional voice
    const voiceLangPrefix = isTelugu ? 'te' : 'en';
    const bestVoice = voices.find(v => v.lang.toLowerCase().startsWith(voiceLangPrefix)) || 
                      voices.find(v => v.lang.toLowerCase().startsWith('en-in')) || 
                      null;
                      
    if (bestVoice) {
      utterance.voice = bestVoice;
    }

    utterance.rate = 0.9; // slightly slower for premium editorial dictation feel
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      setIsSpeaking(true);
      setIsPaused(false);
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utterance.onerror = (e) => {
      console.error('Speech synthesis error:', e);
      setIsSpeaking(false);
      setIsPaused(false);
    };

    window.speechSynthesis.speak(utterance);
  };

  const handlePauseResumeNarration = () => {
    if (!isSpeaking) return;
    if (isPaused) {
      window.speechSynthesis.resume();
      setIsPaused(false);
    } else {
      window.speechSynthesis.pause();
      setIsPaused(true);
    }
  };

  const handleStopNarration = () => {
    window.speechSynthesis.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  };

  // --- ACTIONS: AUTHENTICATION ---
  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthLoading(true);

    const url = authMode === 'register' ? '/api/auth/register' : '/api/auth/login';
    const payload = authMode === 'register' 
      ? { name: authName, email: authEmail, phone: authPhone, password: authPassword }
      : { email: authEmail, password: authPassword };

    try {
      const res = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await res.json();
      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Authentication failed');
      }

      setUser({
        name: data.user.name,
        email: data.user.email,
        mobile: authMode === 'register' ? authPhone : undefined
      });
      setToken(data.token);
      
      // Reset forms & close modal
      setIsAuthModalOpen(false);
      setAuthName('');
      setAuthEmail('');
      setAuthPhone('');
      setAuthPassword('');
    } catch (err: any) {
      setAuthError(err.message || 'Server connection error');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    handleStopNarration();
    setUser(null);
    setToken(null);
    setActiveBrief(null);
    // Keep brief history local to the device
  };

  const triggerAuthModal = (mode: 'login' | 'register') => {
    setAuthMode(mode);
    setAuthError('');
    setIsAuthModalOpen(true);
  };

  // --- ACTIONS: NEWS BRIEFING ENGINE ---
  const handleGenerateBrief = async (textToProcess = inputText, langToProcess = inputLanguage) => {
    if (!user) {
      triggerAuthModal('login');
      return;
    }

    const trimmed = textToProcess.trim();
    if (!trimmed) {
      setBriefError('Please paste an article URL or long text content first.');
      return;
    }

    setBriefError('');
    setIsLoadingBrief(true);
    handleStopNarration();

    // Staggered cinematic visual steps for news briefing
    const steps = [
      'Establishing connection to ANVAYA AI Core...',
      'Analyzing content structure and primary entities...',
      'Synthesizing editorial news brief in target language...',
      'Formulating dynamic reading index...'
    ];

    let currentStep = 0;
    setLoadingStep(steps[0]);
    const stepInterval = setInterval(() => {
      currentStep++;
      if (currentStep < steps.length) {
        setLoadingStep(steps[currentStep]);
      }
    }, 1200);

    try {
      const res = await fetch('/api/news/brief', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ content: trimmed, language: langToProcess })
      });

      const data = await res.json();
      clearInterval(stepInterval);

      if (!res.ok || !data.success) {
        throw new Error(data.error || 'Failed to analyze article. Please verify content.');
      }

      const newBrief: NewsBrief = {
        id: `brief-${Date.now()}`,
        urlOrContent: trimmed,
        language: langToProcess,
        title: data.title,
        summaryBox: data.summaryBox,
        bulletPoints: data.bulletPoints,
        readingTime: data.readingTime,
        createdAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };

      setActiveBrief(newBrief);
      setBriefHistory(prev => {
        // Prevent duplicate titles in history
        const filtered = prev.filter(b => b.title !== newBrief.title);
        return [newBrief, ...filtered].slice(0, 10); // Keep last 10 briefs
      });

      // Clear input text if not a preset
      const isPreset = PRESET_ARTICLES.some(p => p.englishContent === trimmed || p.teluguContent === trimmed);
      if (!isPreset) {
        setInputText('');
      }

    } catch (err: any) {
      setBriefError(err.message || 'Connection lost during briefing. Using local analysis model.');
    } finally {
      setIsLoadingBrief(false);
      setLoadingStep('');
    }
  };

  const handleApplyPreset = (preset: PresetArticle) => {
    const isTelugu = inputLanguage === 'Telugu';
    const content = isTelugu ? preset.teluguContent : preset.englishContent;
    setInputText(content);
    // Auto submit to make testing extremely satisfying
    handleGenerateBrief(content, inputLanguage);
  };

  const handleToggleLanguage = (lang: 'English' | 'Telugu') => {
    setInputLanguage(lang);
    
    // Check if current input matches a preset. If so, update the text to the matching language preset instantly!
    const activePreset = PRESET_ARTICLES.find(p => p.englishContent === inputText || p.teluguContent === inputText);
    if (activePreset) {
      const updatedText = lang === 'Telugu' ? activePreset.teluguContent : activePreset.englishContent;
      setInputText(updatedText);
    }
  };

  const deleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setBriefHistory(prev => prev.filter(b => b.id !== id));
    if (activeBrief?.id === id) {
      setActiveBrief(null);
      handleStopNarration();
    }
  };

  const clearAllHistory = () => {
    setBriefHistory([]);
    setActiveBrief(null);
    handleStopNarration();
  };

  // Check router protection on enter (landing screen fallback)
  const isPlaygroundAccessible = !!user;

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1F2225] flex flex-col font-sans selection:bg-[#9B1C1C] selection:text-white">
      
      {/* --- VINTAGE NEWS DESK HEADER --- */}
      <header className="border-b-4 border-double border-[#E6DFD3] py-6 px-4 md:px-8 bg-[#FDFBF7]">
        <div className="max-w-7xl mx-auto flex flex-col items-center">
          
          {/* Metadata Topline */}
          <div className="w-full flex justify-between items-center text-xs font-mono text-[#4B5259] tracking-wider border-b border-[#E6DFD3] pb-2 mb-4">
            <div className="flex items-center gap-4">
              <span>VOL. XXVI NO. 178</span>
              <span className="hidden sm:inline">|</span>
              <span className="hidden sm:inline">ESTD. 2026</span>
            </div>
            <div className="flex items-center gap-2">
              <Calendar className="w-3 animate-pulse text-[#9B1C1C]" />
              <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
            </div>
          </div>

          {/* Master Masthead */}
          <div className="text-center my-2 select-none">
            <h1 className="font-display font-extrabold text-5xl md:text-7xl tracking-tighter text-[#1F2225] flex flex-col md:flex-row items-center justify-center gap-2 md:gap-5">
              <span className="text-[#9B1C1C] drop-shadow-sm font-serif italic">ANVAYA</span>
              <span className="hidden md:inline text-[#E6DFD3] text-4xl">★</span>
              <span className="font-telugu text-4xl md:text-5xl text-[#1F2225] font-semibold">అన్వయ</span>
            </h1>
            <p className="text-xs font-mono tracking-[0.25em] text-[#4B5259] mt-2 uppercase">
              Bilingual AI News Briefing Platform • ద్విభాషా ఏఐ వార్తా విశ్లేషణ వేదిక
            </p>
          </div>

          {/* User Session Badging */}
          <div className="w-full border-t border-[#E6DFD3] mt-4 pt-3 flex flex-col sm:flex-row justify-between items-center gap-2">
            <div className="text-xs font-mono text-[#4B5259] flex items-center gap-2">
              <span className="inline-block w-2 h-2 rounded-full bg-[#10B981] animate-ping"></span>
              <span>SECURE PROTOCOL • CORE SERVICE ONLINE</span>
            </div>

            {user ? (
              <div className="flex items-center gap-3">
                <span className="text-xs font-mono bg-[#E6DFD3] text-[#1F2225] px-2.5 py-1 rounded-sm flex items-center gap-1.5">
                  <BookOpen className="w-3.5 text-[#9B1C1C]" />
                  Reader: <strong className="font-sans">{user.name}</strong>
                </span>
                <button 
                  onClick={handleLogout}
                  className="text-xs font-mono border border-[#9B1C1C] hover:bg-[#9B1C1C] hover:text-white text-[#9B1C1C] px-3 py-1 rounded-sm transition-all duration-250 flex items-center gap-1 cursor-pointer"
                >
                  <LogOut className="w-3" />
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => triggerAuthModal('login')}
                  className="text-xs font-mono bg-transparent hover:bg-[#E6DFD3] text-[#1F2225] px-3.5 py-1.5 rounded-sm transition-all cursor-pointer border border-[#E6DFD3] flex items-center gap-1"
                >
                  <LogIn className="w-3.5" /> Login
                </button>
                <button 
                  onClick={() => triggerAuthModal('register')}
                  className="text-xs font-mono bg-[#9B1C1C] hover:bg-[#7F1717] text-white px-3.5 py-1.5 rounded-sm transition-all cursor-pointer flex items-center gap-1 shadow-sm"
                >
                  <UserPlus className="w-3.5" /> Register
                </button>
              </div>
            )}
          </div>

        </div>
      </header>

      {/* --- MAIN CORE PANELS --- */}
      <main className="flex-grow max-w-7xl mx-auto w-full px-4 md:px-8 py-8">
        
        {isPlaygroundAccessible ? (
          
          /* =========================================================================
             1. BILINGUAL NEWS BRIEFING ROOM (PLAYGROUND - SIGNED IN)
             ========================================================================= */
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* LEFT COLUMN: Controls, pasting, & presets (5 cols) */}
            <div className="lg:col-span-5 space-y-6">
              
              {/* Form Input Deck */}
              <div className="bg-[#FDFBF7] border border-[#E6DFD3] p-5 rounded-sm newsprint-shadow relative overflow-hidden">
                <div className="absolute top-0 left-0 right-0 h-1 bg-[#9B1C1C]"></div>
                <div className="flex justify-between items-center mb-4">
                  <h3 className="font-display font-bold text-lg text-[#1F2225] flex items-center gap-2 uppercase tracking-wide">
                    <FileText className="w-4.5 text-[#9B1C1C]" /> Press Desk
                  </h3>
                  
                  {/* Language Toggle */}
                  <div className="flex items-center bg-[#FAF7F2] border border-[#E6DFD3] rounded-sm p-1">
                    <button
                      onClick={() => handleToggleLanguage('English')}
                      className={`px-3 py-1 text-xs font-mono rounded-sm transition-all cursor-pointer ${
                        inputLanguage === 'English' 
                          ? 'bg-[#9B1C1C] text-white font-medium' 
                          : 'text-[#4B5259] hover:text-[#1F2225]'
                      }`}
                    >
                      🇺🇸 ENG
                    </button>
                    <button
                      onClick={() => handleToggleLanguage('Telugu')}
                      className={`px-3 py-1 text-xs font-mono rounded-sm transition-all cursor-pointer ${
                        inputLanguage === 'Telugu' 
                          ? 'bg-[#9B1C1C] text-white font-medium' 
                          : 'text-[#4B5259] hover:text-[#1F2225]'
                      }`}
                    >
                      🇮🇳 TEL
                    </button>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="block text-xs font-mono text-[#4B5259] uppercase mb-1.5">
                      {inputLanguage === 'English' 
                        ? 'Paste News Article text or URL link' 
                        : 'వార్తా వ్యాసం లేదా URL లింక్‌ను ఇక్కడ అతికించండి'}
                    </label>
                    <textarea
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder={inputLanguage === 'English' 
                        ? "Paste standard news website URL or dump the entire raw text of an article here..." 
                        : "వార్తా వెబ్‌సైట్ లింక్‌ను లేదా సవివరమైన సమాచారాన్ని ఇక్కడ అతికించండి..."}
                      className="w-full h-48 p-3 text-sm bg-[#FAF7F2] border border-[#E6DFD3] rounded-sm focus:outline-none focus:ring-1 focus:ring-[#9B1C1C] focus:border-[#9B1C1C] font-sans resize-none placeholder-[#8C939B]"
                    />
                  </div>

                  {briefError && (
                    <div className="p-3 bg-[#FDF2F2] border-l-4 border-[#EF4444] text-xs text-[#991B1B] flex items-start gap-2 rounded-sm font-sans">
                      <AlertCircle className="w-4 shrink-0 mt-0.5" />
                      <span>{briefError}</span>
                    </div>
                  )}

                  <button
                    onClick={() => handleGenerateBrief()}
                    disabled={isLoadingBrief}
                    className="w-full bg-[#1F2225] hover:bg-[#9B1C1C] text-white font-mono uppercase tracking-wider py-3 px-4 rounded-sm transition-all duration-200 cursor-pointer text-xs flex items-center justify-center gap-2 disabled:bg-[#8C939B]"
                  >
                    {isLoadingBrief ? (
                      <>
                        <RefreshCw className="w-3.5 animate-spin" />
                        Summarizing Article...
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5" />
                        {inputLanguage === 'English' ? 'Generate AI Briefing' : 'సారాంశాన్ని సృష్టించు'}
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Presets Cards */}
              <div className="bg-[#FDFBF7] border border-[#E6DFD3] p-5 rounded-sm newsprint-shadow">
                <h4 className="font-display font-bold text-xs text-[#1F2225] uppercase tracking-wider border-b border-[#E6DFD3] pb-2 mb-3">
                  Sample Briefing Feeds (మచ్చుతునకలు)
                </h4>
                <div className="space-y-3">
                  {PRESET_ARTICLES.map((article) => {
                    const previewText = inputLanguage === 'English' ? article.englishContent : article.teluguContent;
                    return (
                      <div 
                        key={article.id}
                        onClick={() => handleApplyPreset(article)}
                        className="p-3 bg-[#FAF7F2] border border-[#E6DFD3] hover:border-[#9B1C1C] rounded-sm cursor-pointer transition-all duration-150 group"
                      >
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-[10px] font-mono text-[#9B1C1C] bg-[#FDF2F2] px-1.5 py-0.5 uppercase tracking-wider rounded-sm">
                            {article.category}
                          </span>
                          <span className="text-[10px] font-mono text-[#8C939B]">
                            Preset
                          </span>
                        </div>
                        <h5 className="text-xs font-semibold text-[#1F2225] group-hover:text-[#9B1C1C] transition-colors leading-tight mb-1">
                          {inputLanguage === 'English' ? article.title : (article.id === "space-discovery" ? "అంగారక గ్రహంపై మంచు నిల్వలు" : article.id === "tech-innovation" ? "క్లీన్ టెక్నాలజీ పరిశోధన కేంద్రంగా భారత్" : "తెలంగాణ ఆలయంలో అరుదైన సంస్కృత శాసనాలు")}
                        </h5>
                        <p className="text-[11px] text-[#4B5259] line-clamp-2 leading-relaxed">
                          {previewText}
                        </p>
                        <div className="mt-2 text-[10px] font-mono text-[#9B1C1C] flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          Load Article & Analyze <ArrowRight className="w-3" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Archives sidebar (Brief History) */}
              {briefHistory.length > 0 && (
                <div className="bg-[#FDFBF7] border border-[#E6DFD3] p-5 rounded-sm newsprint-shadow">
                  <div className="flex justify-between items-center mb-3 pb-2 border-b border-[#E6DFD3]">
                    <h4 className="font-display font-bold text-xs text-[#1F2225] uppercase tracking-wider">
                      Session Archive ({briefHistory.length})
                    </h4>
                    <button 
                      onClick={clearAllHistory}
                      className="text-[10px] font-mono text-[#9B1C1C] hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3" /> Clear Archive
                    </button>
                  </div>
                  <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
                    {briefHistory.map((brief) => (
                      <div
                        key={brief.id}
                        onClick={() => {
                          setActiveBrief(brief);
                          handleStopNarration();
                        }}
                        className={`p-2.5 rounded-sm border cursor-pointer transition-all flex justify-between items-center gap-3 ${
                          activeBrief?.id === brief.id
                            ? 'bg-[#FDF2F2] border-[#9B1C1C]'
                            : 'bg-[#FAF7F2] border-[#E6DFD3] hover:border-[#1F2225]'
                        }`}
                      >
                        <div className="min-w-0">
                          <h5 className="text-xs font-medium text-[#1F2225] truncate leading-snug">
                            {brief.title}
                          </h5>
                          <div className="flex items-center gap-2 mt-1 text-[10px] font-mono text-[#4B5259]">
                            <span className="text-[#9B1C1C] font-semibold">{brief.language}</span>
                            <span>•</span>
                            <span>{brief.createdAt}</span>
                          </div>
                        </div>
                        <button
                          onClick={(e) => deleteHistoryItem(brief.id, e)}
                          className="p-1 hover:bg-[#E6DFD3] rounded-sm text-[#8C939B] hover:text-[#9B1C1C] cursor-pointer transition-colors"
                        >
                          <Trash2 className="w-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

            </div>

            {/* RIGHT COLUMN: Interactive Brief & Audio Desk (7 cols) */}
            <div className="lg:col-span-7 space-y-6">
              
              <AnimatePresence mode="wait">
                {isLoadingBrief ? (
                  
                  /* Animated loading state card */
                  <motion.div
                    key="loading-state"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    className="bg-[#FDFBF7] border-4 border-double border-[#E6DFD3] p-10 rounded-sm newsprint-shadow text-center min-h-[450px] flex flex-col items-center justify-center space-y-6"
                  >
                    <div className="relative">
                      <div className="w-16 h-16 rounded-full border-4 border-[#FAF7F2] border-t-[#9B1C1C] animate-spin"></div>
                      <Sparkles className="w-6 h-6 text-[#9B1C1C] absolute top-5 left-5 animate-pulse" />
                    </div>
                    <div className="space-y-2 max-w-sm">
                      <h3 className="font-display font-bold text-lg text-[#1F2225] uppercase tracking-wide">
                        ANVAYA Printing Press
                      </h3>
                      <p className="text-sm font-mono text-[#9B1C1C] min-h-6 animate-pulse">
                        {loadingStep}
                      </p>
                      <p className="text-xs text-[#4B5259] leading-relaxed">
                        Please wait while our bilingual AI translates, filters, and formats your news briefing card.
                      </p>
                    </div>
                  </motion.div>

                ) : activeBrief ? (
                  
                  /* Active Briefing Card (Vintage Newsprint Style) */
                  <motion.div
                    key={activeBrief.id}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    className="bg-[#FDFBF7] border-4 border-double border-[#E6DFD3] p-6 md:p-8 rounded-sm newsprint-shadow relative"
                  >
                    {/* Decorative Corner Accents */}
                    <div className="absolute top-2 left-2 w-3 h-3 border-t-2 border-l-2 border-[#E6DFD3]"></div>
                    <div className="absolute top-2 right-2 w-3 h-3 border-t-2 border-r-2 border-[#E6DFD3]"></div>
                    <div className="absolute bottom-2 left-2 w-3 h-3 border-b-2 border-l-2 border-[#E6DFD3]"></div>
                    <div className="absolute bottom-2 right-2 w-3 h-3 border-b-2 border-r-2 border-[#E6DFD3]"></div>

                    {/* Brief Header Banner */}
                    <div className="border-b border-[#E6DFD3] pb-4 mb-5 text-center">
                      <div className="flex justify-center items-center gap-2 mb-2">
                        <span className="text-[10px] font-mono uppercase tracking-widest text-[#9B1C1C] border border-[#9B1C1C] px-2 py-0.5 rounded-sm">
                          {activeBrief.language} News Brief
                        </span>
                        <span className="text-[#E6DFD3] text-xs">•</span>
                        <span className="text-[10px] font-mono text-[#4B5259] uppercase tracking-wider flex items-center gap-1">
                          <Clock className="w-3" /> {activeBrief.readingTime}
                        </span>
                      </div>
                      
                      <h2 className={`font-display font-extrabold text-xl md:text-3xl text-[#1F2225] leading-tight tracking-tight ${activeBrief.language === 'Telugu' ? 'font-telugu text-lg md:text-2xl font-bold leading-normal' : ''}`}>
                        {activeBrief.title}
                      </h2>
                    </div>

                    {/* --- SPEECH VOICE NARRATOR CONSOLE --- */}
                    <div className="bg-[#FAF7F2] border border-[#E6DFD3] p-4 rounded-sm mb-6 flex flex-col md:flex-row justify-between items-center gap-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2.5 bg-[#FDF2F2] rounded-full text-[#9B1C1C]">
                          {isSpeaking ? (
                            <Volume2 className="w-5 h-5 animate-bounce" />
                          ) : (
                            <VolumeX className="w-5 h-5 text-[#8C939B]" />
                          )}
                        </div>
                        <div>
                          <h4 className="text-xs font-mono font-bold uppercase text-[#1F2225] tracking-wide">
                            AI Audio Dictaphone (అన్వయ వాయిస్)
                          </h4>
                          <p className="text-[10px] font-mono text-[#4B5259] mt-0.5">
                            {isSpeaking 
                              ? (isPaused ? 'Narration Paused • క్లిక్ చేసి తిరిగి ప్రారంభించండి' : 'Narrating Briefing Card • ప్రసారం అవుతోంది...') 
                              : `Web Speech synthesis offline • Click Listen to dictate`}
                          </p>
                        </div>
                      </div>

                      {/* Narrator Controls */}
                      <div className="flex items-center gap-2">
                        {isSpeaking ? (
                          <>
                            <button
                              onClick={handlePauseResumeNarration}
                              className="px-3.5 py-1.5 text-xs font-mono border border-[#E6DFD3] hover:bg-[#E6DFD3] text-[#1F2225] rounded-sm transition-all cursor-pointer flex items-center gap-1"
                            >
                              {isPaused ? <Play className="w-3 text-[#10B981]" /> : <Pause className="w-3 text-[#F59E0B]" />}
                              {isPaused ? 'Resume' : 'Pause'}
                            </button>
                            <button
                              onClick={handleStopNarration}
                              className="px-3 py-1.5 text-xs font-mono border border-[#9B1C1C] bg-[#FDF2F2] text-[#9B1C1C] hover:bg-[#9B1C1C] hover:text-white rounded-sm transition-all cursor-pointer flex items-center gap-1"
                            >
                              <Square className="w-3 fill-current" />
                              Stop
                            </button>
                          </>
                        ) : (
                          <button
                            onClick={handleStartNarration}
                            className="bg-[#9B1C1C] hover:bg-[#7F1717] text-white px-4.5 py-1.5 rounded-sm transition-all text-xs font-mono uppercase tracking-wider cursor-pointer flex items-center gap-1.5 shadow-sm"
                          >
                            <Volume2 className="w-3.5" />
                            {activeBrief.language === 'Telugu' ? 'వినండి (Listen)' : 'Listen Narrative'}
                          </button>
                        )}
                      </div>
                    </div>

                    {/* MOCK VOICE SPEECH WAVE VISUALIZER */}
                    {isSpeaking && !isPaused && (
                      <div className="flex items-center justify-center gap-1 mb-5 h-4">
                        {[...Array(16)].map((_, i) => (
                          <motion.div
                            key={i}
                            className="w-1 bg-[#9B1C1C] rounded-full"
                            animate={{
                              height: [4, Math.random() * 16 + 4, 4]
                            }}
                            transition={{
                              duration: 0.8 + Math.random() * 0.4,
                              repeat: Infinity,
                              ease: "easeInOut"
                            }}
                          />
                        ))}
                      </div>
                    )}

                    {/* Structured Content Area */}
                    <div className="space-y-6">
                      
                      {/* 1. Summary Box */}
                      <div>
                        <h3 className="text-xs font-mono text-[#9B1C1C] uppercase tracking-wider mb-2 flex items-center gap-1">
                          <CheckCircle className="w-3.5" /> Executive Summary Box
                        </h3>
                        <div className={`p-4 bg-[#FDF2F2] border-l-4 border-[#9B1C1C] text-sm text-[#1F2225] font-sans leading-relaxed rounded-r-sm newsprint-shadow ${activeBrief.language === 'Telugu' ? 'font-telugu text-base leading-relaxed' : ''}`}>
                          {activeBrief.summaryBox}
                        </div>
                      </div>

                      {/* 2. Key Bullet Points */}
                      <div>
                        <h3 className="text-xs font-mono text-[#1F2225] uppercase tracking-wider mb-2.5 flex items-center gap-1">
                          <Sparkles className="w-3.5 text-[#9B1C1C]" /> Key Takeaways & Analytical Points
                        </h3>
                        <ul className="space-y-3">
                          {activeBrief.bulletPoints.map((point, index) => (
                            <li 
                              key={index}
                              className={`flex items-start gap-2.5 text-sm leading-relaxed text-[#1F2225] ${activeBrief.language === 'Telugu' ? 'font-telugu text-base leading-relaxed' : ''}`}
                            >
                              <span className="text-[#9B1C1C] shrink-0 mt-1 font-mono text-xs select-none">
                                ✦
                              </span>
                              <span>{point}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                    </div>

                    {/* Footer tagline */}
                    <div className="mt-8 pt-4 border-t border-[#E6DFD3] flex justify-between items-center text-[10px] font-mono text-[#8C939B]">
                      <span>ANVAYA NEWS briefing SYSTEM</span>
                      <span>TIME: {activeBrief.createdAt}</span>
                    </div>

                  </motion.div>
                ) : (
                  
                  /* Empty state card */
                  <div className="bg-[#FDFBF7] border-4 border-double border-[#E6DFD3] p-12 rounded-sm newsprint-shadow text-center min-h-[450px] flex flex-col items-center justify-center space-y-4 select-none">
                    <BookOpen className="w-12 h-12 text-[#E6DFD3] stroke-[1.2]" />
                    <div className="max-w-xs space-y-1.5">
                      <h3 className="font-display font-bold text-base text-[#1F2225] uppercase tracking-wide">
                        No Active Briefing
                      </h3>
                      <p className="text-xs text-[#4B5259] leading-relaxed">
                        The news ticker is quiet. Paste an article, enter a URL or select a sample feed from the left panel to generate your bilingual briefing summary card.
                      </p>
                    </div>
                  </div>

                )}
              </AnimatePresence>

            </div>

          </div>

        ) : (

          /* =========================================================================
             2. WELCOME / LANDING SPLASH PAGE (NOT SIGNED IN)
             ========================================================================= */
          <div className="max-w-4xl mx-auto py-12 md:py-20 space-y-12">
            
            {/* Main Presentation Pitch */}
            <div className="text-center space-y-6">
              <span className="text-xs font-mono text-[#9B1C1C] uppercase tracking-[0.25em] bg-[#FDF2F2] px-3 py-1 rounded-full border border-[#F5E1E1]">
                Pioneering Intelligent Regional Journalism
              </span>
              
              <h2 className="font-display font-extrabold text-3xl md:text-5xl tracking-tight text-[#1F2225] leading-tight">
                Summarize any URL or news article in <span className="text-[#9B1C1C] font-serif italic">English</span> or <span className="text-[#9B1C1C] font-telugu">తెలుగు</span> instantly.
              </h2>
              
              <p className="text-sm md:text-base text-[#4B5259] max-w-2xl mx-auto leading-relaxed">
                ANVAYA translates, synthesizes, and outputs beautiful editorial summary boxes and bullet points from any complex article or web link. Listen to professional regional narration on any device.
              </p>

              <div className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-3">
                <button
                  onClick={() => triggerAuthModal('register')}
                  className="w-full sm:w-auto bg-[#9B1C1C] hover:bg-[#7F1717] text-white font-mono uppercase tracking-wider py-3.5 px-8 rounded-sm transition-all duration-200 cursor-pointer shadow-md text-xs flex items-center justify-center gap-2 group"
                >
                  Create Free Account
                  <ArrowRight className="w-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  onClick={() => triggerAuthModal('login')}
                  className="w-full sm:w-auto border border-[#E6DFD3] bg-[#FDFBF7] hover:bg-[#E6DFD3] text-[#1F2225] font-mono uppercase tracking-wider py-3.5 px-8 rounded-sm transition-all duration-200 cursor-pointer text-xs flex items-center justify-center gap-1.5"
                >
                  <LogIn className="w-4" /> Enter Briefing Room
                </button>
              </div>
            </div>

            {/* Feature Highlights Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
              
              <div className="bg-[#FDFBF7] border border-[#E6DFD3] p-5 rounded-sm newsprint-shadow space-y-3">
                <div className="p-2.5 bg-[#FDF2F2] text-[#9B1C1C] w-fit rounded-sm">
                  <Languages className="w-5 h-5" />
                </div>
                <h4 className="font-display font-bold text-sm text-[#1F2225] uppercase tracking-wide">
                  True Bilingual Support
                </h4>
                <p className="text-xs text-[#4B5259] leading-relaxed">
                  Toggle dynamically between standard English and high-quality Unicode Telugu text formatting on any news article or website link.
                </p>
              </div>

              <div className="bg-[#FDFBF7] border border-[#E6DFD3] p-5 rounded-sm newsprint-shadow space-y-3">
                <div className="p-2.5 bg-[#FDF2F2] text-[#9B1C1C] w-fit rounded-sm">
                  <Sparkles className="w-5 h-5" />
                </div>
                <h4 className="font-display font-bold text-sm text-[#1F2225] uppercase tracking-wide">
                  AI Editorial Engine
                </h4>
                <p className="text-xs text-[#4B5259] leading-relaxed">
                  Powered by Gemini, ANVAYA isolates key facts, filters out noise or bias, and generates professional briefing cards automatically.
                </p>
              </div>

              <div className="bg-[#FDFBF7] border border-[#E6DFD3] p-5 rounded-sm newsprint-shadow space-y-3">
                <div className="p-2.5 bg-[#FDF2F2] text-[#9B1C1C] w-fit rounded-sm">
                  <Volume2 className="w-5 h-5" />
                </div>
                <h4 className="font-display font-bold text-sm text-[#1F2225] uppercase tracking-wide">
                  Text-to-Speech Narrator
                </h4>
                <p className="text-xs text-[#4B5259] leading-relaxed">
                  Listen to summaries spoken out loud. The system dynamically parses language constraints to speak in natural voices.
                </p>
              </div>

            </div>

          </div>

        )}

      </main>

      {/* --- FOOTER DESK --- */}
      <footer className="border-t-4 border-double border-[#E6DFD3] bg-[#FDFBF7] py-6 px-4 md:px-8 mt-12">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-mono text-[#8C939B]">
          <div className="text-center md:text-left">
            <span>© 2026 ANVAYA BILINGUAL NEWS PLATFORM • అన్వయ వార్తా విశ్లేషణ వేదిక</span>
          </div>
          <div className="flex gap-4">
            <span className="hover:text-[#9B1C1C] transition-colors">EDITORIAL BOARD</span>
            <span>•</span>
            <span className="hover:text-[#9B1C1C] transition-colors">ARCHIVE LIST</span>
            <span>•</span>
            <span className="hover:text-[#9B1C1C] transition-colors">SECURITY SCHEME</span>
          </div>
        </div>
      </footer>

      {/* =========================================================================
         3. MODAL: REGISTRATION & LOGIN (VINTAGE NEWSPRINT DIALOG)
         ========================================================================= */}
      <AnimatePresence>
        {isAuthModalOpen && (
          <div className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-[#FDFBF7] border-4 border-double border-[#E6DFD3] max-w-md w-full p-6 md:p-8 rounded-sm newsprint-shadow relative"
            >
              
              {/* Close button */}
              <button
                onClick={() => setIsAuthModalOpen(false)}
                className="absolute top-3 right-3 text-sm font-mono hover:text-[#9B1C1C] transition-colors cursor-pointer border border-[#E6DFD3] bg-[#FAF7F2] px-2 py-0.5 rounded-sm"
              >
                [X]
              </button>

              <div className="text-center pb-4 mb-6 border-b border-[#E6DFD3]">
                <h3 className="font-display font-extrabold text-2xl text-[#1F2225] tracking-tight">
                  {authMode === 'login' ? 'SIGN IN READER' : 'REGISTER READER'}
                </h3>
                <p className="text-[10px] font-mono uppercase tracking-wider text-[#9B1C1C] mt-1">
                  ANVAYA BILINGUAL NEWS DESK COHORT
                </p>
              </div>

              {authError && (
                <div className="mb-4 p-3 bg-[#FDF2F2] border-l-4 border-[#EF4444] text-xs text-[#991B1B] flex items-start gap-2 rounded-sm font-sans">
                  <AlertCircle className="w-4 shrink-0 mt-0.5" />
                  <span>{authError}</span>
                </div>
              )}

              <form onSubmit={handleAuthSubmit} className="space-y-4">
                
                {authMode === 'register' && (
                  <div>
                    <label className="block text-[11px] font-mono text-[#4B5259] uppercase mb-1">
                      Full Name (పూర్తి పేరు)
                    </label>
                    <input
                      type="text"
                      required
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      placeholder="e.g. Rama Rao"
                      className="w-full p-2.5 text-sm bg-[#FAF7F2] border border-[#E6DFD3] rounded-sm focus:outline-none focus:ring-1 focus:ring-[#9B1C1C] focus:border-[#9B1C1C] placeholder-[#8C939B]"
                    />
                  </div>
                )}

                {authMode === 'register' && (
                  <div>
                    <label className="block text-[11px] font-mono text-[#4B5259] uppercase mb-1">
                      Mobile Number (మొబైల్ సంఖ్య)
                    </label>
                    <input
                      type="tel"
                      required
                      value={authPhone}
                      onChange={(e) => setAuthPhone(e.target.value)}
                      placeholder="e.g. +91 98765 43210"
                      className="w-full p-2.5 text-sm bg-[#FAF7F2] border border-[#E6DFD3] rounded-sm focus:outline-none focus:ring-1 focus:ring-[#9B1C1C] focus:border-[#9B1C1C] placeholder-[#8C939B]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-mono text-[#4B5259] uppercase mb-1">
                    Email Address (ఈమెయిల్ చిరునామా)
                  </label>
                  <input
                    type="email"
                    required
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="e.g. reader@anvaya.com"
                    className="w-full p-2.5 text-sm bg-[#FAF7F2] border border-[#E6DFD3] rounded-sm focus:outline-none focus:ring-1 focus:ring-[#9B1C1C] focus:border-[#9B1C1C] placeholder-[#8C939B]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-mono text-[#4B5259] uppercase mb-1">
                    Password (రహస్య పదం)
                  </label>
                  <input
                    type="password"
                    required
                    value={authPassword}
                    onChange={(e) => setAuthPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full p-2.5 text-sm bg-[#FAF7F2] border border-[#E6DFD3] rounded-sm focus:outline-none focus:ring-1 focus:ring-[#9B1C1C] focus:border-[#9B1C1C] placeholder-[#8C939B]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authLoading}
                  className="w-full bg-[#1F2225] hover:bg-[#9B1C1C] text-white font-mono uppercase tracking-wider py-3 px-4 rounded-sm transition-all duration-200 cursor-pointer text-xs flex items-center justify-center gap-2 disabled:bg-[#8C939B]"
                >
                  {authLoading ? (
                    <RefreshCw className="w-3.5 animate-spin" />
                  ) : (
                    authMode === 'login' ? 'Access Newsroom' : 'Create Profile'
                  )}
                </button>
              </form>

              <div className="mt-6 pt-4 border-t border-[#E6DFD3] text-center text-xs">
                {authMode === 'login' ? (
                  <p className="text-[#4B5259]">
                    New Reader?{' '}
                    <button
                      onClick={() => {
                        setAuthMode('register');
                        setAuthError('');
                      }}
                      className="text-[#9B1C1C] font-semibold hover:underline cursor-pointer"
                    >
                      Create your credentials here
                    </button>
                  </p>
                ) : (
                  <p className="text-[#4B5259]">
                    Already registered?{' '}
                    <button
                      onClick={() => {
                        setAuthMode('login');
                        setAuthError('');
                      }}
                      className="text-[#9B1C1C] font-semibold hover:underline cursor-pointer"
                    >
                      Access your profile here
                    </button>
                  </p>
                )}
              </div>

            </motion.div>

          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
