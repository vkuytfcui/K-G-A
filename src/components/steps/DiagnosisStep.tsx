import React, { useState } from 'react';
import { motion } from 'motion/react';
import { AppState } from '../../types';
import { generateDiagnosis } from '../../lib/gemini';
import { Loader2, ArrowRight, Zap, Target, AlertCircle, Sparkles } from 'lucide-react';
import { mockData } from '../../lib/mockData';

interface Props {
  state: AppState;
  updateState: (s: Partial<AppState>) => void;
  onNext: () => void;
}

export default function DiagnosisStep({ state, updateState, onNext }: Props) {
  const [loading, setLoading] = useState(false);
  const [handle, setHandle] = useState(state.accountHandle || '');
  const [niche, setNiche] = useState(state.niche || '');

  const handleAnalyze = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handle || !niche) return;
    setLoading(true);
    try {
      updateState({ accountHandle: handle, niche });
      const result = await generateDiagnosis(handle, niche, state.apiProvider);
      updateState({ profileResult: result });
    } catch (error) {
      console.error(error);
      alert(error instanceof Error ? error.message : 'Failed to generate diagnosis.');
    } finally {
      setLoading(false);
    }
  };

  const useExample = () => {
    updateState(mockData);
    setHandle(mockData.accountHandle || '');
    setNiche(mockData.niche || '');
  };

  return (
    <div className="space-y-6">
      <div className="glass-card p-8 sm:p-12 rounded-[2.5rem]">
        <form onSubmit={handleAnalyze} className="space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <label className="block text-sm font-bold text-slate-900 uppercase tracking-widest pl-2">账号昵称 / ID</label>
              <input
                type="text"
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="例如：@早八打工人小美"
                className="w-full px-6 py-5 bg-white/50 backdrop-blur-sm border-2 border-white/60 rounded-3xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-400 focus:outline-none transition-all placeholder:text-slate-400 text-slate-900 font-bold text-lg shadow-sm"
                required
              />
            </div>
            <div className="space-y-3">
              <label className="block text-sm font-bold text-slate-900 uppercase tracking-widest pl-2">内容领域 / 赛道</label>
              <input
                type="text"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="例如：平价好物、宿舍收纳"
                className="w-full px-6 py-5 bg-white/50 backdrop-blur-sm border-2 border-white/60 rounded-3xl focus:ring-4 focus:ring-indigo-500/20 focus:border-indigo-400 focus:outline-none transition-all placeholder:text-slate-400 text-slate-900 font-bold text-lg shadow-sm"
                required
              />
            </div>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-4 pt-4">
            <button
              type="submit"
              disabled={loading || !handle || !niche}
              className="w-full sm:w-auto bg-slate-900 hover:bg-slate-800 disabled:opacity-70 disabled:hover:bg-slate-900 text-white px-10 py-5 rounded-3xl font-bold text-lg transition-all shadow-xl shadow-slate-900/20 flex items-center justify-center gap-3 relative overflow-hidden group"
            >
              {loading && <Loader2 className="w-5 h-5 animate-spin" />}
              {loading ? 'AI深度分析中...' : '启动智能诊断'}
              {!loading && <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />}
            </button>
            <button
               type="button"
               onClick={useExample}
               className="w-full sm:w-auto px-8 py-5 text-base font-bold text-slate-600 hover:text-slate-900 bg-white/50 hover:bg-white border-2 border-transparent hover:border-white rounded-3xl transition-all shadow-sm"
            >
              加载满分示例数据
            </button>
          </div>
        </form>
      </div>

      {state.profileResult && (
        <motion.div
           initial={{ opacity: 0, y: 20 }}
           animate={{ opacity: 1, y: 0 }}
           className="glass-card p-8 sm:p-12 rounded-[2.5rem] mt-8"
        >
          <div className="mb-12 text-center max-w-2xl mx-auto">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-indigo-500 to-purple-600 text-white rounded-2xl shadow-lg mb-6 rotate-3">
              <Sparkles className="w-8 h-8" />
            </div>
            <h3 className="text-sm font-black text-indigo-500 uppercase tracking-[0.2em] mb-4">人设总结 (Persona Summary)</h3>
            <p className="text-slate-900 leading-relaxed text-xl sm:text-2xl font-bold tracking-tight">{state.profileResult.summary}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-12">
            <div className="bg-white/60 p-8 rounded-[2rem] border border-white shadow-sm">
              <h3 className="text-sm font-black text-emerald-600 uppercase tracking-widest flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-emerald-100 rounded-full flex items-center justify-center">
                  <Zap className="w-4 h-4" />
                </div>
                核心优势
              </h3>
              <ul className="space-y-4">
                {state.profileResult.strengths.map((str, i) => (
                  <li key={i} className="flex gap-4 text-slate-800 bg-white/80 px-6 py-5 rounded-2xl text-[15px] font-medium border border-emerald-50/50 shadow-sm leading-relaxed">
                    <span className="text-emerald-500 font-black shrink-0 mt-0.5 text-lg">✓</span> {str}
                  </li>
                ))}
              </ul>
            </div>
            <div className="bg-white/60 p-8 rounded-[2rem] border border-white shadow-sm">
              <h3 className="text-sm font-black text-rose-600 uppercase tracking-widest flex items-center gap-3 mb-6">
                <div className="w-8 h-8 bg-rose-100 rounded-full flex items-center justify-center">
                  <AlertCircle className="w-4 h-4" />
                </div>
                待优化方向
              </h3>
              <ul className="space-y-4">
                {state.profileResult.weaknesses.map((wk, i) => (
                  <li key={i} className="flex gap-4 text-slate-800 bg-white/80 px-6 py-5 rounded-2xl text-[15px] font-medium border border-rose-50/50 shadow-sm leading-relaxed">
                    <span className="text-rose-500 font-black shrink-0 mt-0.5 text-lg">×</span> {wk}
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="bg-slate-900 text-white p-8 sm:p-10 rounded-[2rem] mb-12 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/20 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
             <h3 className="text-xs font-bold text-indigo-400 uppercase tracking-[0.2em] flex items-center gap-2 mb-4 relative z-10">
                <Target className="w-4 h-4" /> 推荐增长策略
             </h3>
             <p className="text-slate-100 leading-relaxed font-semibold text-lg relative z-10">{state.profileResult.strategy}</p>
          </div>

          <div className="flex justify-center pt-4">
            <button
               onClick={onNext}
               className="bg-indigo-600 hover:bg-indigo-500 text-white px-10 py-5 rounded-full font-bold text-lg transition-all shadow-lg shadow-indigo-600/30 flex items-center gap-3 group"
            >
              开启选题雷达 
              <ArrowRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
