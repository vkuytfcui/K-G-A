import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState } from '../../types';
import { generateReview } from '../../lib/gemini';
import { Loader2, TrendingUp, BarChart3, ChevronRight, RefreshCw, CalendarDays } from 'lucide-react';

interface Props {
  state: AppState;
  updateState: (s: Partial<AppState>) => void;
  onNext: () => void;
}

export default function ReviewStep({ state, updateState }: Props) {
  const [loading, setLoading] = useState(false);

  const fetchReview = async () => {
    if (!state.calendarPlan) return;
    setLoading(true);
    try {
      const review = await generateReview(state.calendarPlan, state.apiProvider);
      updateState({ reviewResult: review });
    } catch (error) {
      console.error(error);
      alert('Failed to generate review.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (state.calendarPlan && !state.reviewResult) {
      fetchReview();
    }
  }, [state.calendarPlan]);

  if (!state.calendarPlan) {
    return (
      <div className="glass-card p-16 rounded-[3rem] text-center flex flex-col items-center justify-center mt-4">
        <div className="w-20 h-20 bg-white/50 border border-white rounded-3xl flex items-center justify-center mb-6 shadow-sm">
           <CalendarDays className="w-10 h-10 text-slate-300" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900 mb-3">未找到排期数据</h3>
        <p className="text-slate-500 text-lg">请先生成排期表以进行复盘推演。</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 glass-card p-8 rounded-[2rem]">
        <div>
          <h3 className="font-extrabold text-2xl text-slate-900">本周模拟复盘</h3>
          <p className="text-slate-500 font-medium mt-2 text-lg">基于您的发帖排期模拟推演可能的数据表现。</p>
        </div>
        <button
          onClick={fetchReview}
          disabled={loading}
          className="shrink-0 text-base bg-white border-2 border-slate-100 hover:border-indigo-200 hover:bg-indigo-50 text-slate-800 px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-colors disabled:opacity-50 shadow-sm"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? '推演中...' : '重新运行模拟'}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {loading && !state.reviewResult ? (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="py-32 flex flex-col items-center justify-center space-y-6"
          >
            <div className="relative">
              <div className="absolute inset-0 border-4 border-indigo-200 rounded-full animate-ping opacity-50"></div>
              <div className="w-24 h-24 glass flex items-center justify-center rounded-full shadow-xl">
                 <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
              </div>
            </div>
            <p className="text-indigo-700 font-bold text-lg animate-pulse tracking-wide">正在运行高级数据驱动推演...</p>
          </motion.div>
        ) : state.reviewResult ? (
          <motion.div
             key="review"
             initial={{ opacity: 0, y: 30 }}
             animate={{ opacity: 1, y: 0 }}
             className="space-y-8"
          >
            <div className="bg-slate-900 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-800 to-slate-950 text-white p-8 sm:p-12 rounded-[2.5rem] shadow-2xl shadow-indigo-900/20 border-2 border-slate-700/50 relative overflow-hidden">
              <div className="absolute -right-10 -bottom-10 text-indigo-500/20 mix-blend-overlay">
                <BarChart3 className="w-64 h-64" />
              </div>
              <div className="relative z-10">
                <h3 className="text-xs font-black text-indigo-300 uppercase tracking-[0.2em] mb-6 flex items-center gap-3">
                  <BarChart3 className="w-5 h-5" /> 数据与状态概览
                </h3>
                <p className="text-2xl sm:text-3xl leading-relaxed text-slate-100 font-medium tracking-tight">
                  {state.reviewResult.performance}
                </p>
              </div>
            </div>

            <div className="glass-card p-8 sm:p-12 rounded-[2.5rem]">
              <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3 mb-8">
                <TrendingUp className="w-5 h-5 text-indigo-500" /> 下一步行动建议
              </h3>
              
              <div className="space-y-5">
                {state.reviewResult.nextSteps.map((step, i) => (
                  <div key={i} className="flex items-center gap-6 p-6 rounded-[2rem] bg-white/60 border-2 border-white hover:border-indigo-200 hover:bg-white transition-all shadow-sm group">
                    <div className="bg-indigo-50 text-indigo-600 border border-indigo-100 rounded-2xl w-12 h-12 flex items-center justify-center font-black text-lg shrink-0 shadow-sm">
                      {i+1}
                    </div>
                    <div className="flex-1">
                      <p className="text-slate-800 text-lg leading-relaxed font-bold">{step}</p>
                    </div>
                    <ChevronRight className="w-6 h-6 text-slate-300 group-hover:text-indigo-400 shrink-0 transition-transform group-hover:translate-x-1" />
                  </div>
                ))}
              </div>
            </div>
            
            <div className="flex justify-center pt-8 pb-12">
              <div className="inline-flex items-center gap-2 bg-indigo-50 px-6 py-3 rounded-full border border-indigo-100 text-indigo-600/80 font-bold text-sm">
                本次增长周期沙盘推演结束 🎉
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
