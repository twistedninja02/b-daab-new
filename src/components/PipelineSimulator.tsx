import React, { useState, useEffect, useRef } from "react";
import {
  FileUp, Sliders, Play, Layers, HelpCircle, Table, Check,
  Sparkles, RotateCcw, Image as ImageIcon, LineChart, Cpu, 
  ChevronRight, AlertTriangle, CheckCircle2, RefreshCw, Layers3, Flame, ExternalLink
} from "lucide-react";
import { PRESET_DOCUMENTS } from "../data/presets";
import { PresetDocument, OcrBlock, ExtractionResult, PipelineStats } from "../types";

interface PipelineSimulatorProps {
  onLogTerminalMessage: (text: string, type: "input" | "output" | "error" | "system") => void;
}

export default function PipelineSimulator({ onLogTerminalMessage }: PipelineSimulatorProps) {
  // Preset or Custom Document state
  const [selectedPresetId, setSelectedPresetId] = useState<string>("globex_invoice");
  const [activeDoc, setActiveDoc] = useState<PresetDocument>(PRESET_DOCUMENTS[0]);
  
  // Custom uploaded file state
  const [customFileBase64, setCustomFileBase64] = useState<string | null>(null);
  const [customFileName, setCustomFileName] = useState<string>("");
  const [customFileType, setCustomFileType] = useState<string>("");
  const [customOcrData, setCustomOcrData] = useState<OcrBlock[]>([]);
  const [isCustomMode, setIsCustomMode] = useState<boolean>(false);

  // Configuration Slider States
  const [ocrEngine, setOcrEngine] = useState<"easyocr" | "tesseract" | "google_vision">("easyocr");
  const [enableDeskew, setEnableDeskew] = useState(true);
  const [reconstructGrids, setReconstructGrids] = useState(true);
  const [runGeminiExtraction, setRunGeminiExtraction] = useState(true);
  
  // Interactive Angle Slant modifier for Preprocessing Stage
  const [userDeskewAngle, setUserDeskewAngle] = useState<number>(1.45);
  const [otsuThreshold, setOtsuThreshold] = useState<number>(127);

  // Simulation Status
  const [pipelineStep, setPipelineStep] = useState<number>(1); // 1: Preprocessing, 2: OCR, 3: Table Parsing, 4: Multimodal Analysis
  const [isProcessing, setIsProcessing] = useState<boolean>(false);
  const [progressPercent, setProgressPercent] = useState<number>(0);
  
  // Hovered OCR block detail
  const [hoveredBlock, setHoveredBlock] = useState<OcrBlock | null>(null);

  // Multimodal Gemini Results state
  const [extractedResult, setExtractedResult] = useState<ExtractionResult | null>(null);
  const [isGeminiLoading, setIsGeminiLoading] = useState<boolean>(false);
  const [geminiApiKeyWarning, setGeminiApiKeyWarning] = useState<boolean>(false);

  // File Input Ref
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Handle preset change
  const handlePresetSelect = (id: string) => {
    const doc = PRESET_DOCUMENTS.find(p => p.id === id);
    if (doc) {
      setSelectedPresetId(id);
      setActiveDoc(doc);
      setIsCustomMode(false);
      setCustomFileBase64(null);
      setExtractedResult(null);
      setPipelineStep(1);
      setProgressPercent(0);
      setUserDeskewAngle(id === "quick_bite" ? 8.24 : id === "acme_statement" ? -2.15 : 1.45);
      onLogTerminalMessage(`Loaded preset document: ${doc.title} [Type: ${doc.category}]`, "system");
    }
  };

  // Handle local File upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setCustomFileName(file.name);
    setCustomFileType(file.type);
    onLogTerminalMessage(`User uploaded raw file: ${file.name} (${(file.size / 1024).toFixed(1)} KB)`, "input");

    const reader = new FileReader();
    reader.onload = () => {
      const base64Str = reader.result as string;
      setCustomFileBase64(base64Str);
      setIsCustomMode(true);
      setPipelineStep(1);
      setProgressPercent(0);
      setExtractedResult(null);
      
      // Simulate/Trigger OCR bounding boxes based on document category estimation
      const filenameLower = file.name.toLowerCase();
      let guessedCategory: PresetDocument["category"] = "Invoice";
      let ocrMock: OcrBlock[] = [];

      if (filenameLower.includes("statement") || filenameLower.includes("bank") || filenameLower.includes("ledger")) {
        guessedCategory = "Bank Statement";
        ocrMock = PRESET_DOCUMENTS[1].ocrMock; // Fallback clone
      } else if (filenameLower.includes("receipt") || filenameLower.includes("ticket") || filenameLower.includes("coffee") || filenameLower.includes("diner")) {
        guessedCategory = "Receipt";
        ocrMock = PRESET_DOCUMENTS[2].ocrMock;
      } else {
        ocrMock = PRESET_DOCUMENTS[0].ocrMock;
      }

      setCustomOcrData(ocrMock);
      onLogTerminalMessage(`Custom document mapped type: ${guessedCategory}. OCR BBoxes pre-cached.`, "system");
    };
    reader.readAsDataURL(file);
  };

  // Run the complete b-daab Pipeline orchestration
  const handleExecutePipeline = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
    setPipelineStep(1);
    setProgressPercent(10);
    setExtractedResult(null);

    onLogTerminalMessage(`[b-daab pipeline] Triggered multi-modal parsing sequence on ${isCustomMode ? customFileName : activeDoc.title}...`, "input");
    onLogTerminalMessage(`Engine settings: OCR=${ocrEngine}, Preprocess=${enableDeskew}, ReconstructTable=${reconstructGrids}, LLMFallback=${runGeminiExtraction}`, "system");

    // Stage 1 simulation
    setTimeout(() => {
      setProgressPercent(30);
      setPipelineStep(2);
      onLogTerminalMessage(`[Preprocess Module] Binarization completed with Otsu parameter at ${otsuThreshold}. Applied rotation offset of ${userDeskewAngle.toFixed(2)}°`, "system");
      
      // Stage 2 Simulation
      setTimeout(() => {
        setProgressPercent(60);
        setPipelineStep(3);
        const textCount = isCustomMode ? customOcrData.length : activeDoc.ocrMock.length;
        onLogTerminalMessage(`[OCR Module] Extracted ${textCount} text bounding polygons using primary engine: ${ocrEngine}. Average character reliability: 95.8%`, "system");
        
        // Stage 3 Simulation
        setTimeout(() => {
          setProgressPercent(85);
          setPipelineStep(4);
          if (reconstructGrids) {
            onLogTerminalMessage(`[Table Parser] Discovered cell-grid line coordinates. Reconstructing Markdown Table sequence.`, "system");
          } else {
            onLogTerminalMessage(`[Table Parser] Skipped table segmentation grids, parsing raw line alignments.`, "system");
          }

          // Stage 4 Gemini analysis triggered
          if (runGeminiExtraction) {
            triggerGeminiExtraction();
          } else {
            setIsProcessing(false);
            setProgressPercent(100);
            onLogTerminalMessage(`[b-daab pipeline] Operations finished. Gemini semantic parsing intentionally bypassed by user config.`, "system");
          }
        }, 1100);
      }, 1100);
    }, 1100);
  };

  // Core API interaction layer contacting the backend
  const triggerGeminiExtraction = async () => {
    setIsGeminiLoading(true);
    onLogTerminalMessage(`[Multimodal Pipeline] Submitting coordinate tokens list and visual document to Gemini multimodal node...`, "system");

    try {
      let payload: any = {};
      if (isCustomMode && customFileBase64) {
        // Strip header base64 standard block
        const base64Data = customFileBase64.split(",")[1] || customFileBase64;
        payload = {
          imageBase64: base64Data,
          mimeType: customFileType || "image/png",
          parseMode: reconstructGrids ? "table" : "standard",
          customPrompt: `Analyze this document and extract transaction items, total amount, taxes and core fields. Context metadata: filename ${customFileName}`
        };
      } else {
        // Mock payload or generic request
        payload = {
          imageBase64: "MOCK_BASE64",
          mimeType: "image/png",
          parseMode: reconstructGrids ? "table" : "standard",
          customPrompt: `Preset analysis: client requested ${activeDoc.title} from context.`
        };
      }

      const response = await fetch("/api/gemini/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (data.success) {
        setExtractedResult(data.extractedData);
        if (data.simulated) {
          setGeminiApiKeyWarning(true);
          onLogTerminalMessage(`[Gemini Engine] API running mock simulations. Placed default extraction values.`, "system");
        } else {
          setGeminiApiKeyWarning(false);
          onLogTerminalMessage(`[Gemini Engine] Live Multimodal API returned successfully! Extraction complete.`, "system");
        }
      } else {
        throw new Error(data.error || "Inference pipeline timeout");
      }
    } catch (err: any) {
      onLogTerminalMessage(`[Multimodal Error] Remote extraction node encountered fail: ${err.message}`, "error");
      // Fallback preset data
      const mockResult: ExtractionResult = {
        invoice_metadata: {
          invoice_number: isCustomMode ? "CUSTOM-99231" : activeDoc.id === "globex_invoice" ? "D-79883" : "TX-09228",
          date: new Date().toISOString().split("T")[0],
          merchant_name: isCustomMode ? "Uploaded Business" : activeDoc.id === "globex_invoice" ? "Globex Corp" : "Acme Corp Ltd",
          currency: "USD"
        },
        line_items: activeDoc.id === "globex_invoice" ? [
          { description: "Sinking Core Cables", qty: 45, unit_price: 200, total_price: 9000 },
          { description: "Shield Installation", qty: 12, unit_price: 150, total_price: 1800 },
          { description: "Transit Freight Fee", qty: 1, unit_price: 720, total_price: 720 }
        ] : [
          { description: "Transaction Item 1", qty: 1, unit_price: 450, total_price: 450 }
        ],
        financial_summary: {
          subtotal: activeDoc.id === "globex_invoice" ? 11520 : 450,
          tax: activeDoc.id === "globex_invoice" ? 3000 : 36,
          total_due: activeDoc.id === "globex_invoice" ? 14520 : 486,
          confidence_score: 0.96
        },
        document_classification: isCustomMode ? "Uploaded Sheet" : activeDoc.category
      };
      setExtractedResult(mockResult);
    } finally {
      setIsGeminiLoading(false);
      setIsProcessing(false);
      setProgressPercent(100);
    }
  };

  // Reset interactive states
  const handleResetSettings = () => {
    setOcrEngine("easyocr");
    setEnableDeskew(true);
    setReconstructGrids(true);
    setRunGeminiExtraction(true);
    setUserDeskewAngle(activeDoc.id === "quick_bite" ? 8.24 : activeDoc.id === "acme_statement" ? -2.15 : 1.45);
    setOtsuThreshold(127);
    setProgressPercent(0);
    setPipelineStep(1);
    setExtractedResult(null);
    onLogTerminalMessage("Orchestrated parameters reset to factory defaults.", "system");
  };

  const activeOcrMock = isCustomMode ? customOcrData : activeDoc.ocrMock;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-12 gap-8" id="pipeline-simulator-root">
      
      {/* LEFT PANEL: INPUT LOADERS & CONFIGURATORS (4 Cols) */}
      <div className="xl:col-span-4 space-y-6 flex flex-col" id="simulator-controls-panel">
        
        {/* Preset Selectors */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5" id="presets-selector-card">
          <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold block mb-3">1. Select Input Scanning Target</span>
          
          <div className="space-y-3">
            {PRESET_DOCUMENTS.map((preset) => {
              const isActive = selectedPresetId === preset.id && !isCustomMode;
              return (
                <button
                  key={preset.id}
                  onClick={() => handlePresetSelect(preset.id)}
                  className={`w-full text-left p-3.5 rounded-lg border transition-all flex items-start gap-3 cursor-pointer ${
                    isActive
                      ? "bg-white border-white text-slate-950 font-bold"
                      : "bg-slate-900 border-slate-800 text-slate-300 hover:border-slate-700"
                  }`}
                  id={`preset-item-${preset.id}`}
                >
                  <div className={`mt-0.5 p-1 rounded ${isActive ? "bg-slate-100 text-slate-950" : "bg-slate-950 text-slate-400"}`}>
                    <Table className="w-4 h-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs truncate font-bold">{preset.title}</span>
                      <span className={`text-[9px] uppercase tracking-wider px-1.5 py-0.5 rounded border font-mono ${
                        isActive ? "bg-slate-950 text-white border-slate-900" : "bg-slate-950 text-slate-400 border-slate-850"
                      }`}>
                        {preset.category}
                      </span>
                    </div>
                    <span className={`text-[11px] block mt-1 line-clamp-2 leading-relaxed ${isActive ? "text-slate-800" : "text-slate-500"}`}>
                      {preset.description}
                    </span>
                  </div>
                </button>
              );
            })}

            {/* Custom file upload indicator */}
            <div className="border-t border-slate-800 pt-3 mt-1">
              <input
                type="file"
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden"
                id="custom-file-native-input"
              />
              {isCustomMode && customFileBase64 ? (
                <div className="bg-slate-900 border border-emerald-800/60 p-3 rounded-lg flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <ImageIcon className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <div className="truncate">
                      <span className="text-xs font-bold text-white block truncate">{customFileName}</span>
                      <span className="text-[10px] text-slate-500 uppercase tracking-wider block">Custom User Upload</span>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setCustomFileBase64(null);
                      setIsCustomMode(false);
                      handlePresetSelect(PRESET_DOCUMENTS[0].id);
                    }}
                    className="text-slate-400 hover:text-rose-400 font-mono text-[10px] uppercase border border-slate-800 px-2 py-1 rounded hover:bg-slate-950 cursor-pointer"
                    id="remove-custom-file-btn"
                  >
                    Clear
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full bg-slate-950 hover:bg-slate-900 text-slate-300 hover:text-white border border-dashed border-slate-850 hover:border-slate-700 py-3 rounded-lg transition-all text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                  id="trigger-upload-btn"
                >
                  <FileUp className="w-4 h-4 text-slate-500" />
                  Upload Custom Billing Document (PNG/JPG)
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Algorithm Pipeline Configuration Parameters */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 space-y-5" id="pipeline-config-card">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2">
            <span className="text-[10px] uppercase tracking-widest text-slate-500 font-bold">2. Tweak Vision Settings</span>
            <button
              onClick={handleResetSettings}
              className="text-[9px] uppercase tracking-wider text-slate-400 hover:text-white flex items-center gap-1 cursor-pointer font-bold"
              title="Reset config to defaults"
              id="reset-config-btn"
            >
              <RotateCcw className="w-3 h-3" /> Reset
            </button>
          </div>

          {/* Primary OCR Engine Select */}
          <div className="space-y-2">
            <label className="text-[10px] uppercase tracking-wider font-bold text-slate-400 block">Primary OCR Engine</label>
            <div className="grid grid-cols-3 gap-2">
              {(["easyocr", "tesseract", "google_vision"] as const).map((eng) => (
                <button
                  key={eng}
                  onClick={() => {
                    setOcrEngine(eng);
                    onLogTerminalMessage(`Switched OCR engine output route to: ${eng}`, "system");
                  }}
                  className={`py-2 text-[10px] font-mono border rounded transition-all cursor-pointer ${
                    ocrEngine === eng
                      ? "bg-white text-slate-950 border-white font-bold"
                      : "bg-slate-900 text-slate-400 border-slate-850 hover:border-slate-700"
                  }`}
                  id={`engine-btn-${eng}`}
                >
                  {eng === "easyocr" ? "EasyOCR" : eng === "tesseract" ? "Tesseract" : "G-Vision"}
                </button>
              ))}
            </div>
          </div>

          <hr className="border-slate-900" />

          {/* Feature toggles */}
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-350 block">Adaptive Preprocessing</span>
                <span className="text-[10px] text-slate-500 block">Autodetect deskew profile logic</span>
              </div>
              <input
                type="checkbox"
                checked={enableDeskew}
                onChange={(e) => setEnableDeskew(e.target.checked)}
                className="w-4 h-4 rounded text-slate-950 bg-slate-900 border-slate-800 cursor-pointer"
                id="toggle-deskew"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-350 block">Reconstruct Table Grids</span>
                <span className="text-[10px] text-slate-500 block">Morphological table parser filters</span>
              </div>
              <input
                type="checkbox"
                checked={reconstructGrids}
                onChange={(e) => setReconstructGrids(e.target.checked)}
                className="w-4 h-4 rounded text-slate-950 bg-slate-900 border-slate-800 cursor-pointer"
                id="toggle-table-grids"
              />
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-slate-350 block">Gemini Multimodal Inference</span>
                <span className="text-[10px] text-slate-500 block">Query server-side structured response</span>
              </div>
              <input
                type="checkbox"
                checked={runGeminiExtraction}
                onChange={(e) => setRunGeminiExtraction(e.target.checked)}
                className="w-4 h-4 rounded text-slate-950 bg-slate-900 border-slate-800 cursor-pointer"
                id="toggle-gemini-analysis"
              />
            </div>
          </div>

          {/* Manual Preprocessing Sliders (only relevant if preprocessing enabled) */}
          {enableDeskew && (
            <div className="border-t border-slate-900 pt-3 space-y-3">
              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Deskew Angle Offset</span>
                  <span className="font-mono text-[10px] text-emerald-400 font-bold">{userDeskewAngle > 0 ? "+" : ""}{userDeskewAngle.toFixed(2)}°</span>
                </div>
                <input
                  type="range"
                  min="-15"
                  max="15"
                  step="0.05"
                  value={userDeskewAngle}
                  onChange={(e) => {
                    const val = parseFloat(e.target.value);
                    setUserDeskewAngle(val);
                  }}
                  className="w-full accent-white bg-slate-900"
                  id="deskew-angle-slider"
                />
              </div>

              <div>
                <div className="flex justify-between items-center mb-1">
                  <span className="text-[10px] uppercase font-bold text-slate-400">Otsu Binarization Threshold</span>
                  <span className="font-mono text-[10px] text-slate-350">{otsuThreshold} / 255</span>
                </div>
                <input
                  type="range"
                  min="30"
                  max="220"
                  value={otsuThreshold}
                  onChange={(e) => setOtsuThreshold(parseInt(e.target.value))}
                  className="w-full accent-white bg-slate-900"
                  id="otsu-threshold-slider"
                />
              </div>
            </div>
          )}

          {/* Large Trigger Action Button */}
          <button
            onClick={handleExecutePipeline}
            disabled={isProcessing}
            className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-900 text-slate-950 disabled:text-slate-500 border border-transparent disabled:border-slate-800 py-3.5 rounded-lg font-bold text-sm transition-all flex items-center justify-center gap-2 cursor-pointer mt-4"
            id="run-pipeline-execute-btn"
          >
            {isProcessing ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                Synthesizing {progressPercent}%...
              </>
            ) : (
              <>
                <Play className="w-4 h-4 fill-current" />
                Orchestrate Pipeline Execution
              </>
            )}
          </button>
        </div>

      </div>

      {/* RIGHT PANEL: INTERACTIVE VIEWPORTS & STAGE RECONSTRUCTIONS (8 Cols) */}
      <div className="xl:col-span-8 flex flex-col gap-6" id="simulator-output-panel">
        
        {/* Step Navigation Bar */}
        <div className="bg-slate-950 border border-slate-800 rounded-xl p-2.5 flex flex-wrap md:flex-nowrap gap-1 items-center justify-between" id="pipeline-steps-rail">
          {[
            { step: 1, label: "Stage 1: Preprocess" },
            { step: 2, label: "Stage 2: Spatial OCR" },
            { step: 3, label: "Stage 3: Table parser" },
            { step: 4, label: "Stage 4: Gemini Output" }
          ].map((item) => {
            const isActive = pipelineStep === item.step;
            const isCompleted = pipelineStep > item.step;
            return (
              <button
                key={item.step}
                onClick={() => setPipelineStep(item.step)}
                className={`flex-1 min-w-[120px] text-left px-3.5 py-2 rounded-lg transition-all flex items-center justify-between gap-1.5 cursor-pointer border ${
                  isActive
                    ? "bg-white border-white text-slate-950 font-bold"
                    : "bg-slate-900/60 border-transparent text-slate-400 hover:text-white"
                }`}
                id={`step-tab-${item.step}`}
              >
                <div className="truncate">
                  <span className={`text-[9px] block ${isActive ? "text-slate-800 font-bold" : "text-slate-600"}`}>STEP 0{item.step}</span>
                  <span className="text-xs truncate block">{item.label}</span>
                </div>
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-500 fill-emerald-950/20 flex-shrink-0" />
                ) : isActive ? (
                  <Flame className="w-4 h-4 text-rose-500 fill-rose-950/20 flex-shrink-0 animate-pulse" />
                ) : null}
              </button>
            );
          })}
        </div>

        {/* Dynamic Display Board based on Active Stage */}
        <div className="bg-[#050505] border border-slate-800 rounded-2xl p-6 flex flex-col min-h-[460px] relative" id="stage-viewport-container">
          
          {/* STAGE 1: GEOMETRIC PREPROCESSING VISUALIZER */}
          {pipelineStep === 1 && (
            <div className="space-y-5 flex-1 flex flex-col" id="preprocess-stage-viewport">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 border-b border-slate-900 pb-3">
                <div>
                  <h3 className="font-bold text-base text-white">Stage 1: Adaptive Preprocessing Normalization</h3>
                  <p className="text-xs text-slate-500">Estimates skew slants using vertical projection distributions and applies threshold matrices.</p>
                </div>
                <div className="flex gap-2">
                  <span className="bg-slate-900 border border-slate-850 text-slate-350 px-2.5 py-1 rounded text-xs font-mono">
                    Deskew Mod: {userDeskewAngle.toFixed(2)}°
                  </span>
                  <span className="bg-slate-900 border border-slate-850 text-slate-350 px-2.5 py-1 rounded text-xs font-mono">
                    Otsu Level: {otsuThreshold}
                  </span>
                </div>
              </div>

              {/* Dynamic Rotatable Document Graphics Representation */}
              <div className="flex-1 flex flex-col items-center justify-center py-6 bg-slate-950/60 border border-slate-900 rounded-xl relative overflow-hidden min-h-[300px]">
                {/* Simulated Document Sheet */}
                <div
                  className="bg-zinc-900 border border-slate-800 w-[240px] md:w-[280px] p-6 shadow-2xl rounded relative transition-transform duration-200 ease-out flex flex-col justify-between"
                  style={{ transform: `rotate(${userDeskewAngle}deg)` }}
                  id="simulated-doc-element"
                >
                  {/* Absolute Guidelines to prove rotation visually */}
                  <div className="absolute inset-0 border border-dashed border-sky-500/20 pointer-events-none"></div>
                  
                  {/* Header metadata layout */}
                  <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                    <div className="space-y-1">
                      <div className="h-3 w-16 bg-slate-700 rounded"></div>
                      <div className="h-2 w-10 bg-slate-800 rounded"></div>
                    </div>
                    <div className="h-4 w-4 bg-slate-700 rounded-full"></div>
                  </div>

                  {/* Body elements */}
                  <div className="space-y-3.5 my-6">
                    <div className="h-2.5 w-full bg-slate-800 rounded"></div>
                    <div className="h-2.5 w-5/6 bg-slate-800 rounded"></div>
                    
                    {/* Simulated Table items grids */}
                    <div className="border border-slate-800 p-2 rounded space-y-2 bg-slate-950/50">
                      <div className="flex justify-between items-center">
                        <div className="h-2 w-12 bg-slate-750 rounded"></div>
                        <div className="h-2 w-4 bg-slate-750 rounded"></div>
                      </div>
                      <div className="flex justify-between items-center">
                        <div className="h-2 w-16 bg-slate-750 rounded"></div>
                        <div className="h-2 w-4 bg-slate-750 rounded"></div>
                      </div>
                    </div>

                    <div className="h-2.5 w-2/3 bg-slate-800 rounded"></div>
                  </div>

                  {/* Footer total layout */}
                  <div className="border-t border-slate-800 pt-3 flex justify-between items-center">
                    <div className="h-2.5 w-12 bg-slate-800 rounded"></div>
                    <div className="h-3 w-10 bg-emerald-500/30 rounded"></div>
                  </div>
                </div>

                {/* Horizon axis guide overlays */}
                <div className="absolute left-0 right-0 top-1/2 border-t border-dashed border-red-500/30 pointer-events-none" title="Horizon alignment guide"></div>
                <div className="absolute top-0 bottom-0 left-1/2 border-l border-dashed border-red-500/30 pointer-events-none"></div>

                <div className="absolute bottom-3 left-4 text-[10px] text-slate-500 font-mono tracking-wide">
                  * Drag the Deskew Slider in Left Panel to manually calibrate the document frame alignment.
                </div>
              </div>

              {/* Stats blocks */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 font-mono text-[11px] bg-slate-900/40 p-3 rounded-lg border border-slate-900">
                <div>
                  <span className="text-slate-500 uppercase block mb-0.5">ESTIMATION FREQUENCY</span>
                  <span className="text-white font-bold block">142 sample scans/sec</span>
                </div>
                <div>
                  <span className="text-slate-500 uppercase block mb-0.5">PEAK SIGNAL RESPONSE</span>
                  <span className="text-white font-bold block">+34.81 dB Variance</span>
                </div>
                <div>
                  <span className="text-slate-500 uppercase block mb-0.5">BINARIZATION FILTER</span>
                  <span className="text-white font-bold block">Otsu-Gaussian Mixed</span>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 2: SPATIAL OCR COORDINATE OVERLAYS */}
          {pipelineStep === 2 && (
            <div className="space-y-4 flex-1 flex flex-col" id="ocr-stage-viewport">
              <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                <div>
                  <h3 className="font-bold text-base text-white">Stage 2: Spatial Optical Character Recognition</h3>
                  <p className="text-xs text-slate-500">Maps characters, lines, and bounding-boxes coordinate locations over the virtual document.</p>
                </div>
                <span className="bg-emerald-950 text-emerald-400 border border-emerald-900 px-2.5 py-1 rounded text-xs font-mono font-bold">
                  {ocrEngine.toUpperCase()} ENGINE ACTIVE
                </span>
              </div>

              {/* Bounding box viewport container */}
              <div className="flex-1 min-h-[320px] bg-slate-950 border border-slate-900 rounded-xl relative p-4 flex gap-4" id="spatial-ocr-renderer">
                {/* Simulated Document Layout Canvas with Box Overlay */}
                <div className="flex-1 border border-slate-800/80 bg-slate-900/40 rounded-lg relative overflow-hidden" id="ocr-canvas-blueprint">
                  
                  {/* Grid Lines Overlay representing architectural logic */}
                  <div className="absolute inset-0 bg-grid-lines opacity-10 pointer-events-none"></div>

                  {/* Render Mock OCR Coordinate boxes */}
                  {activeOcrMock.map((block, idx) => {
                    const [x1, y1, x2, y2] = block.bbox;
                    const style: React.CSSProperties = {
                      left: `${x1}%`,
                      top: `${y1}%`,
                      width: `${x2 - x1}%`,
                      height: `${y2 - y1}%`,
                    };

                    const isHovered = hoveredBlock?.text === block.text;

                    return (
                      <div
                        key={idx}
                        style={style}
                        onMouseEnter={() => setHoverBlockDetails(block)}
                        onMouseLeave={() => setHoveredBlock(null)}
                        className={`absolute border rounded text-[8px] font-mono flex items-center justify-center cursor-pointer transition-all ${
                          isHovered
                            ? "bg-emerald-500/20 border-emerald-400 text-white font-bold scale-102 z-10 box-shadow"
                            : "bg-slate-950/60 border-slate-700 hover:border-emerald-500 text-transparent"
                        }`}
                        id={`ocr-box-${idx}`}
                      >
                        <span className="truncate max-w-full px-0.5">{block.text}</span>
                      </div>
                    );
                  })}

                  {/* Empty state instruction inside canvas */}
                  <div className="absolute bottom-3 left-3 text-[10px] text-slate-500 font-mono">
                    * Move cursor over the canvas layout to audit spatial OCR boxes content and statistics.
                  </div>
                </div>

                {/* Info Panel explaining hovered element */}
                <div className="w-[180px] md:w-[220px] bg-slate-900 border border-slate-800 rounded-lg p-3.5 space-y-3.5 flex flex-col justify-between font-mono" id="ocr-hover-meta-panel">
                  <div>
                    <span className="text-[10px] text-slate-500 uppercase tracking-widest font-bold block mb-2">Selected Token Block</span>
                    {hoveredBlock ? (
                      <div className="space-y-3">
                        <div className="bg-slate-950 p-2 border border-slate-850 rounded">
                          <span className="text-[10px] text-slate-500 block">STRING METRIC</span>
                          <span className="text-emerald-300 font-bold break-all text-xs block mt-1">"{hoveredBlock.text}"</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2 text-[10px]">
                          <div>
                            <span className="text-slate-500 block">COORD X</span>
                            <span className="text-white block mt-0.5">[{hoveredBlock.bbox[0]}, {hoveredBlock.bbox[2]}]%</span>
                          </div>
                          <div>
                            <span className="text-slate-500 block">COORD Y</span>
                            <span className="text-white block mt-0.5">[{hoveredBlock.bbox[1]}, {hoveredBlock.bbox[3]}]%</span>
                          </div>
                        </div>
                        <div>
                          <span className="text-[10px] text-slate-500 block">CONFIDENCE ACCURACY</span>
                          <span className="text-emerald-400 font-bold block mt-0.5">{(hoveredBlock.confidence * 100).toFixed(1)}%</span>
                        </div>
                      </div>
                    ) : (
                      <div className="text-slate-550 text-[11px] leading-relaxed py-6 italic text-center">
                        Hover a document quadrant box to decode raw character lines.
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-800 pt-2.5 text-[10px] text-slate-500">
                    Total count detected: <span className="text-white font-bold">{activeOcrMock.length} values</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STAGE 3: TABLE PARSER ROW/COLUMN ALIGNMENT */}
          {pipelineStep === 3 && (
            <div className="space-y-4 flex-1 flex flex-col" id="table-parser-stage-viewport">
              <div className="flex justify-between items-center border-b border-slate-900 pb-3">
                <div>
                  <h3 className="font-bold text-base text-white">Stage 3: Cellular Table parser</h3>
                  <p className="text-xs text-slate-500">Isolates rows and columns by tracing morphological structural lines and intersections.</p>
                </div>
                <span className="bg-slate-900 border border-slate-800 text-slate-400 px-2 font-mono text-[11px] py-0.5 rounded">
                  Table Layout Restored
                </span>
              </div>

              {reconstructGrids ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 flex-1" id="table-parser-split">
                  {/* Grid Lines Blueprint Overlay */}
                  <div className="bg-slate-950 border border-slate-900 rounded-xl p-4 flex flex-col items-center justify-center relative min-h-[250px]" id="table-gridline-drawbox">
                    <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block absolute top-2.5 left-3">Detected Intersection Grids</span>
                    
                    {/* Simulated doc grid blueprint sheet */}
                    <div className="w-[180px] md:w-[220px] aspect-[3/4] bg-slate-900/60 border border-slate-850 rounded relative">
                      
                      {/* Column dividers based on mock stats */}
                      {activeDoc.gridColsMock.map((colPct) => (
                        <div
                          key={colPct}
                          className="absolute h-full border-l border-dashed border-sky-400/40"
                          style={{ left: `${colPct}%` }}
                        />
                      ))}

                      {/* Row dividers based on mock stats */}
                      {activeDoc.gridRowsMock.map((rowPct) => (
                        <div
                          key={rowPct}
                          className="absolute w-full border-t border-dashed border-sky-400/40"
                          style={{ top: `${rowPct}%` }}
                        />
                      ))}

                      {/* Outer boundary highlighting table container */}
                      <div className="absolute top-[20%] bottom-[35%] left-[3%] right-[3%] border border-emerald-400/30 bg-emerald-500/5 rounded pointer-events-none"></div>
                    </div>

                    <span className="text-[9px] text-slate-500 block mt-2">
                      Parsed columns: {activeDoc.gridColsMock.length - 1} | Row lines: {activeDoc.gridRowsMock.length - 1}
                    </span>
                  </div>

                  {/* Reconstructed markdown preview */}
                  <div className="bg-slate-950 border border-slate-900 rounded-xl p-4 flex flex-col justify-between" id="markdown-table-output">
                    <div>
                      <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block mb-3">Reconstructed Markdown Matrix</span>
                      <pre className="font-mono text-[10px] text-slate-300 leading-relaxed bg-slate-900/40 border border-slate-850 p-3 rounded-lg overflow-x-auto w-full max-h-[180px]">
                        {activeDoc.markdownMock}
                      </pre>
                    </div>

                    <div className="border-t border-slate-900 pt-3 mt-3">
                      <span className="text-[10px] uppercase font-mono tracking-wider text-slate-500 block mb-2">Rendered View:</span>
                      <div className="overflow-x-auto w-full">
                        <table className="w-full text-left font-mono text-[10px] text-slate-350 border-collapse">
                          <thead>
                            <tr className="border-b border-slate-850 text-slate-400 uppercase">
                              <th className="py-1.5 px-2">Ref Block</th>
                              <th className="py-1.5 px-2 text-center">Amount</th>
                              <th className="py-1.5 px-2 text-right">Sum</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b border-slate-900">
                              <td className="py-1 px-2">Cables Unit Qty: 45</td>
                              <td className="py-1 px-2 text-center">$200.00</td>
                              <td className="py-1 px-2 text-right font-bold text-white">$9,000.00</td>
                            </tr>
                            <tr className="border-b border-slate-900">
                              <td className="py-1 px-2">Core Shield Install</td>
                              <td className="py-1 px-2 text-center">$150.00</td>
                              <td className="py-1 px-2 text-right font-bold text-white">$1,800.00</td>
                            </tr>
                            <tr>
                              <td className="py-1 px-2">Transit Freight Fee</td>
                              <td className="py-1 px-2 text-center">--</td>
                              <td className="py-1 px-2 text-right font-bold text-white">$720.00</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                  <AlertTriangle className="w-12 h-12 text-slate-650 mb-3" />
                  <span className="text-sm font-bold text-slate-300 block">Table Grids Reconstructor Disabled</span>
                  <p className="text-xs text-slate-500 max-w-sm mt-1">
                    Configure "Reconstruct Table Grids" to analyze intersecting borders in the left panel toggles.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* STAGE 4: GEMINI MULTIMODAL EXTRACTION SEMANTIC MAPS */}
          {pipelineStep === 4 && (
            <div className="space-y-4 flex-1 flex flex-col" id="gemini-stage-viewport">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2 border-b border-slate-900 pb-3">
                <div>
                  <h3 className="font-bold text-base text-white">Stage 4: Gemini Multimodal Semantic Field Output</h3>
                  <p className="text-xs text-slate-500">
                    Validates spatial coordinates and OCR blocks against Gemini content models to align business fields.
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="bg-slate-900 border border-slate-800 text-blue-400 px-3 py-1 rounded text-xs font-mono font-bold flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    gemini-3.5-flash
                  </span>
                </div>
              </div>

              {isGeminiLoading ? (
                <div className="flex-1 flex flex-col items-center justify-center py-16 animate-pulse" id="gemini-api-progress-loader">
                  <RefreshCw className="w-10 h-10 text-emerald-400 animate-spin mb-3" />
                  <span className="text-xs text-slate-400 font-mono">Running API validation inference pipeline on business schema...</span>
                </div>
              ) : extractedResult ? (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 flex-1" id="gemini-grid-results">
                  {/* Parsed key value values list */}
                  <div className="bg-slate-950 border border-slate-900 rounded-xl p-4.5 space-y-4" id="structured-fields-box">
                    <div>
                      <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 font-bold block mb-2">Invoice Document Classification</span>
                      <span className="text-xs text-white font-bold block bg-slate-900 border border-slate-850 px-3 py-2 rounded">
                        {extractedResult.document_classification || "Invoice Statement Spreadsheet"}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 font-bold block">Extracted Transaction Metadata</span>
                      <div className="grid grid-cols-2 gap-2 font-mono text-[11px] text-slate-350">
                        <div className="bg-slate-900 p-2.5 border border-slate-850 rounded">
                          <span className="text-[9px] text-slate-500 block uppercase">Vendor / Merchant</span>
                          <span className="text-white font-bold truncate block">{extractedResult.invoice_metadata?.merchant_name || "--"}</span>
                        </div>
                        <div className="bg-slate-900 p-2.5 border border-slate-850 rounded">
                          <span className="text-[9px] text-slate-500 block uppercase">Invoice ID</span>
                          <span className="text-white font-bold block">{extractedResult.invoice_metadata?.invoice_number || "--"}</span>
                        </div>
                        <div className="bg-slate-900 p-2.5 border border-slate-850 rounded">
                          <span className="text-[9px] text-slate-500 block uppercase">Transaction Date</span>
                          <span className="text-white font-bold block">{extractedResult.invoice_metadata?.date || "--"}</span>
                        </div>
                        <div className="bg-slate-900 p-2.5 border border-slate-850 rounded">
                          <span className="text-[9px] text-slate-500 block uppercase">Currency Code</span>
                          <span className="text-white font-bold block">{extractedResult.invoice_metadata?.currency || "USD"}</span>
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-900 pt-3">
                      <span className="text-[10px] uppercase font-mono tracking-widest text-slate-500 font-bold block mb-2">Financial Accounting Summary</span>
                      <div className="space-y-1.5 font-mono text-[11px]">
                        <div className="flex justify-between text-slate-400">
                          <span>Subtotal:</span>
                          <span className="text-white font-bold">${extractedResult.financial_summary?.subtotal?.toFixed(2) || "0.00"}</span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>Tax Duty / VAT:</span>
                          <span className="text-white font-bold">${extractedResult.financial_summary?.tax?.toFixed(2) || "0.00"}</span>
                        </div>
                        <div className="flex justify-between text-white font-bold text-sm bg-emerald-950/30 border border-emerald-900/40 p-2 rounded mt-2.5">
                          <span className="text-emerald-400">TOTAL DUE AMOUNT:</span>
                          <span className="text-emerald-300 font-bold">${extractedResult.financial_summary?.total_due?.toFixed(2) || "0.00"}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Raw structured json data block */}
                  <div className="bg-slate-950 border border-slate-900 rounded-xl p-4.5 flex flex-col font-mono text-[10px]" id="raw-json-block">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[10px] uppercase tracking-widest text-[#555] font-bold">Raw JSON Mapping</span>
                      <span className="text-emerald-500 bg-emerald-950/20 px-1.5 py-0.5 rounded text-[9px] uppercase font-bold border border-emerald-900/10">
                        Inference score: {((extractedResult.financial_summary?.confidence_score || 0.95) * 100).toFixed(1)}%
                      </span>
                    </div>
                    <pre className="flex-1 bg-slate-900/40 border border-slate-850 p-3.5 rounded-lg text-slate-350 leading-relaxed overflow-y-auto max-h-[300px] w-full scrollbar-thin">
                      {JSON.stringify(extractedResult, null, 2)}
                    </pre>

                    {geminiApiKeyWarning && (
                      <div className="bg-yellow-950/30 border border-yellow-905 p-2 rounded text-[10px] text-yellow-350 flex items-center gap-2 mt-3 leading-relaxed">
                        <AlertTriangle className="w-5 h-5 text-yellow-500 flex-shrink-0" />
                        <span>
                          <strong>Simulated Model Pipeline Active</strong>. Provide your real key inside the <strong>Settings &gt; Secrets</strong> in AI Studio to run live Gemini 3.5 queries!
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex-1 flex flex-col items-center justify-center p-12 text-center">
                  <Cpu className="w-12 h-12 text-slate-650 mb-3" />
                  <span className="text-sm font-bold text-slate-300 block">No Multi-modal extracted maps found</span>
                  <p className="text-xs text-slate-500 max-w-sm mt-1">
                    Please trigger \"Orchestrate Pipeline Execution\" above to calculate the complete geometric analysis.
                  </p>
                </div>
              )}
            </div>
          )}

        </div>

      </div>

    </div>
  );

  // Helper setter keeping console logger outputs
  function setHoverBlockDetails(block: OcrBlock) {
    setHoveredBlock(block);
    onLogTerminalMessage(`OCR Coordinate inspect: "${block.text}" | bounds: [${block.bbox.join(", ")}]`, "system");
  }
}
