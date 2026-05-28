import React, { useState, useEffect, useRef } from "react";
import { Terminal, Play, RotateCcw, HelpCircle, Check, TerminalSquare } from "lucide-react";
import { TerminalLine } from "../types";

interface TerminalPanelProps {
  onRunCustomCommand?: (cmd: string) => void;
  terminalLines: TerminalLine[];
  onClearTerminal: () => void;
  onSelectPresetsCommand: (cmd: string) => void;
}

export default function TerminalPanel({
  onRunCustomCommand,
  terminalLines,
  onClearTerminal,
  onSelectPresetsCommand
}: TerminalPanelProps) {
  const [inputValue, setInputValue] = useState("");
  const endOfOutputRef = useRef<HTMLDivElement | null>(null);

  const commandShortcuts = [
    { label: "Streamlit UI", cmd: "streamlit run app.py", desc: "Launches visual playground" },
    { label: "Evaluate CER/WER", cmd: "python eval/vision_metrics.py", desc: "Run edit distance metrics" },
    { label: "Build Docker", cmd: "docker-compose up -d", desc: "Spin up pipeline container" },
    { label: "Install Deps", cmd: "pip install -r requirements.txt", desc: "Resolve python setup package" },
    { label: "File Tree", cmd: "tree .", desc: "List virtual structure" }
  ];

  useEffect(() => {
    endOfOutputRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [terminalLines]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = inputValue.trim();
    if (!trimmed) return;
    if (onRunCustomCommand) {
      onRunCustomCommand(trimmed);
    }
    setInputValue("");
  };

  return (
    <div className="bg-slate-950 text-emerald-400 font-mono text-xs rounded-xl border border-slate-800 shadow-2xl flex flex-col h-full overflow-hidden" id="terminal-panel-container">
      {/* Terminal Title Bar */}
      <div className="bg-slate-900 px-4 py-2 border-b border-slate-800 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-500" />
          <span className="font-bold text-slate-300">b-daab Virtual Terminal</span>
          <div className="flex gap-1.5 ml-2">
            <span className="w-2.5 h-2.5 rounded-full bg-red-500/80 inline-block"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-yellow-500/80 inline-block"></span>
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80 inline-block"></span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={onClearTerminal}
            className="text-slate-400 hover:text-white transition-colors p-1 rounded hover:bg-slate-800"
            title="Clear terminal buffer"
            id="clear-logs-btn"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Shortcuts bar */}
      <div className="bg-slate-900/40 px-3 py-2 border-b border-slate-800 flex flex-wrap gap-2 items-center">
        <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">Quick Diagnostics:</span>
        {commandShortcuts.map((shortcut) => (
          <button
            key={shortcut.cmd}
            onClick={() => onSelectPresetsCommand(shortcut.cmd)}
            className="bg-slate-950 hover:bg-emerald-950 hover:text-emerald-300 text-[10px] text-slate-300 border border-slate-800 hover:border-emerald-800 transition-all px-2 py-1 rounded flex items-center gap-1 cursor-pointer"
            title={shortcut.desc}
            id={`shortcut-${shortcut.label.toLowerCase().replace(/\s+/g, '-')}`}
          >
            <Play className="w-2.5 h-2.5 text-emerald-500" />
            {shortcut.label}
          </button>
        ))}
      </div>

      {/* Terminal Output Log Area */}
      <div className="flex-1 p-4 overflow-y-auto space-y-2 h-[220px] scrollbar-thin scrollbar-thumb-slate-800" id="terminal-logs-screen">
        {terminalLines.map((line) => {
          let textStyle = "text-slate-300";
          if (line.type === "input") textStyle = "text-emerald-300 font-bold";
          if (line.type === "error") textStyle = "text-rose-400 font-medium";
          if (line.type === "system") textStyle = "text-blue-400";
          
          return (
            <div key={line.id} className="leading-relaxed whitespace-pre-wrap">
              {line.type === "input" && (
                <span className="text-slate-500 mr-2">bdaab-sdk@workspace:~$</span>
              )}
              <span className={textStyle}>{line.text}</span>
            </div>
          );
        })}
        <div ref={endOfOutputRef} />
      </div>

      {/* Terminal Input Block */}
      <form onSubmit={handleSubmit} className="border-t border-slate-800 bg-slate-905 flex items-center px-3 py-2">
        <span className="text-slate-500 mr-2 select-none">~$</span>
        <input
          type="text"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          placeholder="Type a python command or trigger quick diagnostics above..."
          className="flex-1 bg-transparent text-emerald-300 focus:outline-none placeholder-slate-600 font-mono text-xs"
          id="terminal-command-input"
        />
        <button
          type="submit"
          className="text-emerald-500 hover:text-emerald-400 ml-2"
          id="submit-command-btn"
        >
          <TerminalSquare className="w-4 h-4" />
        </button>
      </form>
    </div>
  );
}
