import React, { useState } from "react";
import { Copy, FileCode, Check, Send, Sparkles, BookOpen, Clock, Settings, Code, FileCode2 } from "lucide-react";
import { B_DAAB_FILES } from "../data/bDaabFiles";
import { VirtualFile } from "../types";

interface CodeExplorerProps {
  onFileSelect: (file: VirtualFile) => void;
  selectedFile: VirtualFile;
  onRunTerminalCommand: (cmd: string) => void;
}

export default function CodeExplorer({
  onFileSelect,
  selectedFile,
  onRunTerminalCommand
}: CodeExplorerProps) {
  const [chatInput, setChatInput] = useState("");
  const [copied, setCopied] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "architect"; content: string }>>([
    {
      role: "architect",
      content: "Hello! I am the Head Architect of **b-daab**. Here we coordinate preprocessing projection profiles, OCR text aggregation distance tolerances, and LLM mapping matrices. Highlight any module or ask me how table structure restoration coordinates work!"
    }
  ]);
  const [chatLoading, setChatLoading] = useState(false);

  // Group files by module category
  const categories = [
    {
      label: "🔧 Core System",
      files: ["config.py", "utils.py", "app.py", "requirements.txt"]
    },
    {
      label: "📊 Vision Module",
      files: ["vision/ocr.py", "vision/image_preprocessing.py", "vision/table_parser.py"]
    },
    {
      label: "🔀 Multimodal Pipeline",
      files: ["multimodal/pipeline.py", "multimodal/query_router.py"]
    },
    {
      label: "📈 Evaluation Module",
      files: ["eval/vision_metrics.py"]
    },
    {
      label: "🐳 Deployment Specs",
      files: ["Dockerfile", "docker-compose.yml"]
    },
    {
      label: "📚 Documentation",
      files: ["README.md", "QUICKSTART.md", "PROJECT_SUMMARY.md", "FILE_MANIFEST.md", "LICENSE"]
    }
  ];

  const handleCopyCode = () => {
    navigator.clipboard.writeText(selectedFile.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed || chatLoading) return;

    const newMsgs = [...chatMessages, { role: "user" as const, content: trimmed }];
    setChatMessages(newMsgs);
    setChatInput("");
    setChatLoading(true);

    try {
      const response = await fetch("/api/gemini/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMsgs,
          currentFile: selectedFile.name,
          currentFileContent: selectedFile.content.substring(0, 4000) // Keep within reasonable limits
        })
      });

      const data = await response.json();
      if (data.success) {
        setChatMessages(prev => [...prev, { role: "architect", content: data.response }]);
      } else {
        setChatMessages(prev => [...prev, { role: "architect", content: `Failed to receive answer: ${data.error || "Unknown server error."}` }]);
      }
    } catch (err: any) {
      setChatMessages(prev => [...prev, { role: "architect", content: `Error reaching terminal: ${err.message}` }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="code-explorer-workspace">
      {/* Sidebar File Tree */}
      <div className="lg:col-span-3 bg-slate-950 p-4 border border-slate-800 rounded-xl" id="file-tree-sidebar">
        <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-2">
          <span className="text-[10px] tracking-widest text-slate-500 font-bold uppercase">Workspace Files</span>
          <span className="bg-slate-900 border border-slate-800 px-1.5 py-0.5 rounded text-[10px] text-slate-400 font-mono">
            {Object.keys(B_DAAB_FILES).length} Nodes
          </span>
        </div>

        <div className="space-y-4 max-h-[580px] overflow-y-auto scrollbar-thin">
          {categories.map((cat, i) => (
            <div key={i} className="space-y-1">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">{cat.label}</span>
              <div className="space-y-0.5 pl-2">
                {cat.files.map((filePath) => {
                  const file = B_DAAB_FILES[filePath];
                  if (!file) return null;
                  const isActive = selectedFile.path === file.path;
                  return (
                    <button
                      key={filePath}
                      onClick={() => onFileSelect(file)}
                      className={`w-full text-left font-mono text-xs px-2.5 py-1.5 rounded transition-all flex items-center justify-between group cursor-pointer ${
                        isActive
                          ? "bg-white text-slate-950 font-bold"
                          : "text-slate-400 hover:bg-slate-900 hover:text-white"
                      }`}
                      id={`file-btn-${filePath.replace(/\//g, "-").replace(/\./g, "-")}`}
                    >
                      <div className="flex items-center gap-2 truncate">
                        <FileCode className={`w-3.5 h-3.5 ${isActive ? "text-slate-950" : "text-slate-500 group-hover:text-slate-300"}`} />
                        <span className="truncate">{file.name}</span>
                      </div>
                      <span className={`text-[10px] font-mono ${isActive ? "text-slate-800" : "text-slate-600"}`}>
                        {file.sizeLines} L
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Code Editor and AI Assistant Viewer */}
      <div className="lg:col-span-9 flex flex-col gap-6" id="editor-chat-wrapper">
        {/* Editor Screen */}
        <div className="bg-[#0b0c10] border border-slate-800 rounded-xl overflow-hidden flex flex-col" id="code-editor-board">
          {/* Header */}
          <div className="bg-slate-950 border-b border-slate-800 px-4 py-2.5 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-slate-800"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-slate-800"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-slate-800"></span>
              </div>
              <span className="text-[11px] font-mono tracking-wider font-bold text-slate-300 flex items-center gap-1.5">
                <FileCode2 className="w-3.5 h-3.5 text-blue-400" />
                {selectedFile.path}
              </span>
              <span className="bg-slate-900 px-2 py-0.5 text-[9px] text-slate-500 rounded border border-slate-800 font-mono uppercase">
                {selectedFile.language}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => onRunTerminalCommand(`python ${selectedFile.path}`)}
                className="bg-emerald-950/40 text-emerald-400 hover:bg-emerald-950 hover:text-emerald-300 border border-emerald-900/50 text-[10px] font-mono font-bold px-2.5 py-1 rounded transition-colors flex items-center gap-1.5 cursor-pointer"
                id="run-file-terminal-btn"
              >
                <Code className="w-3 h-3" /> Execute Diagnostic
              </button>
              <button
                onClick={handleCopyCode}
                className="text-slate-400 hover:text-white p-1 rounded transition-colors text-xs flex items-center gap-1 cursor-pointer"
                title="Copy current script"
                id="copy-editor-code-btn"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
              </button>
            </div>
          </div>

          {/* Lines and Content */}
          <div className="flex overflow-auto max-h-[350px] font-mono text-xs leading-relaxed" id="code-lines-viewport">
            {/* Gutter Line Numbers */}
            <div className="bg-slate-950/60 text-slate-600 text-right select-none pr-3 pl-4 py-3 border-r border-slate-900 text-[11px]">
              {selectedFile.content.split("\n").map((_, idx) => (
                <div key={idx} className="h-5">{idx + 1}</div>
              ))}
            </div>
            {/* Raw code content with slight color themes */}
            <pre className="p-3 text-slate-300 select-text overflow-x-auto w-full text-[11px]">
              {selectedFile.content.split("\n").map((line, idx) => {
                // Highly basic line tagging/regex matching for visual aesthetics
                let coloredLine = line;
                let lineClass = "";

                if (line.trim().startsWith("#") || line.trim().startsWith('"""') || line.trim().startsWith('r"""')) {
                  lineClass = "text-slate-500 italic";
                } else if (line.includes("class ") || line.includes("def ")) {
                  lineClass = "text-sky-400 font-bold";
                } else if (line.includes("import ") || line.includes("from ")) {
                  lineClass = "text-purple-400";
                } else if (line.includes("return ")) {
                  lineClass = "text-pink-400";
                }

                return (
                  <div key={idx} className={`h-5 whitespace-pre ${lineClass}`}>
                    {coloredLine}
                  </div>
                );
              })}
            </pre>
          </div>
        </div>

        {/* Lead System Architect AI Dialogue assistant */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl overflow-hidden flex flex-col" id="architect-ai-chat">
          <div className="bg-slate-900 px-4 py-3 border-b border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500 animate-pulse" />
              <span className="font-bold text-xs uppercase tracking-wider text-slate-200">
                b-daab Lead Architecture Partner
              </span>
            </div>
            <div className="text-[10px] text-slate-500 font-mono">
              Inquiring script: <span className="text-slate-300 font-bold">{selectedFile.name}</span>
            </div>
          </div>

          {/* Dialogue log */}
          <div className="p-4 space-y-3 max-h-[220px] overflow-y-auto text-xs" id="chat-messages-scroll-area">
            {chatMessages.map((msg, idx) => (
              <div
                key={idx}
                className={`p-3 rounded-lg max-w-[85%] leading-relaxed ${
                  msg.role === "user"
                    ? "bg-slate-900 border border-slate-800 text-slate-200 ml-auto"
                    : "bg-slate-900/30 border border-slate-800/40 text-emerald-300"
                }`}
              >
                <div className="font-bold text-[10px] text-slate-500 uppercase mb-1">
                  {msg.role === "user" ? "You (Developer)" : "Lead Architect"}
                </div>
                <p className="whitespace-pre-line">{msg.content}</p>
              </div>
            ))}
            {chatLoading && (
              <div className="p-3 rounded-lg bg-slate-900/30 text-slate-400 animate-pulse text-xs italic">
                Architect is analyzing algorithms, preparing spatial coordinates response...
              </div>
            )}
          </div>

          {/* Form */}
          <form onSubmit={handleSendChat} className="border-t border-slate-800 bg-slate-950 p-2 flex gap-2">
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder={`Ask the architect about ${selectedFile.name} or table algorithms...`}
              className="flex-1 bg-slate-900 text-slate-250 text-xs px-3 py-2 focus:outline-none border border-slate-800 rounded focus:border-slate-700"
              id="ai-architect-input"
            />
            <button
              type="submit"
              disabled={chatLoading}
              className="bg-white hover:bg-slate-200 text-slate-950 text-xs font-bold px-4 py-2 rounded transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              id="ai-architect-submit-btn"
            >
              <Send className="w-3.5 h-3.5" />
              Query
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
