import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { AppState } from '../../types';
import { generateContentDraft } from '../../lib/gemini';
import { Loader2, ArrowRight, Type, FileText, Image as ImageIcon, Hash, MessageCircle, RefreshCw, Layers } from 'lucide-react';

interface Props {
  state: AppState;
  updateState: (s: Partial<AppState>) => void;
  onNext: () => void;
}

export default function ContentWorkshopStep({ state, updateState, onNext }: Props) {
  const [loading, setLoading] = useState(false);

  const generateDraft = async () => {
    if (!state.selectedTopic) return;
    setLoading(true);
    try {
      const draft = await generateContentDraft(state.selectedTopic.title, state.selectedTopic.format, state.apiProvider);
      updateState({ contentDraft: draft });
    } catch (error) {
      console.error(error);
      alert('Failed to generate content draft.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (state.selectedTopic && !state.contentDraft) {
      generateDraft();
    }
  }, [state.selectedTopic]);

  if (!state.selectedTopic) {
    return (
      <div className="glass-card p-16 rounded-[3rem] text-center flex flex-col items-center justify-center mt-4">
        <div className="w-20 h-20 bg-white/50 border border-white rounded-3xl flex items-center justify-center mb-6 shadow-sm">
           <Layers className="w-10 h-10 text-slate-300" />
        </div>
        <h3 className="text-2xl font-bold text-slate-900 mb-3">未选择任何选题</h3>
        <p className="text-slate-500 text-lg">请先在“选题雷达”中选择一个话题。</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6 glass-card p-8 rounded-[2rem]">
        <div>
          <span className="text-xs font-black text-indigo-500 uppercase tracking-[0.2em] block mb-2">目标选题</span>
          <h2 className="text-xl sm:text-2xl font-extrabold text-slate-900">{state.selectedTopic.title}</h2>
        </div>
        <button
          onClick={generateDraft}
          disabled={loading}
          className="shrink-0 text-base bg-white border-2 border-slate-100 hover:border-indigo-200 hover:bg-indigo-50 text-slate-800 px-6 py-4 rounded-2xl font-bold flex items-center justify-center gap-3 transition-colors disabled:opacity-50 shadow-sm"
        >
          <RefreshCw className={`w-5 h-5 ${loading ? 'animate-spin' : ''}`} />
          {loading ? '撰写中...' : '重新生成草稿'}
        </button>
      </div>

      <AnimatePresence mode="wait">
        {loading && !state.contentDraft ? (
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
            <p className="text-indigo-700 font-bold text-lg animate-pulse tracking-wide">正在为您起草文案与脚本...</p>
          </motion.div>
        ) : state.contentDraft ? (
          <motion.div
             key="draft"
             initial={{ opacity: 0, y: 30 }}
             animate={{ opacity: 1, y: 0 }}
             className="space-y-8"
          >
            {/* Title & Cover */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 text-left border-none">
              <div className="glass-card p-8 sm:p-10 rounded-[2.5rem] relative overflow-hidden group hover:border-indigo-200 transition-colors">
                 <div className="absolute top-0 right-0 bg-indigo-50 text-indigo-600 px-6 py-2 text-xs font-black uppercase tracking-wider rounded-bl-3xl shadow-sm flex items-center gap-2">
                   <Type className="w-4 h-4" /> 标题钩子
                 </div>
                 <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-8 leading-tight tracking-tight">{state.contentDraft.title}</h3>
              </div>
              
              <div className="bg-slate-900 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-slate-800 to-slate-950 p-8 sm:p-10 rounded-[2.5rem] shadow-2xl text-white relative overflow-hidden border-2 border-slate-700/50">
                 <div className="absolute top-0 right-0 bg-white/10 backdrop-blur-md text-white px-6 py-2 text-xs font-black uppercase tracking-wider rounded-bl-3xl border-b border-l border-white/10 flex items-center gap-2">
                   <ImageIcon className="w-4 h-4" /> 封面视觉字
                 </div>
                 <div className="h-full flex items-center mt-6">
                   <p className="text-3xl sm:text-4xl font-black italic tracking-tight opacity-95 leading-tight text-transparent bg-clip-text bg-gradient-to-r from-white to-slate-300">
                     "{state.contentDraft.coverText}"
                   </p>
                 </div>
              </div>
            </div>

            {/* Script Content */}
            <div className="glass-card p-8 sm:p-10 rounded-[2.5rem]">
               <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3 mb-6">
                 <FileText className="w-5 h-5" /> 详细文案 / 脚本
               </h3>
               <div className="whitespace-pre-wrap text-slate-800 leading-loose text-lg font-medium font-sans">
                 {state.contentDraft.script}
               </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Tags */}
              <div className="glass-card p-8 sm:p-10 rounded-[2.5rem]">
                 <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3 mb-6">
                   <Hash className="w-5 h-5" /> 推荐话题标签
                 </h3>
                 <div className="flex flex-wrap gap-3">
                   {state.contentDraft.tags.map(tag => (
                     <span key={tag} className="bg-white/80 hover:bg-white text-indigo-600 px-4 py-2.5 rounded-2xl text-base font-bold shadow-sm border border-slate-100 transition-colors">
                       #{tag.replace(/^#/, '')}
                     </span>
                   ))}
                 </div>
              </div>

              {/* Comments */}
              <div className="glass-card p-8 sm:p-10 rounded-[2.5rem]">
                 <h3 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-3 mb-6">
                   <MessageCircle className="w-5 h-5" /> 评论区预埋话术
                 </h3>
                 <ul className="space-y-4">
                   {state.contentDraft.comments.map((comment, i) => (
                     <li key={i} className="bg-indigo-50/80 border border-indigo-100/50 p-5 rounded-2xl text-indigo-950 font-medium leading-relaxed relative shadow-sm text-base">
                       <span className="absolute -left-3 -top-3 w-8 h-8 bg-indigo-500 rounded-full flex items-center justify-center text-sm font-black text-white shadow-md ring-4 ring-white z-10">{i+1}</span>
                       <span className="block">{comment}</span>
                     </li>
                   ))}
                 </ul>
              </div>
            </div>

            <div className="flex justify-center pt-8">
              <button
                 onClick={onNext}
                 className="bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-5 rounded-full font-bold text-lg transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-3 group"
              >
                收下草稿并前往排期 
                <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
              </button>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
