import React, { useEffect } from 'react';
import { motion } from 'motion/react';
import { CheckCircle2, Award, Heart, Sparkles, RefreshCw, Home } from 'lucide-react';
import { playCompletingChime } from '../utils/audio';

interface CongratsViewProps {
  onRestart: () => void;
}

export default function CongratsView({ onRestart }: CongratsViewProps) {
  // Play gorgeous celebrating chime upon load
  useEffect(() => {
    playCompletingChime();
  }, []);

  return (
    <div className="w-full h-full flex flex-col justify-between bg-white text-neutral-900 p-6 md:p-8 select-none">
      <div className="flex-1 flex flex-col items-center justify-center text-center space-y-8 my-auto">
        {/* Large celebrating crown */}
        <div className="relative">
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", stiffness: 100, delay: 0.1 }}
            className="w-24 h-24 bg-emerald-550 bg-emerald-50 rounded-full flex items-center justify-center text-emerald-600 border border-emerald-100 shadow-sm"
          >
            <Award className="w-12 h-12" />
          </motion.div>
          
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
            className="absolute -top-1.5 -left-1.5 -right-1.5 -bottom-1.5 border border-dashed border-emerald-300 rounded-full opacity-40"
          />

          <div className="absolute -top-1 -right-1 text-amber-500 animate-bounce">
            <Sparkles className="w-6 h-6 fill-current" />
          </div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="space-y-4"
        >
          <h1 id="congrats-title" className="text-3xl font-extrabold tracking-tight text-neutral-900 leading-snug">
            আজকের সেশন সম্পন্ন হয়েছে!<br />
            <span className="text-emerald-600 font-black">গ্রেট জব! 🌟</span>
          </h1>
          
          <p id="congrats-subtitle" className="text-sm text-neutral-500 max-w-sm mx-auto leading-relaxed">
            দারুণ ধারাবাহিকতা! প্রতিদিন এই ১১টি ব্যায়াম সঠিকভাবে সম্পন্ন করলে স্থায়ী পেশী নিয়ন্ত্রণ এবং রক্ত সঞ্চালন ক্ষমতা বৃদ্ধি পাবে।
          </p>
        </motion.div>

        {/* Science Metrics Recap Board */}
        <motion.div
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="w-full max-w-sm bg-neutral-50/50 border border-neutral-100 rounded-2xl p-5 space-y-4"
        >
          <h3 className="text-xs font-bold text-neutral-400 tracking-widest uppercase text-left border-b border-neutral-100/80 pb-2">
            স্বাস্থ্য ও কর্মক্ষমতা সারসংক্ষেপ
          </h3>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="text-left bg-white p-3 rounded-xl border border-neutral-100">
              <span className="text-xs text-neutral-400 block mb-1">মোট সেশন ব্যায়াম</span>
              <span className="text-lg font-bold text-neutral-800 flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                ১১ / ১১টি
              </span>
            </div>
            
            <div className="text-left bg-white p-3 rounded-xl border border-neutral-100">
              <span className="text-xs text-neutral-400 block mb-1">মোট ব্যায়াম সময়</span>
              <span className="text-base font-bold text-neutral-800">
                ৭ মিনিট ১০ সেকেন্ড
              </span>
            </div>

            <div className="text-left bg-white p-3 rounded-xl border border-neutral-100">
              <span className="text-xs text-neutral-400 block mb-1">রক্তপ্রবাহ স্থিতি</span>
              <span className="text-sm font-bold text-emerald-600 flex items-center gap-1">
                <Heart className="w-3.5 h-3.5 text-rose-500 animate-pulse fill-rose-500" />
                অত্যন্ত উন্নত
              </span>
            </div>

            <div className="text-left bg-white p-3 rounded-xl border border-neutral-100">
              <span className="text-xs text-neutral-400 block mb-1">পেশী শক্তি বৃদ্ধির হার</span>
              <span className="text-sm font-bold text-neutral-800">
                +১২% (সেশন প্রতি)
              </span>
            </div>
          </div>

          <div className="bg-emerald-50/40 p-3.5 rounded-xl border border-emerald-100/60 text-left">
            <p className="text-xs font-bold text-emerald-800 mb-1">💡 থেরাপিস্ট পরামর্শ:</p>
            <p className="text-[11.5px] text-emerald-700 leading-relaxed">
              দৃঢ় এবং দীর্ঘস্থায়ী পেশী গঠনের জন্য প্রতিদিন অন্তত ১ বার (বিশেষ করে সকালে অথবা ঘুমানোর আগে) এই কেগেল রুটিনটি পুনরাবৃত্তি করুন।
            </p>
          </div>
        </motion.div>
      </div>

      <div className="mt-8 w-full max-w-sm mx-auto">
        <motion.button
          whileTap={{ scale: 0.97 }}
          onClick={onRestart}
          className="w-full bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-4 px-6 rounded-2xl shadow-sm transition-all flex items-center justify-center gap-2 text-base cursor-pointer"
          id="finish-home-button"
        >
          <Home className="w-5 h-5" />
          মেনু স্ক্রিনে ফিরে যান
        </motion.button>
      </div>
    </div>
  );
}
