import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState } from '../../types';
import { generateCalendar } from '../../lib/gemini';
import { Loader2, ArrowRight, Calendar as CalendarIcon, Clock, Type, RefreshCw, CalendarDays } from 'lucide-react';

interface Props {
  state: AppState;
  updateState: (s: Partial<AppState>) => void;
  onNext: () => void;
}

export default function CalendarStep({ state, updateState, onNext }: Props) {
  const [loading, setLoading] = useState(false);

  const fetchCalendar = async () => {
    if (!state.topics || state.topics.length === 0) return;
    setLoading(true);
    try {
      const cal = await generateCalendar(state.topics, state.apiProvider);
      updateState({ calendarPlan: cal });
    } catch (error) {
      console.error(error);
      alert('Failed to generate calendar.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (state.topics.length > 0 && !state.calendarPlan) {
      fetchCalendar();
    }
  }, [state.topics]);

  if (!state.topics || state.topics.length === 0) {
    return (
      <div className="glass-card p-16 rounded-[3rem] text-center flex flex-col items-center justify-center mt-4">
        <div className="w-20 h-20 bg-white/50 border border-white rounded-3xl flex items-center justify-center mb-6 shadow-sm">
           <CalendarDays className="w-10 h-10 text-slate-300" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900 mb-3">暂无可用选题</h3>
        <p className="text-slate-500 text-lg">请先生成一些选题以创建发布排期。</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 glass-card p-8 rounded-[2rem]">
        <div>
          <h3 className="font-extrabold text-2xl text-slate-900">7天智能发布排期</h3>
          <p className="text-slate-500 font-medium mt-2 text-lg">贴合您所在赛道的最佳发布时间建议。</p>
        </div>
        <button
          onClick={fetchCalendar}
          disabled={loading}
          className="shrink-0 text-base bg-white border-2 border-slate-100 hover:border-indigo-200 hover:bg-indigo-50 text-slate-800 px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-colors disabled:opacity-50 shadow-sm"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? '正在排期...' : '重新生成排期'}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {loading && !state.calendarPlan ? (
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
            <p className="text-indigo-700 font-bold text-lg animate-pulse tracking-wide">正在为您规划最佳排期节点...</p>
          </motion.div>
        ) : state.calendarPlan ? (
          <motion.div
             key="calendar"
             initial={{ opacity: 0, y: 30 }}
             animate={{ opacity: 1, y: 0 }}
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 mb-12">
              {state.calendarPlan.map((dayPlan, i) => {
                const isRestDay = dayPlan.topic.toLowerCase().includes('休') || dayPlan.topic.toLowerCase().includes('日常');
                return (
                  <div key={i} className={`p-8 rounded-[2.5rem] border-2 shadow-sm relative pt-16 group transition-all duration-300 hover:-translate-y-2 hover:shadow-xl ${isRestDay ? 'glass-card border-white/50' : 'bg-white/80 backdrop-blur-xl border-white hover:border-indigo-200'}`}>
                    <div className="absolute top-0 left-0 right-0 border-b-2 border-white/50 rounded-t-[2.3rem] px-6 py-4 flex items-center gap-3 bg-white/40 backdrop-blur-md">
                      <CalendarIcon className={`w-5 h-5 ${isRestDay ? 'text-slate-400' : 'text-indigo-500'}`} />
                      <span className={`text-sm font-black uppercase tracking-widest ${isRestDay ? 'text-slate-400' : 'text-indigo-600'}`}>{dayPlan.day}</span>
                    </div>
                    
                    <h4 className={`font-bold text-lg leading-snug mb-6 ${isRestDay ? 'text-slate-500' : 'text-slate-900 group-hover:text-indigo-700 transition-colors'}`}>{dayPlan.topic}</h4>
                    
                    <div className="flex flex-col gap-3">
                      <span className="inline-flex items-center gap-1.5 bg-slate-100/80 px-4 py-2 rounded-xl text-[13px] font-bold tracking-wide text-slate-600 border border-slate-200 shadow-sm">
                         <Type className="w-4 h-4 opacity-70" /> {dayPlan.format}
                      </span>
                      <span className="inline-flex items-center gap-1.5 bg-amber-50 px-4 py-2 rounded-xl text-[13px] font-bold tracking-wide text-amber-700 border border-amber-200 shadow-sm">
                         <Clock className="w-4 h-4 opacity-70" /> {dayPlan.optimalTime}
                      </span>
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="flex justify-center pt-6">
              <button
                 onClick={onNext}
                 className="bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-5 rounded-full font-bold text-lg transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-3 group"
              >
                前往模拟增长复盘 
                <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
