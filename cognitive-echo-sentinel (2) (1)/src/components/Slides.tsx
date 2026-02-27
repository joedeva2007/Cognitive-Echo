import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Brain, Activity, Shield, Zap, Dna, AlertTriangle } from 'lucide-react';

const slides = [
  {
    title: "Cognitive Echo",
    subtitle: "Acoustic Neuro-Diagnostics",
    content: "Early detection of neuro-degenerative markers through speech analysis and lexical density tracking.",
    icon: <Shield size={48} />,
    color: "bg-[#141414]",
    textColor: "text-[#E4E3E0]"
  },
  {
    title: "The Problem",
    subtitle: "Delayed Diagnosis",
    content: "Neuro-degenerative diseases like Parkinson's and Alzheimer's are often diagnosed only after significant brain damage has occurred. Early markers are subtle and easily missed in standard clinical settings.",
    icon: <AlertTriangle size={48} className="text-red-500" />,
    color: "bg-white",
    textColor: "text-[#141414]"
  },
  {
    title: "The Solution",
    subtitle: "Acoustic Micro-Biometrics",
    content: "Non-invasive analysis of speech patterns to detect 'Phonetic Decay' and 'Lexical Density' shifts—markers that appear years before physical symptoms.",
    icon: <Activity size={48} className="text-emerald-500" />,
    color: "bg-white",
    textColor: "text-[#141414]"
  },
  {
    title: "Phonetic Decay",
    subtitle: "Temporal & Spectral Analysis",
    content: "Measuring minute changes in pause-time (10ms increments), vowel clarity, and articulation rates. These micro-deviations signal early motor and cognitive decline.",
    icon: <Zap size={48} className="text-amber-500" />,
    color: "bg-white",
    textColor: "text-[#141414]"
  },
  {
    title: "Lexical Density",
    subtitle: "Cognitive Integrity",
    content: "Analyzing vocabulary richness, logic coherence, and repetition indices. Deterioration in semantic and syntactic complexity is a key indicator of cognitive impairment.",
    icon: <Brain size={48} className="text-blue-500" />,
    color: "bg-white",
    textColor: "text-[#141414]"
  },
  {
    title: "Vocal Baseline",
    subtitle: "Personalized Diagnostics",
    content: "Establishing a 'Vocal Twin' reference model for each user. This allows the system to detect deviations as small as 0.01% from the individual's healthy baseline.",
    icon: <Dna size={48} className="text-emerald-400" />,
    color: "bg-[#141414]",
    textColor: "text-[#E4E3E0]"
  },
  {
    title: "Future Impact",
    subtitle: "Early Intervention",
    content: "Empowering clinicians with objective, data-driven insights for earlier intervention, personalized treatment monitoring, and improved patient outcomes.",
    icon: <Shield size={48} className="text-emerald-500" />,
    color: "bg-white",
    textColor: "text-[#141414]"
  }
];

export const Slides: React.FC = () => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % slides.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);

  return (
    <div className="h-[600px] flex flex-col items-center justify-center relative overflow-hidden border border-[#141414] bg-white rounded-sm shadow-xl">
      <AnimatePresence mode="wait">
        <motion.div
          key={currentSlide}
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -100 }}
          transition={{ duration: 0.4, ease: "easeInOut" }}
          className={`absolute inset-0 flex flex-col items-center justify-center p-12 text-center ${slides[currentSlide].color} ${slides[currentSlide].textColor}`}
        >
          <div className="mb-8">
            {slides[currentSlide].icon}
          </div>
          <h2 className="text-5xl font-serif italic font-bold mb-4">{slides[currentSlide].title}</h2>
          <h3 className="text-xl font-mono uppercase tracking-widest opacity-60 mb-8">{slides[currentSlide].subtitle}</h3>
          <p className="text-lg max-w-2xl leading-relaxed font-sans">
            {slides[currentSlide].content}
          </p>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="absolute bottom-10 flex items-center gap-8 z-10">
        <button 
          onClick={prevSlide}
          className="p-3 border border-[#14141422] hover:bg-[#141414] hover:text-white transition-all rounded-full"
        >
          <ChevronLeft size={24} />
        </button>
        <div className="flex gap-2">
          {slides.map((_, i) => (
            <div 
              key={i} 
              className={`w-2 h-2 rounded-full transition-all ${i === currentSlide ? 'bg-[#141414] w-6' : 'bg-[#14141422]'}`} 
            />
          ))}
        </div>
        <button 
          onClick={nextSlide}
          className="p-3 border border-[#14141422] hover:bg-[#141414] hover:text-white transition-all rounded-full"
        >
          <ChevronRight size={24} />
        </button>
      </div>

      {/* Slide Number */}
      <div className="absolute top-6 right-8 font-mono text-xs opacity-30">
        {currentSlide + 1} / {slides.length}
      </div>
    </div>
  );
};
