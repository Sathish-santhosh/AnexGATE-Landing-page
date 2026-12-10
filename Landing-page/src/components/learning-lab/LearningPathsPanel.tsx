'use client';

import React, { useEffect, useState } from 'react';
import { LAB_CATEGORIES, LEARNING_PATHS } from '@/data/learningLab';
import { BookOpen, CheckCircle2, Award, RotateCcw } from 'lucide-react';

const PROGRESS_KEY = 'anexgate_learning_lab_completed_v1';

export default function LearningPathsPanel() {
  const [selectedPathId, setSelectedPathId] = useState<string>(LEARNING_PATHS[0].id);
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [completedIds, setCompletedIds] = useState<string[]>([]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(PROGRESS_KEY);
      if (saved) setCompletedIds(JSON.parse(saved));
    } catch {
      // ignore storage errors
    }
  }, []);

  const current = LEARNING_PATHS.find((p) => p.id === selectedPathId) || LEARNING_PATHS[0];

  const handleSelectAnswer = (idx: number) => {
    setSelectedAnswer(idx);
    if (idx === current.correctIndex && !completedIds.includes(current.id)) {
      const next = [...completedIds, current.id];
      setCompletedIds(next);
      try {
        window.localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
    }
  };

  const resetProgress = () => {
    setCompletedIds([]);
    setSelectedAnswer(null);
    try {
      window.localStorage.removeItem(PROGRESS_KEY);
    } catch {
      // ignore
    }
  };

  return (
    <section id="paths" className="space-y-8 scroll-mt-24">
      {/* 12 Knowledge Categories Overview */}
      <div>
        <div className="mb-4">
          <span className="text-xs font-mono font-bold uppercase tracking-[0.15em] text-[#7C3AED]">
            12 Curriculum Categories
          </span>
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mt-1">
            Structured Networking &amp; Cybersecurity Syllabus
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {LAB_CATEGORIES.map((cat) => (
            <div key={cat.id} className="p-4 rounded-xl glossy-surface">
              <span className="text-xs font-mono font-semibold text-[#1E3A8A]">
                {String(cat.id).padStart(2, '0')} / CATEGORY
              </span>
              <h3 className="text-sm font-bold text-slate-900 mt-1">{cat.title}</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">{cat.focus}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 6 Structured Learning Paths + Interactive Quiz + Progress */}
      <div className="rounded-2xl cyber-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200/80">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-[#059669] font-bold flex items-center gap-2">
              <BookOpen className="w-4 h-4" />
              <span>6 Guided Learning Paths &amp; Knowledge Checks</span>
            </span>
            <p className="text-xs text-slate-600 mt-1">
              Progress saved automatically in your browser (<code className="text-slate-900 font-semibold">{completedIds.length} / {LEARNING_PATHS.length}</code> completed).
            </p>
          </div>
          {completedIds.length > 0 && (
            <button
              type="button"
              onClick={resetProgress}
              className="px-3 py-1.5 rounded-lg glossy-pill text-xs text-slate-700 inline-flex items-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Progress</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Path Picker */}
          <div className="lg:col-span-4 space-y-2">
            {LEARNING_PATHS.map((lp) => {
              const active = lp.id === current.id;
              const done = completedIds.includes(lp.id);
              return (
                <button
                  key={lp.id}
                  type="button"
                  onClick={() => {
                    setSelectedPathId(lp.id);
                    setSelectedAnswer(null);
                  }}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-2 ${
                    active
                      ? 'bg-sky-50 border-[#1D4ED8] text-slate-900 shadow-sm'
                      : 'glossy-inset text-slate-700 hover:text-slate-900'
                  }`}
                >
                  <div>
                    <div className="text-xs font-bold">{lp.pathTitle}</div>
                    <div className="text-xs font-mono text-slate-500 mt-0.5">{lp.level}</div>
                  </div>
                  {done && <CheckCircle2 className="w-4 h-4 text-[#059669] shrink-0" />}
                </button>
              );
            })}
          </div>

          {/* Active Module Lesson + Diagram + Quiz */}
          <div className="lg:col-span-8 p-5 sm:p-6 rounded-xl glossy-inset space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-mono font-semibold uppercase text-[#7C3AED]">{current.category}</span>
              <span className="text-xs font-mono text-slate-600 glossy-pill px-2.5 py-0.5 rounded">
                {current.level}
              </span>
            </div>

            <h3 className="text-xl font-bold text-slate-900">{current.pathTitle}</h3>
            <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">{current.explanation}</p>

            <div className="p-4 rounded-xl bg-sky-50/80 border border-sky-200/80 font-mono text-xs text-[#0369A1] whitespace-pre-wrap">
              {current.diagramFlow}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-xl bg-white/80 border border-slate-200/80">
                <strong className="text-slate-900 block mb-1">Practical Example</strong>
                <p className="text-slate-600 leading-relaxed">{current.practicalExample}</p>
              </div>
              <div className="p-3.5 rounded-xl bg-white/80 border border-slate-200/80">
                <strong className="text-[#059669] block mb-1">Recommended Exercise</strong>
                <p className="text-slate-600 leading-relaxed">{current.exerciseHint}</p>
              </div>
            </div>

            {/* Knowledge-Check Quiz */}
            <div className="pt-4 border-t border-slate-200/80 space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono uppercase text-[#1E3A8A] font-bold">
                <Award className="w-4 h-4" />
                <span>Knowledge Check Quiz</span>
              </div>
              <p className="text-xs sm:text-sm font-semibold text-slate-900">{current.quizQuestion}</p>

              <div className="space-y-2">
                {current.quizOptions.map((opt, idx) => {
                  const chosen = selectedAnswer === idx;
                  const isCorrect = idx === current.correctIndex;
                  return (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => handleSelectAnswer(idx)}
                      className={`w-full text-left px-4 py-2.5 rounded-lg border text-xs transition-all ${
                        selectedAnswer !== null
                          ? isCorrect
                            ? 'bg-emerald-50 border-emerald-500 text-emerald-900 font-semibold'
                            : chosen
                            ? 'bg-rose-50 border-rose-500 text-rose-900'
                            : 'bg-white/60 border-slate-200 text-slate-500'
                          : 'bg-white hover:bg-sky-50 border-slate-200 text-slate-800'
                      }`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>

              {selectedAnswer !== null && (
                <p className="text-xs text-[#059669] font-medium leading-relaxed">{current.quizExplanation}</p>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
