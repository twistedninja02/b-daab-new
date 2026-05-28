import React, { useState, useEffect } from "react";
import { LineChart, ArrowRight, Percent, Check, HelpCircle, Activity, Info, RefreshCw } from "lucide-react";

export default function SystemEvaluator() {
  const [refText, setRefText] = useState("D-79883 Invoice Globex Corp");
  const [hypText, setHypText] = useState("D-79883 lnvoice Globex Core");

  const [cer, setCer] = useState(0);
  const [wer, setWer] = useState(0);

  // Levenshtein Matrix state
  const [matrix, setMatrix] = useState<number[][]>([]);
  const [refChars, setRefChars] = useState<string[]>([]);
  const [hypChars, setHypChars] = useState<string[]>([]);

  const presets = [
    {
      label: "Invoice Sample",
      ref: "D-79883 Invoice Globex Corp Total: $14,520.00",
      hyp: "D-79883 lnvoice Globex Core Toatal: $14,520.00"
    },
    {
      label: "Receipt Sample",
      ref: "QUICK-BITE DINER Store #42099",
      hyp: "QULCK-BlTE DiNER S0re #42099"
    },
    {
      label: "Statement Sample",
      ref: "Period: Q1 2026 Account: xxxx-8923-01",
      hyp: "Perod: Q1 2026 Accont: xxxx8923-01"
    }
  ];

  const applyPreset = (ref: string, hyp: string) => {
    setRefText(ref);
    setHypText(hyp);
  };

  // Recompute character matrices in real-time
  useEffect(() => {
    const ref = refText.trim() || "";
    const hyp = hypText.trim() || "";

    const rChars = Array.from(ref);
    const hChars = Array.from(hyp);
    setRefChars(rChars);
    setHypChars(hChars);

    const m = rChars.length;
    const n = hChars.length;

    // Create matrix and seed grid coordinate
    const d: number[][] = Array(m + 1).fill(0).map(() => Array(n + 1).fill(0));

    for (let i = 0; i <= m; i++) d[i][0] = i;
    for (let j = 0; j <= n; j++) d[0][j] = j;

    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        if (rChars[i - 1] === hChars[j - 1]) {
          d[i][j] = d[i - 1][j - 1]; // Match
        } else {
          d[i][j] = Math.min(
            d[i - 1][j - 1] + 1, // Substitution
            d[i][j - 1] + 1,     // Insertion
            d[i - 1][j] + 1      // Deletion
          );
        }
      }
    }

    setMatrix(d);

    // CER Distance
    const rawDistance = m > 0 || n > 0 ? d[m][n] : 0;
    const calcCer = m > 0 ? rawDistance / m : 0;
    setCer(Math.min(1.0, calcCer));

    // Simple Word Error Rate estimate
    const rWords = ref.split(/\s+/).filter(Boolean);
    const hWords = hyp.split(/\s+/).filter(Boolean);
    
    // Levenshtein on words
    const wm = rWords.length;
    const wn = hWords.length;
    const wd: number[][] = Array(wm + 1).fill(0).map(() => Array(wn + 1).fill(0));
    for (let i = 0; i <= wm; i++) wd[i][0] = i;
    for (let j = 0; j <= wn; j++) wd[0][j] = j;

    for (let i = 1; i <= wm; i++) {
      for (let j = 1; j <= wn; j++) {
        if (rWords[i - 1].toLowerCase() === hWords[j - 1].toLowerCase()) {
          wd[i][j] = wd[i - 1][j - 1];
        } else {
          wd[i][j] = Math.min(
            wd[i - 1][j - 1] + 1,
            wd[i][j - 1] + 1,
            wd[i - 1][j] + 1
          );
        }
      }
    }

    const calcWer = wm > 0 ? wd[wm][wn] / wm : 0;
    setWer(Math.min(1.0, calcWer));

  }, [refText, hypText]);

  // Visualizing the edit distance metrics comparison values
  const cerPct = (cer * 100).toFixed(1);
  const werPct = (wer * 100).toFixed(1);
  const accuracyPct = ((1 - cer) * 100).toFixed(1);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8" id="system-evaluator-root">
      
      {/* Interactive inputs details */}
      <div className="lg:col-span-5 space-y-6" id="evaluator-parameters">
        
        {/* Preset inputs list */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5" id="preset-eval-pairs">
          <span className="text-[10px] bg-slate-900 border border-slate-800 px-2 py-0.5 rounded text-slate-500 font-mono text-center block mb-4">
            TEST DEEP ALIGNMENT PAIRS
          </span>

          <div className="flex flex-col gap-2.5">
            {presets.map((p, idx) => (
              <button
                key={idx}
                onClick={() => applyPreset(p.ref, p.hyp)}
                className="w-full text-left bg-slate-900 hover:bg-slate-850 border border-slate-800 p-3 rounded-lg text-xs transition-colors flex items-center justify-between cursor-pointer"
                id={`preset-eval-${idx}`}
              >
                <span className="text-white font-bold">{p.label}</span>
                <span className="text-slate-500 font-mono text-[10px] flex items-center gap-1">
                  Load <ArrowRight className="w-3 h-3 text-slate-400" />
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Inputs panel */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4" id="realtime-metrics-editor">
          <div>
            <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-1">
              Reference String (Perfect Ground Truth)
            </label>
            <textarea
              value={refText}
              onChange={(e) => setRefText(e.target.value)}
              placeholder="Ground truth reference..."
              className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs font-mono focus:border-slate-650 focus:outline-none min-h-[60px]"
              id="ref-string-textarea"
            />
          </div>

          <div>
            <label className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-1">
              Hypothesis String (OCR Output Stream)
            </label>
            <textarea
              value={hypText}
              onChange={(e) => setHypText(e.target.value)}
              placeholder="Engine output to compare..."
              className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs font-mono focus:border-slate-650 focus:outline-none min-h-[60px]"
              id="hyp-string-textarea"
            />
          </div>

          <div className="border-t border-slate-900 pt-3 flex items-start gap-2 text-[11px] text-slate-550 leading-relaxed">
            <Info className="w-4 h-4 text-slate-500 flex-shrink-0 mt-0.5" />
            <span>
              Distance matrix dynamically checks substitutions, deletions, and insertions inside a custom DP array table layout.
            </span>
          </div>
        </div>

        {/* Comparative graphs dashboard */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-4" id="reliability-averages">
          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-500">Benchmark Reliability Averages</span>
          
          <div className="space-y-3">
            <div>
              <div className="flex justify-between items-center text-xs mb-1 font-mono">
                <span className="text-slate-400">EasyOCR Peak Accuracy</span>
                <span className="text-white font-bold">98.5%</span>
              </div>
              <div className="h-1 bg-slate-900 rounded-full overflow-hidden">
                <div className="h-full bg-emerald-500" style={{ width: "98.5%" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center text-xs mb-1 font-mono">
                <span className="text-slate-400">Pytesseract Output Accuracy</span>
                <span className="text-white font-bold">94.2%</span>
              </div>
              <div className="h-1 bg-slate-900 rounded-full overflow-hidden">
                <div className="h-full bg-amber-500" style={{ width: "94.2%" }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between items-center text-xs mb-1 font-mono">
                <span className="text-slate-400">Google Cloud Vision</span>
                <span className="text-white font-bold">99.1%</span>
              </div>
              <div className="h-1 bg-slate-900 rounded-full overflow-hidden">
                <div className="h-full bg-blue-500" style={{ width: "99.1%" }} />
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Dynamic Programming Array matrix (7 Cols) */}
      <div className="lg:col-span-7 flex flex-col gap-6" id="evaluator-arrays-panel">
        
        {/* Metric output Cards */}
        <div className="grid grid-cols-3 gap-4" id="evaluation-totals">
          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
            <span className="text-[9px] uppercase tracking-wider text-slate-500 block mb-1">CHARACTER ERROR (CER)</span>
            <div>
              <span className="text-3xl font-extrabold text-white tracking-tighter" id="metric-cer-score">{cerPct}%</span>
              <span className="text-[9px] text-slate-500 uppercase font-mono block mt-1">Lower is better</span>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 flex flex-col justify-between">
            <span className="text-[9px] uppercase tracking-wider text-slate-500 block mb-1">WORD ERROR (WER)</span>
            <div>
              <span className="text-3xl font-extrabold text-white tracking-tighter" id="metric-wer-score">{werPct}%</span>
              <span className="text-[9px] text-slate-500 uppercase font-mono block mt-1">Split tokens error</span>
            </div>
          </div>

          <div className="bg-slate-950 border border-slate-850 rounded-xl p-4 flex flex-col justify-between">
            <span className="text-[9px] uppercase tracking-wider text-slate-500 block mb-1">ACCURACY INDEX</span>
            <div>
              <span className="text-3xl font-extrabold text-emerald-400 tracking-tighter">{accuracyPct}%</span>
              <span className="text-[9px] text-slate-500 uppercase font-mono block mt-1">Geometric reliability</span>
            </div>
          </div>
        </div>

        {/* Matrix array grid viewport with scroll restraints */}
        <div className="bg-[#0b0c10] border border-slate-800 rounded-2xl p-5 flex flex-col overflow-hidden max-h-[460px]" id="matrix-dp-sheet">
          <div className="flex items-center justify-between border-b border-slate-900 pb-3 mb-4">
            <div>
              <span className="text-xs font-bold text-white block">Interactive Levenshtein Distance Matrix</span>
              <span className="text-[10px] text-slate-500 block">Dynamic programming cells tracking character shift operations.</span>
            </div>
            <span className="bg-slate-950 border border-slate-900 px-2 py-0.5 text-[9px] text-slate-500 rounded font-mono uppercase">
              {refText.length} × {hypText.length} Grid
            </span>
          </div>

          {/* Render table cells */}
          <div className="flex-1 overflow-auto rounded-lg border border-slate-900 bg-slate-950/60 p-2 text-[10px] font-mono scrollbar-thin" id="matrix-scroll-wrapper">
            {matrix.length > 0 ? (
              <table className="border-collapse mx-auto">
                <thead>
                  <tr>
                    {/* Header empty pad corner */}
                    <th className="w-8 h-8 text-slate-650 font-bold border-r border-b border-slate-900 text-center select-none">Ø</th>
                    <th className="w-8 h-8 text-slate-650 font-bold border-r border-b border-slate-900 text-center select-none">Ø</th>
                    {hypChars.map((char, idx) => (
                      <th
                        key={idx}
                        className="w-8 h-8 text-slate-400 font-bold border-b border-r border-slate-900 text-center select-none bg-slate-900/10"
                      >
                        {char === " " ? "␣" : char}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {/* Row indices */}
                  {matrix.map((row, i) => (
                    <tr key={i}>
                      {/* Row Label header */}
                      <td className="w-8 h-8 text-slate-650 font-bold border-r border-slate-900 bg-slate-900/10 text-center select-none">
                        {i === 0 ? "Ø" : (refChars[i - 1] === " " ? "␣" : refChars[i - 1])}
                      </td>
                      {row.map((val, j) => {
                        const isPrimaryCorner = i === matrix.length - 1 && j === row.length - 1;
                        let cellClass = "text-slate-500 border-r border-b border-slate-900";
                        if (isPrimaryCorner) {
                          cellClass = "text-emerald-400 bg-emerald-950/30 font-bold border-r border-b border-emerald-900/30";
                        } else if (i === j) {
                          cellClass = "text-slate-350 bg-slate-900/30 border-r border-b border-slate-900";
                        }

                        return (
                          <td
                            key={j}
                            className={`w-8 h-8 text-center transition-all ${cellClass}`}
                            title={`d[${i}, ${j}] = ${val}`}
                          >
                            {val}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <div className="text-center py-10 italic text-slate-600 font-mono">
                Provide Reference text strings above to seed edit matrix array.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}
