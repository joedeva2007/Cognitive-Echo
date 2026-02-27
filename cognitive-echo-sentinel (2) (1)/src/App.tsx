import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Activity, 
  Brain, 
  Mic, 
  Shield, 
  History, 
  Settings, 
  ChevronRight, 
  AlertTriangle,
  FileText,
  Zap,
  Dna
} from 'lucide-react';
import { AudioRecorder } from './components/AudioRecorder';
import { Visualizer } from './components/Visualizer';
import { analyzeSpeechMetrics, getFeatherlessReasoning, AnalysisResult } from './services/gemini';
import ReactMarkdown from 'react-markdown';

export default function App() {
  const [analyser, setAnalyser] = useState<AnalyserNode | null>(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<AnalysisResult[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'history' | 'baseline'>('dashboard');

  const handleRecordingComplete = async (blob: Blob, base64: string) => {
    setIsAnalyzing(true);
    try {
      const dummyTranscript = "The quick brown fox jumps over the lazy dog. I have been feeling a bit slower lately, but my memory seems fine for the most part.";
      
      // Step 1: Get metrics from Gemini (Multimodal Audio)
      const metrics = await analyzeSpeechMetrics(base64, dummyTranscript);
      
      // Step 2: Get reasoning from Featherless AI (Llama 3.1 70B)
      const reasoning = await getFeatherlessReasoning(metrics, dummyTranscript);
      
      const fullResult: AnalysisResult = {
        ...metrics,
        diagnosticReasoning: reasoning
      };
      
      setResult(fullResult);
      setHistory(prev => [fullResult, ...prev]);
    } catch (error) {
      console.error("Analysis failed:", error);
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      {/* Header */}
      <header className="border-b border-[#141414] px-8 py-6 flex items-center justify-between bg-white">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-[#141414] flex items-center justify-center text-[#E4E3E0] rounded-sm">
            <Shield size={28} />
          </div>
          <div>
            <h1 className="text-2xl font-serif italic font-bold tracking-tight">Cognitive Echo</h1>
            <p className="text-[10px] font-mono uppercase tracking-[0.2em] opacity-40">Acoustic Neuro-Diagnostics</p>
          </div>
        </div>
        <nav className="flex gap-10">
          {['dashboard', 'history', 'baseline'].map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab as any)}
              className={`text-xs font-mono uppercase tracking-widest transition-all relative py-2 ${
                activeTab === tab ? 'opacity-100' : 'opacity-30 hover:opacity-60'
              }`}
            >
              {tab}
              {activeTab === tab && (
                <motion.div 
                  layoutId="activeTab"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#141414]"
                />
              )}
            </button>
          ))}
        </nav>
      </header>

      <main className="max-w-7xl mx-auto p-6">
        <AnimatePresence mode="wait">
          {activeTab === 'dashboard' && (
            <motion.div 
              key="dashboard"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6"
            >
              {/* Left Column: Controls & Visualization */}
              <div className="lg:col-span-4 space-y-8">
                <section className="space-y-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Activity size={16} className="opacity-40" />
                    <h2 className="font-serif italic text-sm uppercase tracking-wider">Acoustic Input</h2>
                  </div>
                  <Visualizer analyser={analyser} isRecording={isRecording} />
                  <AudioRecorder 
                    onRecordingComplete={handleRecordingComplete}
                    onAnalyserCreated={(a) => setAnalyser(a)}
                  />
                </section>

                <section className="border border-[#141414] p-6 bg-[#141414] text-[#E4E3E0] rounded-sm">
                  <div className="flex items-center gap-2 mb-4">
                    <Dna size={18} className="text-emerald-400" />
                    <h3 className="font-serif italic text-sm uppercase tracking-wider">Vocal Baseline</h3>
                  </div>
                  <p className="text-xs opacity-60 leading-relaxed mb-6">
                    Reference model established. 
                    Current deviation threshold: <span className="text-emerald-400 font-mono">0.02%</span>
                  </p>
                  <button className="w-full py-3 border border-[#E4E3E022] hover:bg-[#E4E3E011] transition-colors text-[10px] font-mono uppercase tracking-widest">
                    Update Reference
                  </button>
                </section>

                <section className="border border-[#141414] p-6 bg-white rounded-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-serif italic text-sm uppercase tracking-wider opacity-60">Engine Status</h3>
                    <Zap size={14} className="opacity-40" />
                  </div>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-mono uppercase opacity-50">Featherless AI</span>
                      <ConnectionStatus />
                    </div>
                  </div>
                </section>
              </div>

              {/* Right Column: Analysis Results */}
              <div className="lg:col-span-8">
                <AnimatePresence mode="wait">
                  {isAnalyzing ? (
                    <motion.div 
                      key="analyzing"
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      exit={{ opacity: 0 }}
                      className="h-full flex flex-col items-center justify-center border border-[#141414] bg-white p-12 text-center"
                    >
                      <Zap className="w-12 h-12 mb-6 animate-pulse" />
                      <h2 className="text-2xl font-serif italic mb-2">Analyzing Micro-Biometrics</h2>
                      <p className="text-sm font-mono uppercase tracking-widest opacity-50">Mapping Phonetic Decay & Lexical Density...</p>
                      <div className="mt-8 w-64 h-1 bg-[#E4E3E0] overflow-hidden">
                        <motion.div 
                          className="h-full bg-[#141414]"
                          animate={{ x: [-256, 256] }}
                          transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
                        />
                      </div>
                    </motion.div>
                  ) : result ? (
                    <motion.div 
                      key="result"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-6"
                    >
                      {/* Risk Indicator */}
                      <div className={`p-8 flex items-center justify-between rounded-sm ${
                        result.riskLevel === 'High' ? 'bg-red-600 text-white' : 
                        result.riskLevel === 'Moderate' ? 'bg-amber-500 text-white' : 
                        'bg-emerald-600 text-white'
                      }`}>
                        <div className="flex items-center gap-6">
                          <AlertTriangle size={40} />
                          <div>
                            <h2 className="text-3xl font-serif italic font-bold leading-tight">Risk Level: {result.riskLevel}</h2>
                            <p className="text-[10px] font-mono uppercase tracking-widest opacity-80">Acoustic Pattern Analysis</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] font-mono uppercase opacity-60">Engines</p>
                          <p className="font-mono text-[10px] font-bold">Gemini 3.1 + Llama 3.1 (Featherless)</p>
                        </div>
                      </div>

                      {/* Metrics Grid */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Phonetic Decay */}
                        <div className="border border-[#141414] bg-white p-6">
                          <div className="flex items-center gap-2 mb-6">
                            <Activity size={18} />
                            <h3 className="font-serif italic text-lg">Phonetic Decay</h3>
                          </div>
                          <div className="space-y-6">
                            <MetricRow 
                              label="Avg. Pause Time" 
                              value={`${result.phoneticDecay.pauseTimeMs}ms`} 
                              sub="Baseline: 120ms"
                              percent={Math.min(100, (result.phoneticDecay.pauseTimeMs / 300) * 100)}
                            />
                            <MetricRow 
                              label="Vowel Clarity" 
                              value={`${(result.phoneticDecay.vowelClarityScore * 100).toFixed(1)}%`} 
                              sub="Spectral Purity"
                              percent={result.phoneticDecay.vowelClarityScore * 100}
                            />
                            <MetricRow 
                              label="Articulation Rate" 
                              value={`${result.phoneticDecay.articulationRate} syl/s`} 
                              sub="Temporal Velocity"
                              percent={Math.min(100, (result.phoneticDecay.articulationRate / 6) * 100)}
                            />
                          </div>
                        </div>

                        {/* Lexical Density */}
                        <div className="border border-[#141414] bg-white p-6">
                          <div className="flex items-center gap-2 mb-6">
                            <Brain size={18} />
                            <h3 className="font-serif italic text-lg">Lexical Density</h3>
                          </div>
                          <div className="space-y-6">
                            <MetricRow 
                              label="Vocab Richness" 
                              value={`${(result.lexicalDensity.vocabularyRichness * 100).toFixed(1)}%`} 
                              sub="TTR Index"
                              percent={result.lexicalDensity.vocabularyRichness * 100}
                            />
                            <MetricRow 
                              label="Logic Coherence" 
                              value={`${(result.lexicalDensity.logicCoherence * 100).toFixed(1)}%`} 
                              sub="Syntactic Flow"
                              percent={result.lexicalDensity.logicCoherence * 100}
                            />
                            <MetricRow 
                              label="Repetition Index" 
                              value={`${(result.lexicalDensity.repetitionIndex * 100).toFixed(1)}%`} 
                              sub="Perseveration Marker"
                              percent={result.lexicalDensity.repetitionIndex * 100}
                              inverse
                            />
                          </div>
                        </div>

                        {/* Parkinson's Markers */}
                        <div className="border border-[#141414] bg-white p-6">
                          <div className="flex items-center gap-2 mb-6">
                            <Activity size={18} className="text-amber-600" />
                            <h3 className="font-serif italic text-lg">Parkinson's Markers</h3>
                          </div>
                          <div className="space-y-6">
                            <MetricRow 
                              label="Tremor Index" 
                              value={`${(result.diseaseMarkers.parkinsons.tremorIndex * 100).toFixed(1)}%`} 
                              sub="Vocal Fold Micro-Tremor"
                              percent={result.diseaseMarkers.parkinsons.tremorIndex * 100}
                              inverse
                            />
                            <MetricRow 
                              label="Monotone Probability" 
                              value={`${(result.diseaseMarkers.parkinsons.monotoneProbability * 100).toFixed(1)}%`} 
                              sub="Prosodic Flattening"
                              percent={result.diseaseMarkers.parkinsons.monotoneProbability * 100}
                              inverse
                            />
                            <MetricRow 
                              label="Hypophonia Score" 
                              value={`${(result.diseaseMarkers.parkinsons.hypophoniaScore * 100).toFixed(1)}%`} 
                              sub="Amplitude Decay"
                              percent={result.diseaseMarkers.parkinsons.hypophoniaScore * 100}
                              inverse
                            />
                          </div>
                        </div>

                        {/* Alzheimer's Markers */}
                        <div className="border border-[#141414] bg-white p-6">
                          <div className="flex items-center gap-2 mb-6">
                            <Brain size={18} className="text-blue-600" />
                            <h3 className="font-serif italic text-lg">Alzheimer's Markers</h3>
                          </div>
                          <div className="space-y-6">
                            <MetricRow 
                              label="Word Finding Difficulty" 
                              value={`${(result.diseaseMarkers.alzheimers.wordFindingDifficulty * 100).toFixed(1)}%`} 
                              sub="Anomia Frequency"
                              percent={result.diseaseMarkers.alzheimers.wordFindingDifficulty * 100}
                              inverse
                            />
                            <MetricRow 
                              label="Semantic Deterioration" 
                              value={`${(result.diseaseMarkers.alzheimers.semanticDeterioration * 100).toFixed(1)}%`} 
                              sub="Meaning Loss"
                              percent={result.diseaseMarkers.alzheimers.semanticDeterioration * 100}
                              inverse
                            />
                            <MetricRow 
                              label="Syntactic Complexity Loss" 
                              value={`${(result.diseaseMarkers.alzheimers.syntacticComplexityLoss * 100).toFixed(1)}%`} 
                              sub="Grammar Simplification"
                              percent={result.diseaseMarkers.alzheimers.syntacticComplexityLoss * 100}
                              inverse
                            />
                          </div>
                        </div>
                      </div>

                      {/* Diagnostic Reasoning */}
                      <div className="border border-[#141414] bg-white p-6">
                        <div className="flex items-center gap-2 mb-4">
                          <FileText size={18} />
                          <h3 className="font-serif italic text-lg">Diagnostic Reasoning</h3>
                        </div>
                        <div className="prose prose-sm max-w-none font-sans leading-relaxed text-[#141414]">
                          <ReactMarkdown>{result.diagnosticReasoning}</ReactMarkdown>
                        </div>
                      </div>
                    </motion.div>
                  ) : (
                    <div className="h-full flex flex-col items-center justify-center border border-[#141414] border-dashed bg-white/50 p-12 text-center">
                      <Mic className="w-12 h-12 mb-6 opacity-20" />
                      <h2 className="text-2xl font-serif italic mb-2 opacity-40">Awaiting Acoustic Stream</h2>
                      <p className="text-sm font-mono uppercase tracking-widest opacity-30">Initiate capture to begin bio-metric mapping</p>
                    </div>
                  )}
                </AnimatePresence>
              </div>
            </motion.div>
          )}

          {activeTab === 'history' && (
            <motion.div 
              key="history"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-4"
            >
              <h2 className="text-2xl font-serif italic mb-6">Longitudinal Session History</h2>
              {history.length === 0 ? (
                <div className="p-12 border border-[#141414] border-dashed text-center opacity-50">
                  No historical data available.
                </div>
              ) : (
                <div className="space-y-4">
                  {history.map((h, i) => (
                    <div key={i} className="border border-[#141414] bg-white p-4 flex items-center justify-between hover:bg-[#f9f9f9] transition-colors cursor-pointer">
                      <div className="flex items-center gap-4">
                        <div className={`w-3 h-3 rounded-full ${h.riskLevel === 'High' ? 'bg-red-500' : h.riskLevel === 'Moderate' ? 'bg-amber-500' : 'bg-emerald-500'}`} />
                        <div>
                          <p className="font-bold text-sm">Session #{history.length - i}</p>
                          <p className="text-[10px] font-mono uppercase opacity-50">Risk: {h.riskLevel} | Pause: {h.phoneticDecay.pauseTimeMs}ms</p>
                        </div>
                      </div>
                      <ChevronRight size={16} className="opacity-30" />
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'baseline' && (
            <motion.div 
              key="baseline"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="max-w-2xl space-y-6"
            >
              <h2 className="text-2xl font-serif italic mb-6">Vocal Twin Configuration</h2>
              <div className="border border-[#141414] bg-white p-8 space-y-6">
                <div className="flex items-center gap-4 p-4 bg-[#E4E3E0]">
                  <Zap className="text-emerald-600" />
                  <div>
                    <p className="font-bold">Healthy Baseline Active</p>
                    <p className="text-xs opacity-60">Established via 10-minute reading protocol.</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <p className="text-sm leading-relaxed">
                    The "Vocal Twin" acts as a golden reference for your unique speech patterns. 
                    By comparing current acoustic micro-biometrics against this baseline, we can 
                    detect deviations as small as 0.01% in spectral purity.
                  </p>
                  <div className="grid grid-cols-2 gap-4 pt-4">
                    <button className="py-3 border border-[#141414] font-mono text-xs uppercase tracking-widest hover:bg-[#141414] hover:text-white transition-all">
                      Update Reference
                    </button>
                    <button className="py-3 bg-[#141414] text-white font-mono text-xs uppercase tracking-widest hover:bg-[#333] transition-all">
                      Export Model
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Footer */}
      <footer className="mt-24 border-t border-[#141414] p-10 bg-white">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-6">
          <div className="flex items-center gap-6">
            <span className="text-[10px] font-mono uppercase opacity-40">Clinical Validation: Pending</span>
            <span className="text-[10px] font-mono uppercase opacity-40">Privacy Protocol: Active</span>
          </div>
          <p className="text-[10px] font-mono uppercase opacity-20">© 2026 Cognitive Echo</p>
        </div>
      </footer>
    </div>
  );
}

function ConnectionStatus() {
  const [status, setStatus] = useState<'idle' | 'testing' | 'ok' | 'error' | 'missing'>('idle');
  const [error, setError] = useState<string | null>(null);

  const checkConnection = async () => {
    setStatus('testing');
    setError(null);
    try {
      const res = await fetch('/api/auth/test-featherless');
      const data = await res.json();
      if (data.status === 'ok') {
        setStatus('ok');
      } else if (data.status === 'missing_key') {
        setStatus('missing');
      } else {
        setStatus('error');
        setError(data.message);
      }
    } catch (err: any) {
      setStatus('error');
      setError(err.message);
    }
  };

  return (
    <div className="flex items-center gap-3">
      {status === 'ok' && <span className="text-[9px] font-mono text-emerald-600 uppercase font-bold">Connected</span>}
      {status === 'error' && <span className="text-[9px] font-mono text-red-600 uppercase font-bold" title={error || ''}>Failed</span>}
      {status === 'missing' && <span className="text-[9px] font-mono text-amber-600 uppercase font-bold">Key Missing</span>}
      
      <button 
        onClick={checkConnection}
        disabled={status === 'testing'}
        className="text-[9px] font-mono uppercase underline decoration-dotted underline-offset-4 hover:opacity-60 disabled:opacity-30"
      >
        {status === 'testing' ? 'Testing...' : 'Test'}
      </button>
    </div>
  );
}

function MetricRow({ label, value, sub, percent, inverse = false }: { label: string, value: string, sub: string, percent: number, inverse?: boolean }) {
  const isWarning = inverse ? percent > 70 : percent < 30;
  
  return (
    <div className="space-y-2">
      <div className="flex justify-between items-end">
        <div>
          <p className="text-[10px] font-mono uppercase tracking-wider opacity-50">{label}</p>
          <p className="text-sm font-bold">{value}</p>
        </div>
        <p className="text-[9px] font-mono uppercase opacity-40 italic">{sub}</p>
      </div>
      <div className="h-1 bg-[#E4E3E0] w-full">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percent}%` }}
          className={`h-full ${isWarning ? 'bg-red-500' : 'bg-[#141414]'}`}
        />
      </div>
    </div>
  );
}
