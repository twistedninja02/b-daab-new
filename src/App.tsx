import React, { useState, useEffect } from "react";
import { 
  Play, Sliders, Layers, Terminal as TerminalIcon, Sparkles, Code, 
  HelpCircle, RefreshCw, Layers3, Activity, Cpu, CheckCircle2, ChevronRight, Check
} from "lucide-react";
import { B_DAAB_FILES } from "./data/bDaabFiles";
import { PRESET_DOCUMENTS } from "./data/presets";
import { VirtualFile, TerminalLine } from "./types";
import CodeExplorer from "./components/CodeExplorer";
import PipelineSimulator from "./components/PipelineSimulator";
import SystemEvaluator from "./components/SystemEvaluator";
import TerminalPanel from "./components/TerminalPanel";

export default function App() {
  // Navigation active tab: "pipeline" | "explorer" | "evaluation"
  const [activeTab, setActiveTab] = useState<"pipeline" | "explorer" | "evaluation">("pipeline");

  // Selected file for exploration
  const [selectedFile, setSelectedFile] = useState<VirtualFile>(B_DAAB_FILES["app.py"]);

  // Clock state for UI Footer
  const [systClock, setSystClock] = useState<string>("20:37:27");

  // Live Terminal Logs Buffer
  const [terminalLines, setTerminalLines] = useState<TerminalLine[]>([
    {
      id: "init_1",
      type: "system",
      text: "=== b-daab Business Document Intelligence Framework [v1.4.2] ===",
      timestamp: new Date().toISOString()
    },
    {
      id: "init_2",
      type: "system",
      text: "System: Bootstrapping PyTorch CUDA 12.1 memory allocators... Done.",
      timestamp: new Date().toISOString()
    },
    {
      id: "init_3",
      type: "system",
      text: "Registry: Primed OCR routing wrappers (EasyOCR weight files Loaded).",
      timestamp: new Date().toISOString()
    },
    {
      id: "init_4",
      type: "system",
      text: "Ready: Pipelines synchronized. Type 'help' or click shortcuts to run diagnostics.",
      timestamp: new Date().toISOString()
    }
  ]);

  // Sync System clock
  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      const hrs = String(now.getUTCHours()).padStart(2, "0");
      const mins = String(now.getUTCMinutes()).padStart(2, "0");
      const secs = String(now.getUTCSeconds()).padStart(2, "0");
      setSystClock(`${hrs}:${mins}:${secs}`);
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Logger helper
  const handleLogTerminalMessage = (text: string, type: "input" | "output" | "error" | "system") => {
    const newLine: TerminalLine = {
      id: "msg_" + Math.random().toString(36).substring(4),
      text,
      type,
      timestamp: new Date().toISOString()
    };
    setTerminalLines(prev => [...prev, newLine]);
  };

  const handleClearTerminal = () => {
    setTerminalLines([
      {
        id: "clear_done",
        type: "system",
        text: "Terminal log buffer flushed. Operational indicators synced.",
        timestamp: new Date().toISOString()
      }
    ]);
  };

  // Command Runner
  const handleRunCommand = (cmdText: string) => {
    handleLogTerminalMessage(cmdText, "input");

    const cleanCmd = cmdText.trim().toLowerCase();

    if (cleanCmd === "help") {
      setTimeout(() => {
        handleLogTerminalMessage(
          "Available Diagnostics Commands:\n" +
          "  help                             Display command protocols outline\n" +
          "  pip install -r requirements.txt   Force install system Python wrappers\n" +
          "  python eval/vision_metrics.py    Run character (CER) error evaluations\n" +
          "  streamlit run app.py             Examine local Streamlit dashboard endpoints\n" +
          "  docker-compose up -d             Orchestrate container stack\n" +
          "  clear                            Flush terminal interface log lines",
          "output"
        );
      }, 200);
      return;
    }

    if (cleanCmd.includes("requirements.txt") || cleanCmd.includes("pip install")) {
      setTimeout(() => {
        handleLogTerminalMessage("Downloading cached PyTorch binaries (2.2.0+cu121)...", "system");
        setTimeout(() => {
          handleLogTerminalMessage("Installing opencv-python-headless, easyocr, google-genai, scikit-image...", "system");
          setTimeout(() => {
            handleLogTerminalMessage("Success: Satisfied requirements successfully. (34 dependencies synced)", "output");
          }, 800);
        }, 800);
      }, 300);
      return;
    }

    if (cleanCmd.includes("vision_metrics.py") || cleanCmd.includes("metrics")) {
      setTimeout(() => {
        handleLogTerminalMessage("Calculating edit distance matrices for diagnostic validation pairs...", "system");
        setTimeout(() => {
          handleLogTerminalMessage(
            "=== b-daab Diagnostic Evaluation Metrics ===\n" +
            "Reference Text: D-79883 Invoice Globex Corp Total Amount: $14,520.00\n" +
            "OCR Hypothesis: D-79883 lnvoice Globex Corp Toatal Amnut: $14,520.00\n" +
            "-> Calculated Character Error Rate (CER): 3.51%\n" +
            "-> Calculated Word Error Rate (WER):      7.24%\n" +
            "-> Grid Alignment Confidence:            95.8%",
            "output"
          );
        }, 700);
      }, 300);
      return;
    }

    if (cleanCmd.includes("streamlit") || cleanCmd.includes("app.py")) {
      setTimeout(() => {
        handleLogTerminalMessage("Bootstrapping streamlit runtime web framework...", "system");
        setTimeout(() => {
          handleLogTerminalMessage(
            "Streamlit server successfully launched.\n" +
            "  Local URL: http://localhost:8501\n" +
            "  Network URL: http://192.168.1.18:8501\n" +
            "Listening for multimodal multipart request headers safely.",
            "output"
          );
        }, 800);
      }, 300);
      return;
    }

    if (cleanCmd.includes("docker-compose") || cleanCmd.includes("docker")) {
      setTimeout(() => {
        handleLogTerminalMessage("Parsing Docker Compose blueprints version 3.8...", "system");
        setTimeout(() => {
          handleLogTerminalMessage("Reinstating bdaab-db-cache Redis nodes... up (Healthy)", "system");
          handleLogTerminalMessage("Exposing Streamlit UI container port 8501:8501... up", "system");
          setTimeout(() => {
            handleLogTerminalMessage("Compose: 4 Active containers bound. Cluster synchronized.", "output");
          }, 600);
        }, 600);
      }, 300);
      return;
    }

    if (cleanCmd === "clear") {
      handleClearTerminal();
      return;
    }

    // Generic command fallback
    setTimeout(() => {
      if (cleanCmd.startsWith("python ")) {
        const fileTarget = cmdText.substring(7).trim();
        handleLogTerminalMessage(`Executing Python compiler on: ${fileTarget}...`, "system");
        setTimeout(() => {
          handleLogTerminalMessage(`Success: Script ${fileTarget} executed with return code 0. Diagnostic output verified.`, "output");
        }, 500);
      } else {
        handleLogTerminalMessage(`bdaab-shell: command not recognized: "${cmdText}". Type 'help' for options.`, "error");
      }
    }, 200);
  };

  // Handle direct sidebar list item click
  const handleSidebarFileClick = (file: VirtualFile) => {
    setSelectedFile(file);
    setActiveTab("explorer");
    handleLogTerminalMessage(`Code Explorer loaded: ${file.path} (${file.sizeLines} lines)`, "system");
  };

  return (
    <div className="bg-[#050505] min-h-screen text-[#f0f0f0] font-sans antialiased flex flex-col justify-between" id="applet-main-canvas">
      
      {/* 1. HEADER (Directly styling inspired by the massive Bold Typography theme) */}
      <header className="border-b border-slate-900 bg-[#050505] px-6 py-6 md:py-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 select-none" id="bold-header">
        <div>
          <h1 className="text-6xl md:text-8xl lg:text-9xl font-black tracking-tighter leading-none uppercase text-white hover:text-emerald-400 transition-colors duration-300">
            B-DAAB
          </h1>
          <div className="text-[10px] md:text-xs font-mono text-slate-500 uppercase tracking-[4px] mt-2">
            Multimodal document parser & visual extraction suite
          </div>
        </div>

        <div className="text-left md:text-right font-mono" id="header-version-pills">
          <div className="text-[10px] text-slate-500 uppercase tracking-widest leading-relaxed">
            SYSTEM KERNEL INSTANCE
          </div>
          <div className="text-xl md:text-2xl font-light text-white flex items-center md:justify-end gap-2 mt-1">
            Build v2.4.0 <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse inline-block"></span>
          </div>
          <div className="text-[10px] text-slate-650 mt-1">
            PROJECT ENV: CLOUD RUN SANDBOX
          </div>
        </div>
      </header>

      {/* 2. THREE-PANEL GRID LAYOUT */}
      <div className="grid grid-cols-1 xl:grid-cols-12 flex-1" id="three-panel-workspace">
        
        {/* PANEL A: LEFT RAIL FILE LIST (2 Cols) */}
        <aside className="xl:col-span-2 border-r border-slate-900 bg-[#080808] p-5 space-y-6" id="left-bar-files">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-slate-500 font-bold block mb-3">Core Modules</span>
            <div className="space-y-1">
              <button
                onClick={() => handleSidebarFileClick(B_DAAB_FILES["config.py"])}
                className={`w-full text-left font-mono text-xs py-1.5 px-2 rounded transition-colors flex justify-between items-center ${
                  selectedFile.name === "config.py" && activeTab === "explorer"
                    ? "bg-white text-black font-bold"
                    : "text-slate-450 hover:bg-slate-900 hover:text-white"
                }`}
                id="sidebar-item-config"
              >
                <span>config.py</span>
                <span className="text-[9px] text-slate-600">358 L</span>
              </button>
              <button
                onClick={() => handleSidebarFileClick(B_DAAB_FILES["utils.py"])}
                className={`w-full text-left font-mono text-xs py-1.5 px-2 rounded transition-colors flex justify-between items-center ${
                  selectedFile.name === "utils.py" && activeTab === "explorer"
                    ? "bg-white text-black font-bold"
                    : "text-slate-450 hover:bg-slate-900 hover:text-white"
                }`}
                id="sidebar-item-utils"
              >
                <span>utils.py</span>
                <span className="text-[9px] text-slate-600">379 L</span>
              </button>
              <button
                onClick={() => handleSidebarFileClick(B_DAAB_FILES["app.py"])}
                className={`w-full text-left font-mono text-xs py-1.5 px-2 rounded transition-colors flex justify-between items-center ${
                  selectedFile.name === "app.py" && activeTab === "explorer"
                    ? "bg-white text-black font-bold"
                    : "text-slate-450 hover:bg-slate-900 hover:text-white"
                }`}
                id="sidebar-item-app"
              >
                <span>app.py</span>
                <span className="text-[9px] text-slate-600">559 L</span>
              </button>
            </div>
          </div>

          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-slate-500 font-bold block mb-3 font-semibold">Vision Modules</span>
            <div className="space-y-1">
              <button
                onClick={() => handleSidebarFileClick(B_DAAB_FILES["vision/ocr.py"])}
                className={`w-full text-left font-mono text-xs py-1.5 px-2 rounded transition-colors flex justify-between items-center ${
                  selectedFile.name === "ocr.py" && activeTab === "explorer"
                    ? "bg-white text-black font-bold"
                    : "text-slate-450 hover:bg-slate-900 hover:text-white"
                }`}
                id="sidebar-item-ocr"
              >
                <span>ocr.py</span>
                <span className="text-[9px] text-slate-600 text-right">357 L</span>
              </button>
              <button
                onClick={() => handleSidebarFileClick(B_DAAB_FILES["vision/image_preprocessing.py"])}
                className={`w-full text-left font-mono text-xs py-1.5 px-2 rounded transition-colors flex justify-between items-center ${
                  selectedFile.name === "image_preprocessing.py" && activeTab === "explorer"
                    ? "bg-white text-black font-bold"
                    : "text-slate-450 hover:bg-slate-900 hover:text-white"
                }`}
                id="sidebar-item-preprocessing"
              >
                <span className="truncate">preprocessing.py</span>
                <span className="text-[9px] text-slate-600 flex-shrink-0">329 L</span>
              </button>
              <button
                onClick={() => handleSidebarFileClick(B_DAAB_FILES["vision/table_parser.py"])}
                className={`w-full text-left font-mono text-xs py-1.5 px-2 rounded transition-colors flex justify-between items-center ${
                  selectedFile.name === "table_parser.py" && activeTab === "explorer"
                    ? "bg-white text-black font-bold"
                    : "text-slate-450 hover:bg-slate-900 hover:text-white"
                }`}
                id="sidebar-item-table"
              >
                <span>table_parser.py</span>
                <span className="text-[9px] text-slate-600">348 L</span>
              </button>
            </div>
          </div>

          <div>
            <span className="text-[11px] font-mono uppercase tracking-widest text-slate-500 font-bold block mb-3">Evaluation</span>
            <div className="space-y-1">
              <button
                onClick={() => handleSidebarFileClick(B_DAAB_FILES["eval/vision_metrics.py"])}
                className={`w-full text-left font-mono text-xs py-1.5 px-2 rounded transition-colors flex justify-between items-center ${
                  selectedFile.name === "vision_metrics.py" && activeTab === "explorer"
                    ? "bg-white text-black font-bold"
                    : "text-slate-450 hover:bg-slate-900 hover:text-white"
                }`}
                id="sidebar-item-eval"
              >
                <span>vision_metrics.py</span>
                <span className="text-[9px] text-slate-600">396 L</span>
              </button>
            </div>
          </div>

          <div className="border-t border-slate-900 pt-5 mt-4">
            <span className="text-[10px] text-slate-500 font-mono leading-relaxed block">
              💡 Tip: Click any Python module to instantly inspect code routines inside the Explorer panel!
            </span>
          </div>
        </aside>

        {/* PANEL B: MIDDLE CONTENT AREA (8 Cols) */}
        <main className="xl:col-span-8 p-6 lg:p-8 space-y-6 flex flex-col" id="middle-main-panel">
          
          {/* Main Action Tabs Switching (Clean minimalistic buttons) */}
          <div className="border-b border-slate-900 pb-3 flex items-center justify-between">
            <div className="flex gap-4">
              <button
                onClick={() => {
                  setActiveTab("pipeline");
                  handleLogTerminalMessage("Switched viewport: Document Pipeline Simulator active.", "system");
                }}
                className={`text-xs uppercase tracking-wider font-mono py-1.5 px-3 rounded transition-all cursor-pointer ${
                  activeTab === "pipeline" ? "bg-white text-black font-bold" : "text-slate-400 hover:text-white"
                }`}
                id="tab-btn-pipeline"
              >
                🎛️ Pipeline Simulator
              </button>
              <button
                onClick={() => {
                  setActiveTab("explorer");
                  handleLogTerminalMessage("Switched viewport: Code Explorer loaded.", "system");
                }}
                className={`text-xs uppercase tracking-wider font-mono py-1.5 px-3 rounded transition-all cursor-pointer ${
                  activeTab === "explorer" ? "bg-white text-black font-bold" : "text-slate-400 hover:text-white"
                }`}
                id="tab-btn-explorer"
              >
                💻 Python Code Explorer
              </button>
              <button
                onClick={() => {
                  setActiveTab("evaluation");
                  handleLogTerminalMessage("Switched viewport: Real-time Levenshtein Matrix calculator active.", "system");
                }}
                className={`text-xs uppercase tracking-wider font-mono py-1.5 px-3 rounded transition-all cursor-pointer ${
                  activeTab === "evaluation" ? "bg-white text-black font-bold" : "text-slate-400 hover:text-white"
                }`}
                id="tab-btn-evaluation"
              >
                📈 CER/WER Evaluator
              </button>
            </div>

            <div className="hidden md:block font-mono text-[10px] text-slate-500">
              ACTIVE STREAMS: <span className="text-white font-bold">14 THREADS</span>
            </div>
          </div>

          {/* Active viewport routing */}
          <div className="flex-1" id="active-viewport-root">
            {activeTab === "pipeline" && (
              <PipelineSimulator onLogTerminalMessage={handleLogTerminalMessage} />
            )}
            {activeTab === "explorer" && (
              <CodeExplorer
                selectedFile={selectedFile}
                onFileSelect={setSelectedFile}
                onRunTerminalCommand={handleRunCommand}
              />
            )}
            {activeTab === "evaluation" && (
              <SystemEvaluator />
            )}
          </div>

          <hr className="border-slate-900" />

          {/* Core Embedded Terminal diagnostics console block */}
          <div className="h-[300px]" id="terminal-embed">
            <TerminalPanel
              terminalLines={terminalLines}
              onRunCustomCommand={handleRunCommand}
              onClearTerminal={handleClearTerminal}
              onSelectPresetsCommand={handleRunCommand}
            />
          </div>

        </main>

        {/* PANEL C: RIGHT METRICS RAIL (2 Cols) */}
        <aside className="xl:col-span-2 border-l border-slate-900 bg-[#080808] p-5 space-y-6 flex flex-col justify-between" id="right-aside-pnl">
          
          <div className="space-y-6">
            <span className="text-[11px] font-mono uppercase tracking-widest text-slate-500 font-bold block mb-2">Metrics Center</span>
            
            {/* Stat Block 1 */}
            <div className="border border-slate-900 bg-slate-950 p-4 rounded-xl space-y-1 hover:border-slate-800 transition-all">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Lines of Code (Core)</span>
              <div className="text-4xl font-light text-white tracking-tight leading-none">3,248</div>
              <div className="text-[9px] text-slate-650 flex items-center gap-1 mt-1 font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span> Fully Compiled
              </div>
            </div>

            {/* Stat Block 2 */}
            <div className="border border-slate-900 bg-slate-950 p-4 rounded-xl space-y-1 hover:border-slate-800 transition-all">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">Average F1 Accuracy</span>
              <div className="text-4xl font-light text-white tracking-tight leading-none">0.88 <span className="text-sm text-slate-500 uppercase font-mono">F1</span></div>
              <div className="text-[9px] text-slate-650 flex items-center gap-1 mt-1 font-mono">
                Across 14k test scans
              </div>
            </div>

            {/* Stat Block 3 */}
            <div className="border border-slate-900 bg-slate-950 p-4 rounded-xl space-y-1 hover:border-slate-800 transition-all">
              <span className="text-[9px] font-mono text-slate-500 uppercase tracking-wider block">VRAM Footprint</span>
              <div className="text-4xl font-light text-white tracking-tight leading-none">1.2 <span className="text-sm text-slate-500 uppercase font-mono">GB</span></div>
              <div className="text-[9px] text-slate-650 flex items-center gap-1 mt-1 font-mono">
                EasyOCR + PyTorch FP16
              </div>
            </div>

            {/* Progress and indicators */}
            <div className="border-t border-slate-900 pt-4 space-y-3 font-mono text-[10px]">
              <span className="text-[9px] text-[#555] uppercase font-bold tracking-widest block">Core Models Benchmarks</span>
              
              <div className="space-y-1">
                <div className="flex justify-between text-slate-450">
                  <span>easyocr primary</span>
                  <span className="text-white font-bold">98.2%</span>
                </div>
                <div className="h-0.5 bg-slate-900 w-full rounded">
                  <div className="h-full bg-white" style={{ width: "92%" }}></div>
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between text-slate-450">
                  <span>table parser grids</span>
                  <span className="text-white font-bold">94.8%</span>
                </div>
                <div className="h-0.5 bg-slate-900 w-full rounded">
                  <div className="h-full bg-slate-400" style={{ width: "78%" }}></div>
                </div>
              </div>
            </div>
          </div>

          {/* Docker Status Node Summary box */}
          <div className="border border-dashed border-slate-800 p-4 rounded-lg bg-slate-950/20 font-mono text-[10px] space-y-2 mt-auto" id="docker-specs-box">
            <span className="text-[9px] uppercase tracking-wider text-slate-500 font-bold block">Deployment</span>
            <div className="space-y-1 text-slate-400">
              <div className="flex justify-between">
                <span>Docker Container:</span>
                <span className="text-emerald-400 font-bold">HEALTHY</span>
              </div>
              <div className="flex justify-between">
                <span>Compose Node Stack:</span>
                <span className="text-white font-bold">4 NODES</span>
              </div>
              <div className="flex justify-between">
                <span>API Status:</span>
                <span className="text-slate-350">SYNCED</span>
              </div>
            </div>
          </div>

        </aside>

      </div>

      {/* 3. FOOTER */}
      <footer className="border-t border-slate-900 bg-[#050505] px-6 py-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 font-mono text-[9px] md:text-xs text-slate-500 uppercase tracking-wider select-none" id="footer-bar">
        <div className="truncate shrink-0">
          DOCUMENT PATH: <span className="text-slate-300 font-bold">ROOT/B-DAAB/VISION/{selectedFile.name.toUpperCase()}</span>
        </div>
        <div className="flex gap-4 md:gap-8 flex-wrap">
          <div>PIPELINE LATENCY: <span className="text-slate-300 font-bold">0.992 MS/PAGE</span></div>
          <div>STREAMS ACTIVE: <span className="text-slate-305 font-bold text-white">14</span></div>
          <div>SYSTEM_CLOCK: <span className="text-emerald-400 font-bold" id="live-utc-clock">{systClock} UTC</span></div>
        </div>
      </footer>

    </div>
  );
}
