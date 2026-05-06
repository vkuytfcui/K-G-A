import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState, Topic } from '../../types';
import { generateTopics } from '../../lib/gemini';
import { Loader2, ArrowRight, Flame, Layout, RefreshCw, CheckCircle2 } from 'lucide-react';

interface Props {
  state: AppState;
  updateState: (s: Partial<AppState>) => void;
  onNext: () => void;
}

export default function TopicRadarStep({ state, updateState, onNext }: Props) {
  const [loading, setLoading] = useState(false);

  const fetchTopics = async () => {
    if (!state.profileResult) return;
    setLoading(true);
    try {
      const topics = await generateTopics(state.profileResult, state.apiProvider);
      // Clear selected and downstream if we are refreshing
      updateState({ 
        topics, 
        selectedTopic: null,
        contentDraft: null,
        calendarPlan: null,
        reviewResult: null
      });
    } catch (error) {
      console.error(error);
      alert(error instanceof Error ? error.message : 'Failed to generate topics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (state.profileResult && state.topics.length === 0) {
      fetchTopics();
    }
  }, []);

  const handleSelect = (topic: Topic) => {
    if (state.selectedTopic?.title !== topic.title) {
      updateState({ 
        selectedTopic: topic,
        contentDraft: null,
        calendarPlan: null,
        reviewResult: null 
      });
    }
  };

  if (!state.profileResult) {
    return (
      <div className="glass-card p-16 rounded-[3rem] text-center flex flex-col items-center justify-center mt-4">
        <div className="w-20 h-20 bg-white/50 border border-white rounded-3xl flex items-center justify-center mb-6 shadow-sm">
           <Flame className="w-10 h-10 text-slate-300" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900 mb-3">未找到画像信息</h3>
        <p className="text-slate-500 text-lg">请先在“画像诊断”步骤生成分析结果。</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 glass-card p-8 rounded-[2rem]">
        <div>
          <h3 className="font-extrabold text-2xl text-slate-900">推荐选题机会</h3>
          <p className="text-slate-500 font-medium mt-2 text-lg">基于您的增长策略，挖掘以下具有爆发力的内容机会。</p>
        </div>
        <button
          onClick={fetchTopics}
          disabled={loading}
          className="text-base bg-white border-2 border-slate-100 hover:border-indigo-200 hover:bg-indigo-50 text-slate-800 px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-colors disabled:opacity-50 shadow-sm"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? '全网寻觅灵感中...' : '换一换灵感'}
        </button>
      </div>

      {loading && state.topics.length === 0 ? (
        <div className="py-32 flex flex-col items-center justify-center space-y-6">
          <div className="relative">
            <div className="absolute inset-0 border-4 border-indigo-200 rounded-full animate-ping opacity-50"></div>
            <div className="w-24 h-24 glass flex items-center justify-center rounded-full shadow-xl">
               <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
            </div>
          </div>
          <p className="text-indigo-700 font-bold text-lg animate-pulse tracking-wide">正在运行选题雷达扫描...</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <AnimatePresence>
            {state.topics.map((topic, i) => {
              const isSelected = state.selectedTopic?.title === topic.title;
              return (
                <motion.div
                   key={topic.title + i}
                   initial={{ opacity: 0, y: 30 }}
                   animate={{ opacity: 1, y: 0 }}
                   exit={{ opacity: 0, scale: 0.9 }}
                   transition={{ delay: i * 0.1, type: 'spring', bounce: 0.4 }}
                   onClick={() => handleSelect(topic)}
                   className={`group p-8 sm:p-10 rounded-[2.5rem] border-2 cursor-pointer transition-all duration-300 relative overflow-hidden ${
                     isSelected
                       ? 'border-indigo-500 bg-white/80 shadow-2xl shadow-indigo-200/50 z-10'
                       : 'border-white glass-card hover:border-indigo-300 hover:shadow-xl hover:-translate-y-2'
                   }`}
                >
                   {isSelected && (
                     <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 blur-2xl rounded-bl-full pointer-events-none" />
                   )}
                   {isSelected && (
                     <div className="absolute top-6 right-6 text-indigo-600 bg-indigo-50 rounded-full p-2 shadow-sm border border-indigo-100">
                        <CheckCircle2 className="w-6 h-6" />
                     </div>
                   )}
                   <div className="flex justify-between items-center mb-6 pr-12">
                     <div className={`px-4 py-2 text-sm font-black font-mono border-2 rounded-2xl flex items-center gap-2 ${isSelected ? 'bg-indigo-50 text-indigo-700 border-indigo-200' : 'bg-orange-50 text-orange-600 border-orange-100'}`}>
                        <Flame className={`w-4 h-4 ${isSelected ? 'text-indigo-600' : 'text-orange-500'}`} /> 爆款指数 {topic.score}
                     </div>
                     <div className="text-xs uppercase font-black tracking-widest text-slate-500 bg-white border border-slate-100 px-3 py-2 rounded-xl flex items-center gap-2 shadow-sm">
                       <Layout className="w-4 h-4" /> {topic.format}
                     </div>
                   </div>
                   <h3 className={`text-xl sm:text-2xl font-extrabold mb-4 leading-tight tracking-tight ${isSelected ? 'text-indigo-950' : 'text-slate-900 group-hover:text-indigo-700'}`}>
                     {topic.title}
                   </h3>
                   <p className="text-base text-slate-500 leading-relaxed font-medium">{topic.rationale}</p>
                </motion.div>
              )
            })}
          </AnimatePresence>
        </div>
      )}

      {state.selectedTopic && (
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="flex justify-center pt-10"
        >
          <button
             onClick={onNext}
             className="bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-5 rounded-full font-bold text-lg transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-3 group"
          >
            开启黑魔法内容创作 
            <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
          </button>
        </motion.div>
      )}
    </div>
  );
}
