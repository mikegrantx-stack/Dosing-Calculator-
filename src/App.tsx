/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Droplets, 
  Calendar, 
  Target, 
  TestTube2, 
  Calculator, 
  Info,
  RefreshCw,
  ChevronRight,
  Waves
} from 'lucide-react';

interface CalculationResult {
  totalDrop: number;
  dailyDrop: number;
  maintenanceDose: number;
  correctionDose: number | null;
  isStable: boolean;
}

export default function App() {
  // Inputs
  const [test1, setTest1] = useState<string>('');
  const [test2, setTest2] = useState<string>('');
  const [days, setDays] = useState<string>('');
  const [volume, setVolume] = useState<string>('');
  const [targetDkh, setTargetDkh] = useState<string>('');
  
  // Base constant: 20ml per 100L per 1.0 dKH
  const BASE_DOSAGE_CONSTANT = 20; 

  const [result, setResult] = useState<CalculationResult | null>(null);
  const resultsRef = useRef<HTMLElement>(null);

  const calculate = () => {
    const t1 = parseFloat(test1);
    const t2 = parseFloat(test2);
    const d = parseFloat(days);
    const v = volume.trim() === '' ? 100 : parseFloat(volume);
    const target = targetDkh.trim() === '' ? NaN : parseFloat(targetDkh);

    if (isNaN(t1) || isNaN(t2) || isNaN(d) || d <= 0 || isNaN(v) || v <= 0) {
      return;
    }

    const totalDrop = t1 - t2;
    const dailyDrop = totalDrop / d;
    
    // Calculate base dose for 100L first, then floor it to 1 decimal place
    const baseMaintenanceDose = Math.floor((dailyDrop * BASE_DOSAGE_CONSTANT) * 10) / 10;
    // Scale to actual volume and floor again to 1 decimal place
    const maintenanceDose = Math.floor((baseMaintenanceDose * (v / 100)) * 10) / 10;
    
    // Correction dose logic - same "floor then scale" approach for consistency
    let correctionDose = null;
    if (!isNaN(target)) {
      const baseCorrectionDose = Math.floor(((target - t2) * BASE_DOSAGE_CONSTANT) * 10) / 10;
      correctionDose = Math.floor((baseCorrectionDose * (v / 100)) * 10) / 10;
    }

    setResult({
      totalDrop,
      dailyDrop,
      maintenanceDose,
      correctionDose,
      isStable: Math.abs(dailyDrop) < 0.05
    });

    // Scroll to results
    setTimeout(() => {
      resultsRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const reset = () => {
    setTest1('');
    setTest2('');
    setDays('');
    setVolume('');
    setTargetDkh('');
    setResult(null);
  };

  return (
    <div className="min-h-screen bg-[#0A0A0B] text-white p-4 md:p-6 font-sans selection:bg-cyan-500/30">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <header className="mb-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-cyan-500/10 rounded-xl flex items-center justify-center border border-cyan-500/20">
              <Waves className="text-cyan-400 w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight">ReefDose <span className="text-cyan-400">Pro</span></h1>
              <p className="text-xs text-zinc-500 font-mono uppercase tracking-widest">TMC All-For-Reef Precision</p>
            </div>
          </div>
          <div className="hidden md:block text-right">
            <p className="text-[10px] text-zinc-600 font-mono uppercase tracking-tighter">System Status: Nominal</p>
            <p className="text-[10px] text-zinc-600 font-mono uppercase tracking-tighter">Current Volume: {volume || '100'}L</p>
          </div>
        </header>

        <main className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Input Section */}
          <section className="lg:col-span-5 space-y-4">
            <div className="bg-[#151619] border border-white/5 rounded-2xl p-5 shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
                <Calculator size={60} />
              </div>
              
              <h2 className="text-sm font-mono text-zinc-500 uppercase mb-4 flex items-center gap-2">
                <TestTube2 size={14} /> Parameter Input
              </h2>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  {/* Test 1 */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-zinc-400 uppercase font-semibold tracking-wider flex justify-between">
                      Initial Test
                      <span className="text-cyan-500/50">dKH</span>
                    </label>
                    <input 
                      type="number" 
                      step="0.1"
                      value={test1}
                      onChange={(e) => setTest1(e.target.value)}
                      placeholder="e.g. 8.5"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-500/50 transition-colors font-mono text-base"
                    />
                  </div>

                  {/* Test 2 */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-zinc-400 uppercase font-semibold tracking-wider flex justify-between">
                      Following Test
                      <span className="text-cyan-500/50">dKH</span>
                    </label>
                    <input 
                      type="number" 
                      step="0.1"
                      value={test2}
                      onChange={(e) => setTest2(e.target.value)}
                      placeholder="e.g. 8.1"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-500/50 transition-colors font-mono text-base"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  {/* Days */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-zinc-400 uppercase font-semibold tracking-wider flex justify-between">
                      Days Between
                      <span className="text-cyan-500/50">1-30</span>
                    </label>
                    <div className="relative">
                      <input 
                        type="number" 
                        min="1"
                        max="30"
                        value={days}
                        onChange={(e) => setDays(e.target.value)}
                        placeholder="e.g. 7"
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-500/50 transition-colors font-mono text-base"
                      />
                    </div>
                  </div>

                  {/* Aquarium Volume */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] text-zinc-400 uppercase font-semibold tracking-wider flex justify-between">
                      Tank Volume (Optional)
                      <span className="text-cyan-500/50">Litres</span>
                    </label>
                    <div className="relative">
                      <input 
                        type="number" 
                        value={volume}
                        onChange={(e) => setVolume(e.target.value)}
                        placeholder="100"
                        className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-500/50 transition-colors font-mono text-base"
                      />
                    </div>
                  </div>
                </div>

                {/* Target */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-zinc-400 uppercase font-semibold tracking-wider flex justify-between">
                    Desired Target (Optional)
                    <span className="text-cyan-500/50">dKH</span>
                  </label>
                  <div className="relative">
                    <input 
                      type="number" 
                      step="0.1"
                      value={targetDkh}
                      onChange={(e) => setTargetDkh(e.target.value)}
                      placeholder="e.g. 8.0"
                      className="w-full bg-black/40 border border-white/10 rounded-xl px-3 py-2.5 focus:outline-none focus:border-cyan-500/50 transition-colors font-mono text-base"
                    />
                    <Target className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-600 opacity-50" size={16} />
                  </div>
                </div>

                <div className="pt-2 flex gap-3">
                  <button 
                    onClick={calculate}
                    className="flex-1 bg-cyan-500 hover:bg-cyan-400 text-black font-bold py-3.5 rounded-xl transition-all flex items-center justify-center gap-2 group shadow-lg shadow-cyan-500/20 active:scale-95 text-sm"
                  >
                    CALCULATE
                    <ChevronRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </button>
                  <button 
                    onClick={reset}
                    className="w-12 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl flex items-center justify-center transition-colors active:scale-95"
                  >
                    <RefreshCw size={18} className="text-zinc-400" />
                  </button>
                </div>
              </div>
            </div>

            {/* Info Card */}
            <div className="bg-cyan-500/5 border border-cyan-500/10 rounded-2xl p-4 flex gap-4">
              <Info className="text-cyan-400 shrink-0" size={20} />
              <p className="text-xs text-zinc-400 leading-relaxed">
                Calculation based on <span className="text-white font-mono">1ml</span> per <span className="text-white font-mono">100L</span> to raise dKH by <span className="text-white font-mono">0.050</span>. Results are automatically adjusted for your tank's volume.
              </p>
            </div>
          </section>

          {/* Results Section */}
          <section className="lg:col-span-7" ref={resultsRef}>
            <AnimatePresence mode="wait">
              {!result ? (
                <motion.div 
                  key="empty"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="h-full min-h-[400px] border-2 border-dashed border-white/5 rounded-3xl flex flex-col items-center justify-center text-zinc-600 p-8 text-center"
                >
                  <Droplets size={48} className="mb-4 opacity-20" />
                  <p className="text-sm font-mono uppercase tracking-widest">Waiting for input data...</p>
                  <p className="text-xs mt-2 max-w-[200px]">Enter your test results to calculate daily maintenance and correction doses.</p>
                </motion.div>
              ) : (
                <motion.div 
                  key="result"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-6"
                >
                  {/* Main Dose Card */}
                  <div className="bg-[#151619] border border-cyan-500/30 rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                    <div className="absolute -right-8 -top-8 w-32 h-32 bg-cyan-500/10 blur-3xl rounded-full" />
                    
                    <div className="flex justify-between items-start mb-8">
                      <div>
                        <h3 className="text-xs font-mono text-cyan-400 uppercase tracking-widest mb-1">Daily Maintenance Dose</h3>
                        <p className="text-zinc-500 text-[10px] uppercase">To maintain current stability</p>
                      </div>
                      <div className="px-3 py-1 bg-cyan-500/10 border border-cyan-500/20 rounded-full">
                        <span className="text-[10px] font-mono text-cyan-400 uppercase">Recommended</span>
                      </div>
                    </div>

                    <div className="flex items-baseline gap-2 sm:gap-3 mb-8 flex-wrap">
                      <span className="text-5xl sm:text-7xl font-bold tracking-tighter text-white">
                        {result.maintenanceDose.toFixed(1)}
                      </span>
                      <span className="text-lg sm:text-2xl font-mono text-cyan-400">ml/day</span>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-black/30 rounded-2xl p-4 border border-white/5">
                        <p className="text-[10px] text-zinc-500 uppercase mb-1">Daily Drop</p>
                        <p className="text-xl font-mono text-white">{result.dailyDrop.toFixed(3)} <span className="text-xs text-zinc-500">dKH</span></p>
                      </div>
                      <div className="bg-black/30 rounded-2xl p-4 border border-white/5">
                        <p className="text-[10px] text-zinc-500 uppercase mb-1">Total Period Drop</p>
                        <p className="text-xl font-mono text-white">{result.totalDrop.toFixed(2)} <span className="text-xs text-zinc-500">dKH</span></p>
                      </div>
                    </div>
                  </div>

                  {/* Correction Card */}
                  {result.correctionDose !== null && (
                    <div className="bg-[#151619] border border-white/5 rounded-3xl p-8 shadow-xl">
                      <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xs font-mono text-zinc-400 uppercase tracking-widest">One-Time Correction</h3>
                        <Info size={14} className="text-zinc-600" />
                      </div>

                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-3xl font-bold text-white">
                            {result.correctionDose.toFixed(1)} <span className="text-sm font-mono text-zinc-500">ml</span>
                          </p>
                          <p className="text-[10px] text-zinc-500 uppercase mt-1">
                            To reach target of {targetDkh} dKH
                          </p>
                        </div>
                        <div className="text-right">
                          <div className={`text-[10px] font-mono uppercase px-2 py-1 rounded ${result.correctionDose > 0 ? 'text-orange-400 bg-orange-400/10' : 'text-green-400 bg-green-400/10'}`}>
                            {result.correctionDose > 0 ? 'Increase Required' : 'Decrease Required'}
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Summary Note */}
                  <div className="bg-zinc-900/50 border border-white/5 rounded-2xl p-6">
                    <h4 className="text-[10px] font-mono text-zinc-500 uppercase mb-3">Dosing Protocol</h4>
                    <ul className="space-y-3">
                      <li className="flex gap-3 text-xs text-zinc-400">
                        <div className="w-1 h-1 rounded-full bg-cyan-500 mt-1.5 shrink-0" />
                        Add the <span className="text-white">Maintenance Dose</span> to your daily dosing schedule.
                      </li>
                      {result.correctionDose !== null && (
                        <li className="flex gap-3 text-xs text-zinc-400">
                          <div className="w-1 h-1 rounded-full bg-cyan-500 mt-1.5 shrink-0" />
                          The <span className="text-white">Correction Dose</span> should be administered slowly over 24-48 hours if it is a significant amount.
                        </li>
                      )}
                      <li className="flex gap-3 text-xs text-zinc-400">
                        <div className="w-1 h-1 rounded-full bg-cyan-500 mt-1.5 shrink-0" />
                        Re-test in 7 days to verify stability.
                      </li>
                    </ul>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </section>
        </main>

        <footer className="mt-16 pt-8 border-t border-white/5 text-center">
          <p className="text-[10px] font-mono text-zinc-600 uppercase tracking-[0.2em]">
            Precision Reef Chemistry Tool &copy; 2024
          </p>
        </footer>
      </div>
    </div>
  );
}
