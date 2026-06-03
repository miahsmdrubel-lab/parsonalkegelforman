import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Play, Pause, RotateCcw, Volume2, VolumeX, SkipForward, ChevronLeft, 
  ChevronRight, Award, Flame, Heart, AlertCircle, Info, X, Check, BookOpen,
  ArrowRight, Activity, ShieldAlert, Sparkles, Plus, CheckCircle
} from 'lucide-react';

import { EXERCISES, Exercise } from './types';
import AnatomyViewer from './components/AnatomyViewer';
import SplashView from './components/SplashView';
import CongratsView from './components/CongratsView';
import { playTick, playBell, playCompletingChime, setMuteState, resumeCtx } from './utils/audio';

export default function App() {
  // Screen routing states
  const [activeScreen, setActiveScreen] = useState<'splash' | 'home' | 'workout' | 'congrats'>('splash');
  
  // Workout execution states
  const [currentExerciseIndex, setCurrentExerciseIndex] = useState<number>(0);
  const [isResting, setIsResting] = useState<boolean>(false);
  const [timeLeft, setTimeLeft] = useState<number>(30); // 30s for work, 10s for rest
  const [isPlaying, setIsPlaying] = useState<boolean>(true);
  
  // Settings & Guides states
  const [soundOn, setSoundOn] = useState<boolean>(true);
  const [selectedPreviewExercise, setSelectedPreviewExercise] = useState<Exercise | null>(null);
  const [showTutorialModal, setShowTutorialModal] = useState<boolean>(false);
  const [showExitConfirm, setShowExitConfirm] = useState<boolean>(false);
  
  // Gamified local persistent states
  const [streak, setStreak] = useState<number>(0);
  const [lastCompletedDate, setLastCompletedDate] = useState<string>('');

  // Refs for tracking timer interval
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Load streak from local storage
  useEffect(() => {
    try {
      const savedStreak = localStorage.getItem('kegel_streak_count');
      const savedDate = localStorage.getItem('kegel_last_date');
      if (savedStreak) setStreak(parseInt(savedStreak));
      if (savedDate) setLastCompletedDate(savedDate);
    } catch (e) {
      console.warn("Storage access failed: ", e);
    }
  }, []);

  // Sync mute state with audio utils
  useEffect(() => {
    setMuteState(!soundOn);
  }, [soundOn]);

  // Master timer countdown effect
  useEffect(() => {
    if (activeScreen !== 'workout' || !isPlaying) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      setTimeLeft((prev) => {
        // Tick audio synthesis
        if (soundOn) {
          if (prev <= 4 && prev > 1) {
            // High pitch warnings for absolute final seconds
            playTick();
          } else if (prev > 1) {
            // Standard ticks
            playTick();
          }
        }

        if (prev <= 1) {
          // Timer Hit Zero! Move state
          if (isResting) {
            // Rest ended: Start next working exercise
            setIsResting(false);
            playBell();
            return 30; // 30s workout timing
          } else {
            // Workout ended: Check if final exercise
            if (currentExerciseIndex >= EXERCISES.length - 1) {
              // Workout Complete!
              handleSessionCompletion();
              return 0;
            } else {
              // Start rest interval
              setIsResting(true);
              playBell();
              return 10; // 10s rest period
            }
          }
        }
        return prev - 1;
      });
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [activeScreen, isPlaying, isResting, currentExerciseIndex, soundOn]);

  // Handle local state increments on completion
  const handleSessionCompletion = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    
    // Update streak logic
    const today = new Date().toDateString();
    let updatedStreak = streak;
    if (lastCompletedDate !== today) {
      if (lastCompletedDate === new Date(Date.now() - 86400000).toDateString()) {
        updatedStreak += 1;
      } else if (lastCompletedDate !== today) {
        updatedStreak = 1;
      }
      setStreak(updatedStreak);
      setLastCompletedDate(today);
      try {
        localStorage.setItem('kegel_streak_count', updatedStreak.toString());
        localStorage.setItem('kegel_last_date', today);
      } catch (e) {}
    }

    setActiveScreen('congrats');
  };

  // Launch the main workout sequence from start or targeted item
  const startWorkout = (startIndex: number = 0) => {
    resumeCtx();
    setCurrentExerciseIndex(startIndex);
    setIsResting(false);
    setTimeLeft(30);
    setIsPlaying(true);
    setActiveScreen('workout');
    playBell();
  };

  // Skip working time or rest period immediately
  const skipTime = () => {
    resumeCtx();
    if (isResting) {
      // Skip rest -> launch next exercise
      setIsResting(false);
      setTimeLeft(30);
      playBell();
    } else {
      // Skip exercise -> open rest or congratulations
      if (currentExerciseIndex >= EXERCISES.length - 1) {
        handleSessionCompletion();
      } else {
        setIsResting(true);
        setTimeLeft(10);
        playBell();
      }
    }
  };

  // Navigate back to previous exercise manually
  const previousExercise = () => {
    resumeCtx();
    if (currentExerciseIndex > 0) {
      setCurrentExerciseIndex(prev => prev - 1);
      setIsResting(false);
      setTimeLeft(30);
      playBell();
    }
  };

  // Navigate forward manually to next exercise
  const nextExercise = () => {
    resumeCtx();
    if (currentExerciseIndex < EXERCISES.length - 1) {
      setCurrentExerciseIndex(prev => prev + 1);
      setIsResting(false);
      setTimeLeft(30);
      playBell();
    }
  };

  // Safely stop session and return back
  const exitWorkoutConfirmed = () => {
    setShowExitConfirm(false);
    setActiveScreen('home');
  };

  const getDynamicCategoryTag = (pose: string) => {
    if (['quick_flicks', 'deep_hold', 'elevator'].includes(pose)) {
      return { tag: "PE নিয়ন্ত্রণ (BC/PC)", color: "text-rose-600 bg-rose-50 border-rose-100" };
    }
    if (['glute_bridge', 'clamshell'].includes(pose)) {
      return { tag: "ED নিরাময় (রক্ত সঞ্চালন)", color: "text-amber-600 bg-amber-50 border-amber-100" };
    }
    if (['bird_dog', 'dead_bug', 'cat_cow'].includes(pose)) {
      return { tag: "কোর ও পেলভিক ব্যালান্স", color: "text-teal-600 bg-teal-50 border-teal-100" };
    }
    return { tag: "শিথিলকরণ ও স্থায়িত্ব", color: "text-blue-600 bg-blue-50 border-blue-100" };
  };

  return (
    <div className="w-full min-h-screen bg-slate-50 text-neutral-900 font-sans flex items-center justify-center p-0 sm:p-4">
      {/* Container simulating high-end mobile dimensions */}
      <div className="w-full max-w-md min-h-screen sm:min-h-[850px] sm:max-h-[900px] bg-white sm:rounded-3xl border border-neutral-100 shadow-2xl relative overflow-hidden flex flex-col justify-between">
        
        {/* Render Splash Screen */}
        {activeScreen === 'splash' && (
          <SplashView onComplete={() => setActiveScreen('home')} />
        )}

        {/* Render Home Screen */}
        {activeScreen === 'home' && (
          <div className="w-full h-full flex flex-col justify-between bg-white flex-1 animate-fade-in overflow-y-auto">
            
            {/* Minimalist Phone Header */}
            <div className="px-6 pt-6 pb-2 flex justify-between items-center bg-white border-b border-neutral-50 sticky top-0 z-10 backdrop-blur-md bg-white/95">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-ping" />
                <span className="text-xs font-bold text-neutral-400 tracking-widest uppercase">পেলভিক ফিটনেস ট্রেইনার</span>
              </div>
              
              {/* Daily progress indicators */}
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-1 bg-amber-50 border border-amber-100 text-amber-700 font-bold text-xs px-2.5 py-1 rounded-full">
                  <Flame className="w-4 h-4 fill-amber-500 text-amber-500" />
                  <span>{streak} দিন</span>
                </div>
                
                <button
                  onClick={() => setSoundOn(!soundOn)}
                  className="p-2 rounded-full hover:bg-neutral-50 text-neutral-600 transition"
                  title={soundOn ? "মিউট করুন" : "সাউন্ড অন করুন"}
                >
                  {soundOn ? <Volume2 className="w-4.5 h-4.5" /> : <VolumeX className="w-4.5 h-4.5 text-neutral-400" />}
                </button>
              </div>
            </div>

            {/* Scrollable list content */}
            <div className="px-6 py-4 space-y-6 flex-1">
              
              <div className="space-y-2 text-left">
                <h2 id="home-title" className="text-2xl font-black tracking-tight text-neutral-900">
                  আমার ডেইলি কেগেল সেশন
                </h2>
                <p id="home-subtitle" className="text-sm text-neutral-500">
                  রক্তপ্রবাহ মসৃণ করতে এবং বীর্য স্খলন নিয়ন্ত্রণকারী BC ও PC পেশী সবল করার বৈজ্ঞানিক থেরাপি রুটিন।
                </p>
              </div>

              {/* Master Circular Start Session button block */}
              <div className="py-2.5 flex flex-col items-center justify-center relative">
                <motion.div
                  animate={{ scale: [1, 1.05, 1] }}
                  transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
                  className="absolute w-44 h-44 rounded-full border border-dashed border-emerald-300 opacity-40 z-0"
                />
                
                <motion.button
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.96 }}
                  onClick={() => startWorkout(0)}
                  className="w-36 h-36 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-extrabold text-lg flex flex-col items-center justify-center gap-1.5 shadow-xl shadow-emerald-500/10 cursor-pointer border-4 border-emerald-50 relative z-10"
                  id="start-workout-button"
                >
                  <Play className="w-8 h-8 fill-current text-white translate-x-0.5" />
                  <span>শুরু করুন</span>
                  <span className="text-[10px] text-emerald-100 font-mono font-medium tracking-widest uppercase">৭:১০ মিনিট</span>
                </motion.button>
              </div>

              {/* Quick Science Guide card */}
              <div className="bg-neutral-50 border border-neutral-100 rounded-2xl p-4 text-left flex gap-3.5 items-start">
                <div className="p-2 bg-emerald-150 bg-emerald-50 rounded-xl text-emerald-600 shrink-0">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <h4 className="text-sm font-bold text-neutral-800">কিভাবে সঠিক পেশী সনাক্ত করবেন?</h4>
                  <p className="text-xs text-neutral-500 leading-relaxed">
                    প্রস্রাব আটকানোর সময় তলপেটের গভীরে যে পেশীটি সংকুচিত করতে হয়, সেটিই পেলভিক ফ্লোর (BC/PC) পেশী। ব্যায়ামের সময় সাধারণ শ্বাস-প্রশ্বাস বজায় রাখুন, কখনই দম আটকে রাখবেন না।
                  </p>
                  <button 
                    onClick={() => setShowTutorialModal(true)}
                    className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 flex items-center gap-0.5 mt-2.5 cursor-pointer pb-0.5 border-b border-emerald-600/20"
                  >
                    ডিটেইল ডক্টর গাইড পড়ুন <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>

              {/* List of 11 sequential routine */}
              <div className="space-y-3.5 text-left">
                <h3 className="text-xs font-bold text-neutral-450 tracking-widest text-neutral-400 uppercase">
                  ১১টি ব্যায়ামের বৈজ্ঞানিক রুটিন ক্রম
                </h3>

                <div className="space-y-2.5">
                  {EXERCISES.map((ex, index) => {
                    const tagInfo = getDynamicCategoryTag(ex.poseName);
                    return (
                      <div
                        key={ex.id}
                        onClick={() => setSelectedPreviewExercise(ex)}
                        className="p-3.5 bg-white border border-neutral-100 hover:border-neutral-200 rounded-xl flex items-center justify-between gap-4 transition-all cursor-pointer group hover:bg-neutral-50/40"
                      >
                        <div className="flex items-center gap-3.5 flex-1 min-w-0">
                          <span className="w-7 h-7 rounded-lg bg-neutral-50 border border-neutral-100 text-neutral-500 text-xs font-mono font-bold flex items-center justify-center shrink-0 group-hover:bg-emerald-50 group-hover:text-emerald-600 group-hover:border-emerald-100">
                            {String(index + 1).padStart(2, '0')}
                          </span>
                          
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <h4 className="text-[14.5px] font-bold text-neutral-800 tracking-tight leading-tight truncate">
                                {ex.name}
                              </h4>
                              <span className="text-xs text-neutral-400 font-mono tracking-tight leading-tight hidden xs:inline">
                                ({ex.enName})
                              </span>
                            </div>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border tracking-wide shrink-0 ${tagInfo.color}`}>
                                {tagInfo.tag}
                              </span>
                              <span className="text-[10px] text-neutral-500 font-medium whitespace-nowrap">
                                ⏱️ ৩০ সে. + ১০ সে. বিশ্রাম
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="w-7 h-7 rounded-full bg-neutral-50 flex items-center justify-center text-neutral-400 group-hover:bg-emerald-500 group-hover:text-white transition shrink-0">
                          <ChevronRight className="w-4 h-4" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>

            {/* Footer declaration */}
            <div className="p-4 bg-white border-t border-neutral-50 text-center">
              <span className="text-[10px] text-neutral-400 font-mono tracking-wider">
                PERSONAL USAGE ONLY • 100% SECURE & OFFLINE
              </span>
            </div>
          </div>
        )}
        {activeScreen === 'workout' && (
          <div className="w-full h-full min-h-screen sm:min-h-[850px] flex flex-col bg-white flex-1 animate-fade-in relative z-10 overflow-hidden">
            
            {/* TOP 50% - Animation Only */}
            <div className="h-[50%] w-full relative bg-[#f8fafc] border-b border-neutral-100 overflow-hidden shrink-0">
              <AnatomyViewer
                poseName={EXERCISES[currentExerciseIndex].poseName}
                isResting={isResting}
                timeLeft={timeLeft}
              />
            </div>

            {/* MIDDLE 20% - Timer Only */}
            <div className="h-[20%] w-full flex flex-col justify-center items-center bg-white border-b border-slate-50 shrink-0 select-none relative">
              <div className="relative w-24 h-24 flex items-center justify-center">
                <svg className="w-24 h-24 transform -rotate-90">
                  <circle
                    cx="48"
                    cy="48"
                    r="40"
                    className="stroke-neutral-100 fill-none"
                    strokeWidth="5"
                  />
                  <motion.circle
                    cx="48"
                    cy="48"
                    r="40"
                    className={isResting ? "stroke-blue-500 fill-none" : "stroke-emerald-500 fill-none"}
                    strokeWidth="5"
                    strokeDasharray="251.3"
                    strokeDashoffset={251.3 - (251.3 * (timeLeft / (isResting ? 10 : 30)))}
                    transition={{ ease: "linear" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-sans font-black tracking-tight text-neutral-800 leading-none">
                    {timeLeft}
                  </span>
                  <span className="text-[9.5px] text-neutral-400 font-extrabold uppercase tracking-wider mt-0.5">
                    {isResting ? 'বিশ্রাম সে.' : 'সেকেন্ড'}
                  </span>
                </div>
              </div>
            </div>

            {/* BOTTOM 30% - Instruction Text & Progress Indicator */}
            <div className="h-[30%] w-full flex flex-col justify-between bg-neutral-50/40 p-5 shrink-0 relative">
              
              {/* Target & Dynamic Bengali Instruction */}
              <div className="text-center space-y-2.5">
                <div className="flex flex-col items-center gap-1">
                  <span className="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-100/50">
                    {isResting ? "বিশ্রাম ও শিথিলকরণ" : `টার্গেট: ${EXERCISES[currentExerciseIndex].targetMuscle}`}
                  </span>
                  <h3 className="text-[15.5px] font-bold text-neutral-800 leading-tight">
                    {isResting ? "পেশী শিথিল করে নিশ্বাস নিন" : `${EXERCISES[currentExerciseIndex].name} (${EXERCISES[currentExerciseIndex].enName})`}
                  </h3>
                </div>

                {/* Unique dynamic bengal instruction */}
                <div className="flex justify-center">
                  <div className="bg-white border border-neutral-100/80 shadow-xs px-3.5 py-2.5 rounded-xl max-w-xs">
                    <p id="workout-instruction" className="text-xs font-bold text-neutral-700 leading-normal">
                      {isResting 
                        ? `নিশ্বাস ছেড়ে পেশী সম্পূর্ণ আলগা দিন। পরবর্তী: ${EXERCISES[currentExerciseIndex + 1]?.name || 'সমাপ্তি'}` 
                        : EXERCISES[currentExerciseIndex].actionInstructions}
                    </p>
                  </div>
                </div>
              </div>

              {/* Workout controls, skip, and feedback */}
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2.5">
                  
                  {/* Exit Workout Trigger */}
                  <button
                    onClick={() => setShowExitConfirm(true)}
                    className="flex items-center gap-0.5 text-xs font-bold text-rose-500 hover:text-rose-600 hover:bg-rose-55 hover:bg-rose-50 p-1.5 rounded-lg transition shrink-0 cursor-pointer"
                    id="exit-workout-button"
                  >
                    <X className="w-3.5 h-3.5" />
                    <span>বন্ধ করুন</span>
                  </button>

                  {/* Play/Pause Control Buttons */}
                  <div className="flex items-center gap-3">
                    <button
                      onClick={previousExercise}
                      disabled={currentExerciseIndex === 0}
                      className="p-2 rounded-full border border-neutral-200 text-neutral-400 hover:text-neutral-700 disabled:opacity-30 disabled:pointer-events-none hover:bg-white transition cursor-pointer"
                      title="পূর্ববর্তী"
                    >
                      <ChevronLeft className="w-4.5 h-4.5" />
                    </button>

                    <button
                      onClick={() => setIsPlaying(!isPlaying)}
                      className="px-4 py-2 rounded-full bg-emerald-500 hover:bg-emerald-600 text-white font-black text-xs flex items-center gap-1 shadow-md shadow-emerald-500/10 cursor-pointer transition-all uppercase tracking-wide"
                    >
                      {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current" />}
                      <span>{isPlaying ? 'পজ' : 'প্লে'}</span>
                    </button>

                    <button
                      onClick={nextExercise}
                      disabled={currentExerciseIndex === EXERCISES.length - 1}
                      className="p-2 rounded-full border border-neutral-200 text-neutral-400 hover:text-neutral-700 disabled:opacity-30 disabled:pointer-events-none hover:bg-white transition cursor-pointer"
                      title="পরবর্তী"
                    >
                      <ChevronRight className="w-4.5 h-4.5" />
                    </button>
                  </div>

                  {/* Skip control */}
                  <button
                    onClick={skipTime}
                    className="flex items-center gap-0.5 text-xs font-bold text-neutral-500 hover:text-neutral-700 hover:bg-neutral-100 p-1.5 rounded-lg transition shrink-0 cursor-pointer"
                  >
                    <span>স্কিপ</span>
                    <SkipForward className="w-3.5 h-3.5" />
                  </button>

                </div>

                {/* Progress Indicators and progress bar */}
                <div className="space-y-1">
                  <div className="flex justify-between items-center text-[9.5px] text-neutral-400 font-mono">
                    <span>ব্যায়াম {currentExerciseIndex + 1} / {EXERCISES.length}</span>
                    <span className="font-bold text-emerald-600">অগ্রগতি: {Math.round(((currentExerciseIndex + 1) / EXERCISES.length) * 100)}%</span>
                  </div>
                  
                  <div className="w-full bg-neutral-200 h-1.5 rounded-full overflow-hidden">
                    <div
                      style={{ width: `${((currentExerciseIndex + 1) / EXERCISES.length) * 100}%` }}
                      className="bg-emerald-500 h-full transition-all duration-300"
                    />
                  </div>
                </div>
              </div>

            </div>

          </div>
        )}

        {/* Render Congrats view screen */}
        {activeScreen === 'congrats' && (
          <CongratsView onRestart={() => setActiveScreen('home')} />
        )}

      </div>

      {/* RENDER MODAL: EXERCISE INFO MODALS */}
      <AnimatePresence>
        {selectedPreviewExercise && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-neutral-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl relative border border-neutral-100"
            >
              <div className="absolute top-4 right-4 z-10">
                <button
                  onClick={() => setSelectedPreviewExercise(null)}
                  className="p-1.5 rounded-full bg-neutral-100 text-neutral-500 hover:text-neutral-800 hover:bg-neutral-200 transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Micro visual indicator inside preview */}
              <div className="h-44 bg-neutral-50/50 border-b border-neutral-50 relative flex items-center justify-center">
                <AnatomyViewer
                  poseName={selectedPreviewExercise.poseName}
                  isResting={false}
                  timeLeft={30}
                />
              </div>

              <div className="p-6 text-left space-y-4">
                <div className="space-y-1">
                  <span className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${getDynamicCategoryTag(selectedPreviewExercise.poseName).color}`}>
                    {getDynamicCategoryTag(selectedPreviewExercise.poseName).tag}
                  </span>
                  <div className="flex items-center gap-2 mt-1.5">
                    <h3 className="text-xl font-bold text-neutral-800">
                      {selectedPreviewExercise.name}
                    </h3>
                    <span className="text-xs text-neutral-400 font-mono tracking-wider font-semibold">
                      ({selectedPreviewExercise.enName})
                    </span>
                  </div>
                </div>

                <div className="space-y-3 pt-1">
                  <div className="bg-neutral-50 p-3 rounded-xl border border-neutral-100 text-xs text-neutral-600 leading-relaxed space-y-1.5">
                    <span className="font-bold text-neutral-700 block">🔬 বৈজ্ঞানিক ও চিকিৎসাগত উপকারিতা:</span>
                    <p>{selectedPreviewExercise.medicalValue}</p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs">
                    <div className="bg-neutral-50/60 p-2.5 rounded-xl border border-neutral-100 text-left">
                      <span className="text-neutral-400 block mb-0.5">টার্গেট পেশী:</span>
                      <span className="font-bold text-neutral-800">{selectedPreviewExercise.targetMuscle}</span>
                    </div>
                    <div className="bg-neutral-50/60 p-2.5 rounded-xl border border-neutral-100 text-left">
                      <span className="text-neutral-400 block mb-0.5">ব্যায়াম সময়কাল:</span>
                      <span className="font-bold text-neutral-800">৩০ সে. + ১০ সে. বিশ্রাম</span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => {
                    const idx = EXERCISES.findIndex(e => e.id === selectedPreviewExercise.id);
                    setSelectedPreviewExercise(null);
                    startWorkout(idx === -1 ? 0 : idx);
                  }}
                  className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl text-sm transition flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Play className="w-4.5 h-4.5 fill-current" />
                  এই ব্যায়ামটি শুরু করুন
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RENDER MODAL: DOCTOR CLINICAL TUTORIAL */}
      <AnimatePresence>
        {showTutorialModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-neutral-900/60 flex items-center justify-center p-4 z-50 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-3xl w-full max-w-md max-h-[85vh] overflow-y-auto shadow-2xl relative border border-neutral-100 p-6 space-y-6 text-left"
            >
              <div className="flex justify-between items-center pb-3 border-b border-neutral-100">
                <div className="flex items-center gap-2 text-emerald-600">
                  <BookOpen className="w-5 h-5 animate-pulse" />
                  <h3 className="text-lg font-black text-neutral-800">কেগেল মেডিকেল গাইডলাইন</h3>
                </div>
                <button
                  onClick={() => setShowTutorialModal(false)}
                  className="p-1.5 rounded-full bg-neutral-100 text-neutral-500 hover:text-neutral-800 transition cursor-pointer"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              <div className="space-y-4 text-xs text-neutral-600 leading-relaxed">
                
                <section className="space-y-1.5">
                  <h4 className="font-bold text-neutral-850 text-sm text-neutral-800 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-md bg-emerald-50 text-emerald-600 text-xs font-bold flex items-center justify-center shrink-0">১</span>
                    পেলভিক ফ্লোর (BC ও PC) পেশী কি?
                  </h4>
                  <p className="pl-6.5 text-[11.5px]">
                    পিসিমাসল (Pubococcygeus) এবং বিসিমাসল (Bulbocavernosus) শ্রোণীচক্রের তলদেশে অবস্থিত। পুরুষদের যৌন স্বাস্থ্যের জন্য এটি গুরুত্বপূর্ণ, কারণ এটি রক্ত সঞ্চালন নিয়ন্ত্রণ করে দৃঢ়তা বজায় রাখে এবং সংকুচিত হয়ে বীর্য স্খলন বিলম্বিত করে।
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h4 className="font-bold text-neutral-850 text-sm text-neutral-800 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-md bg-emerald-50 text-emerald-600 text-xs font-bold flex items-center justify-center shrink-0">২</span>
                    কিভাবে প্রথম পেশীটি খুঁজে পাবেন?
                  </h4>
                  <p className="pl-6.5 text-[11.5px]">
                    প্রস্রাব করার সময় হঠাৎ প্রবাহটি বন্ধ করতে যে পেশী ব্যবহার করেন, সেটাই পেলভিক পেশী। এছাড়া মলদ্বার পিছনের পেশী সংকুচিত করার মতো অনুভূতিও পেলভিক ফ্লোরকে সক্রিয় করে।
                  </p>
                </section>

                <section className="space-y-1.5">
                  <h4 className="font-bold text-neutral-850 text-sm text-neutral-800 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-md bg-emerald-50 text-emerald-600 text-xs font-bold flex items-center justify-center shrink-0">৩</span>
                    ব্যায়ামের সময় ২টি সোনালী নিয়ম
                  </h4>
                  <ul className="pl-6.5 list-disc space-y-1 text-[11.5px]">
                    <li>ব্যায়ামের সময় দম ধরে রাখবেন না। শান্তভাবে নাকে শ্বাস নিন ও মুখ দিয়ে ছাড়ুন।</li>
                    <li>তলপেট, উরু এবং পাছার পেশী রিলাক্স রাখুন। কেবল পেলভিক অঞ্চলের পেশী ওপরের দিকে টেনে শক্ত করুন।</li>
                  </ul>
                </section>

                <section className="space-y-1.5">
                  <h4 className="font-bold text-neutral-850 text-sm text-neutral-800 flex items-center gap-1.5">
                    <span className="w-5 h-5 rounded-md bg-emerald-50 text-emerald-600 text-xs font-bold flex items-center justify-center shrink-0">৪</span>
                    কতদিন অনুশীলনে উপকার মিলবে?
                  </h4>
                  <p className="pl-6.5 text-[11.5px]">
                    বৈজ্ঞানিক পরীক্ষা অনুযায়ী, প্রতিদিন ১ বার করে টানা ৩ থেকে ৪ সপ্তাহ এই কোর্সটি সম্পন্ন করলে ৯০% পুরুষ বীর্য স্খলনের ও রক্ত সঞ্চালনের স্থায়িত্বের ও কঠোরতার স্পষ্ট উন্নতি লক্ষ্য করেছেন।
                  </p>
                </section>

                <div className="bg-amber-50 text-amber-800 p-3 rounded-2xl border border-amber-100 flex gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 text-amber-600 mt-0.5" />
                  <p className="text-[10.5px] leading-relaxed font-medium">
                    সতর্কতা: তীব্র শ্রোণী ব্যথার সময় অনুশীলন করবেন না। যেকোনো গুরুতর মেডিকেল সমস্যায় চিকিৎসকের পরামর্শ নিন।
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowTutorialModal(false)}
                className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 rounded-xl text-sm transition cursor-pointer text-center block"
              >
                পড়া সম্পন্ন হয়েছে
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* RENDER MODAL: EXIT WORKOUT CONFIRMATION */}
      <AnimatePresence>
        {showExitConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-neutral-900/60 flex items-center justify-center p-4 z-55 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white rounded-3xl w-full max-w-sm p-6 text-center space-y-5 shadow-2xl relative border border-neutral-100"
            >
              <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mx-auto border border-rose-100">
                <ShieldAlert className="w-6 h-6" />
              </div>

              <div className="space-y-1.5">
                <h3 className="text-lg font-black text-neutral-800">অনুশীলন বন্ধ করবেন?</h3>
                <p className="text-xs text-neutral-500 max-w-xs mx-auto leading-relaxed">
                  মাঝপথে সেশন বন্ধ করলে আপনার আজকের রেকর্ডটি এবং ধারাবাহিক গতিটি হারিয়ে যাবে। আপনি কি নিশ্চিত?
                </p>
              </div>

              <div className="flex gap-3">
                <button
                  onClick={() => setShowExitConfirm(false)}
                  className="flex-1 bg-neutral-100 hover:bg-neutral-200 text-neutral-700 py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer"
                >
                  না, ব্যায়াম চালুন
                </button>
                <button
                  onClick={exitWorkoutConfirmed}
                  className="flex-1 bg-rose-500 hover:bg-rose-600 text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wider transition cursor-pointer shadow-sm"
                  id="confirm-exit-button"
                >
                  হ্যাঁ, বন্ধ করুন
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
