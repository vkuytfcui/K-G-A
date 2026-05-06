import React, { useState } from 'react';
import { UserSearch, Radar, PenTool, Calendar, TrendingUp, Settings, X, Sparkles } from 'lucide-react';
import { AppState, Topic } from './types';
import DiagnosisStep from './components/steps/DiagnosisStep';
import TopicRadarStep from './components/steps/TopicRadarStep';
import ContentWorkshopStep from './components/steps/ContentWorkshopStep';
import CalendarStep from './components/steps/CalendarStep';
import ReviewStep from './components/steps/ReviewStep';

import { AnimatePresence, motion } from 'motion/react';

export default function App() {
  const [currentStep, setCurrentStep] = useState(0);
  const [state, setState] = useState<AppState>({
    apiProvider: 'xiaomi',
    accountHandle: '',
    niche: '',
    profileResult: null,
    topics: [],
    selectedTopic: null,
    contentDraft: null,
    calendarPlan: null,
    reviewResult: null,
  });

  const [showSettings, setShowSettings] = useState(false);

  const updateState = (updates: Partial<AppState>) => {
    setState(prev => {
      const next = { ...prev, ...updates };
      return next;
    });
  };

  const steps = [
    { title: '画像诊断', description: '分析账号人设与定位', id: 'diagnosis', icon: UserSearch, component: DiagnosisStep },
    { title: '选题雷达', description: '发现爆款内容切入点', id: 'topics', icon: Radar, component: TopicRadarStep },
    { title: '内容工坊', description: '起草脚本与文案', id: 'workshop', icon: PenTool, component: ContentWorkshopStep },
    { title: '发布日历', description: '规划内容发布排期', id: 'calendar', icon: Calendar, component: CalendarStep },
    { title: '增长复盘', description: '模拟分析与优化建议', id: 'review', icon: TrendingUp, component: ReviewStep },
  ];

  const CurrentComponent = steps[currentStep].component;

  return (
    <div className="flex flex-col h-screen bg-slate-50 text-slate-900 font-sans selection:bg-slate-900 selection:text-white relative overflow-hidden">
      
      {/* Animated Background Blobs */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="absolute -top-[10%] -left-[10%] w-[50%] h-[50%] rounded-full bg-indigo-200/30 blur-[120px] mix-blend-multiply" />
        <div className="absolute top-[20%] -right-[10%] w-[40%] h-[40%] rounded-full bg-rose-200/30 blur-[120px] mix-blend-multiply" />
        <div className="absolute -bottom-[10%] left-[20%] w-[50%] h-[50%] rounded-full bg-blue-200/30 blur-[120px] mix-blend-multiply" />
      </div>

      {/* Floating Top Nav */}
      <header className="fixed top-6 left-1/2 -translate-x-1/2 z-50 w-[95%] max-w-4xl">
        <div className="glass p-2 rounded-full shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-white flex items-center justify-between">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar w-full">
            {steps.map((step, index) => {
              const isActive = index === currentStep;
              return (
                <button
                  key={step.id}
                  onClick={() => setCurrentStep(index)}
                  className={`relative flex-1 px-4 sm:px-6 py-3 rounded-full text-sm font-bold transition-all duration-300 flex items-center justify-center gap-2 whitespace-nowrap ${
                    isActive ? 'text-white' : 'text-slate-500 hover:text-slate-900 hover:bg-white/60'
                  }`}
                >
                  {isActive && (
                     <motion.div
                      layoutId="active-nav"
                      className="absolute inset-0 bg-indigo-600 rounded-full shadow-lg shadow-indigo-600/30"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                     />
                  )}
                  <span className="relative z-10 flex items-center gap-2 tracking-wide">
                    <step.icon className={`w-4 h-4 ${isActive ? 'text-indigo-200' : ''}`} />
                    <span className="hidden sm:inline">{step.title}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <button 
            onClick={() => setShowSettings(true)}
            className="shrink-0 w-12 h-12 rounded-full bg-white ml-2 flex items-center justify-center text-slate-600 hover:text-indigo-600 hover:bg-indigo-50 shadow-sm border border-slate-100 transition-colors"
          >
            <Settings className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Settings Modal */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
              onClick={() => setShowSettings(false)}
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 10 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.95, y: 10 }}
              className="relative w-full max-w-md glass-card rounded-[2.5rem] shadow-2xl p-8 border-2 border-white"
            >
              <button onClick={() => setShowSettings(false)} className="absolute top-6 right-6 text-slate-400 hover:text-indigo-600 bg-white p-2 rounded-full shadow-sm hover:shadow-md transition-all">
                <X className="w-5 h-5" />
              </button>
              <div className="w-14 h-14 bg-indigo-50 rounded-2xl flex items-center justify-center mb-6 border-2 border-indigo-100 shadow-sm">
                <Settings className="w-7 h-7 text-indigo-600" />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">系统设置</h2>
              <p className="text-slate-500 mb-8 font-medium">模型凭证仅从环境变量读取，当前默认接入小米 MiMo。</p>
              
              <div className="space-y-6">
                <div>
                  <label className="text-xs font-black text-indigo-500 uppercase tracking-[0.2em] block ml-1 mb-2">模型服务商 (AI Provider)</label>
                  <select 
                    value={state.apiProvider || 'xiaomi'}
                    onChange={(e) => updateState({ apiProvider: e.target.value as any })}
                    className="w-full px-5 py-4 bg-white/60 border-2 border-white rounded-[1.5rem] focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-400 focus:outline-none transition-all text-slate-900 font-bold shadow-sm appearance-none"
                  >
                    <option value="xiaomi">小米 MiMo (Xiaomi)</option>
                    <option value="gemini">Google Gemini</option>
                    <option value="tencent">腾讯云混元 (Tencent Hunyuan)</option>
                    <option value="openai">OpenAI</option>
                    <option value="anthropic">Anthropic (Claude)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-black text-indigo-500 uppercase tracking-[0.2em] block ml-1 mb-2">环境变量</label>
                  <div className="w-full px-5 py-4 bg-white/60 border-2 border-white rounded-[1.5rem] text-slate-600 font-bold shadow-sm leading-7">
                    {state.apiProvider === 'xiaomi' ? 'XIAOMI_API_KEY / XIAOMI_BASE_URL / XIAOMI_MODEL' :
                     state.apiProvider === 'tencent' ? 'TENCENT_API_KEY' :
                     state.apiProvider === 'openai' ? 'OPENAI_API_KEY' :
                     state.apiProvider === 'anthropic' ? 'ANTHROPIC_API_KEY' : 'GEMINI_API_KEY'}
                  </div>
                </div>
              </div>
              <button onClick={() => setShowSettings(false)} className="w-full mt-8 bg-slate-900 hover:bg-slate-800 text-white font-bold py-4 rounded-2xl transition-all shadow-xl shadow-slate-900/20 active:scale-[0.98]">
                保存并关闭
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      <main className="flex-1 w-full max-w-5xl mx-auto pt-32 sm:pt-40 pb-24 px-4 sm:px-8 relative z-10 overflow-y-auto no-scrollbar h-full">
        <div className="w-full h-full">
          <header className="mb-10 sm:mb-12 text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              key={currentStep + 'header'}
            >
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 mb-4 drop-shadow-sm flex items-center justify-center gap-3">
                {currentStep === 0 && <Sparkles className="w-8 h-8 sm:w-10 sm:h-10 text-indigo-500" />}
                {steps[currentStep].title}
              </h1>
              <p className="text-slate-500 text-lg sm:text-xl font-medium tracking-wide">
                {steps[currentStep].description}
              </p>
            </motion.div>
          </header>
          
          <AnimatePresence mode="wait">
            <motion.div
              key={currentStep}
              initial={{ opacity: 0, y: 30, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -20, scale: 0.98 }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="w-full pb-20"
            >
              <CurrentComponent
                state={state}
                updateState={updateState}
                onNext={() => setCurrentStep(prev => Math.min(prev + 1, steps.length - 1))}
              />
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
