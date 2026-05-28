import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI, Type } from "@google/genai";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Fixes missing ESModule globals
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

// Increase request size limit for base64 images
app.use(express.json({ limit: "50mb" }));
app.use(express.urlencoded({ limit: "50mb", extended: true }));

// Lazy init Gemini SDK
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (!key) {
      console.warn("⚠️ GEMINI_API_KEY is not defined. AI endpoints will fall back to simulation.");
    }
    aiClient = new GoogleGenAI({
      apiKey: key || "MOCK_KEY",
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        },
      },
    });
  }
  return aiClient;
}

// -------------------------------------------------------------
// API Endpoints
// -------------------------------------------------------------

// 1. Health check
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", geminiConfigured: !!process.env.GEMINI_API_KEY });
});

// 2. Multimodal document extractor (supports real analysis of user-uploaded images!)
app.post("/api/gemini/extract", async (req, res) => {
  const { imageBase64, mimeType, parseMode, customPrompt } = req.body;

  try {
    if (!process.env.GEMINI_API_KEY) {
      // Return highly realistic simulation data if API key is missing
      return res.json({
        success: true,
        simulated: true,
        extractedData: {
          invoice_metadata: {
            invoice_number: "SIM-" + Math.floor(100000 + Math.random() * 900000),
            date: new Date().toISOString().split("T")[0],
            merchant_name: "Mock Enterprise Solutions Ltd",
            currency: "USD"
          },
          line_items: [
            { description: "Simulated Vision OCR Service", qty: 1, unit_price: 450.00, total_price: 450.00 },
            { description: "Advanced Table Parser Segment", qty: 3, unit_price: 150.00, total_price: 450.00 },
            { description: "Token Alignment Pipeline", qty: 2500, unit_price: 0.02, total_price: 50.00 }
          ],
          financial_summary: {
            subtotal: 950.00,
            tax: 76.00,
            total_due: 1026.00,
            confidence_score: 0.89
          },
          document_classification: "Commercial Business Invoice"
        }
      });
    }

    const ai = getGeminiClient();

    let systemInstruction = "You are an advanced business document intelligence OCR engine. " +
      "Extract semantic keys, figures, line items and metadata from the document image.";

    if (parseMode === 'table') {
      systemInstruction += " Pivot your target specifically toward reconstructing tabular elements and row lists.";
    }

    // Translate files base64 block
    const imagePart = {
      inlineData: {
        mimeType: mimeType || "image/png",
        data: imageBase64
      }
    };

    const textPart = {
      text: customPrompt || "Analyze this document scan. List key fields including invoice metadata, complete list of line items, and financial summary."
    };

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents: { parts: [imagePart, textPart] },
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            invoice_metadata: {
              type: Type.OBJECT,
              properties: {
                invoice_number: { type: Type.STRING },
                date: { type: Type.STRING },
                merchant_name: { type: Type.STRING },
                currency: { type: Type.STRING }
              }
            },
            line_items: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  description: { type: Type.STRING },
                  qty: { type: Type.NUMBER },
                  unit_price: { type: Type.NUMBER },
                  total_price: { type: Type.NUMBER }
                }
              }
            },
            financial_summary: {
              type: Type.OBJECT,
              properties: {
                subtotal: { type: Type.NUMBER },
                tax: { type: Type.NUMBER },
                total_due: { type: Type.NUMBER },
                confidence_score: { type: Type.NUMBER }
              }
            },
            document_classification: { type: Type.STRING, description: "Type of doc: Invoice, Bank Statement, Receipt, Table, Text etc." }
          },
          required: ["financial_summary", "line_items"]
        }
      }
    });

    const jsonText = response.text || "{}";
    const data = JSON.parse(jsonText);
    res.json({ success: true, simulated: false, extractedData: data });

  } catch (error: any) {
    console.error("Gemini extract API error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// 3. AI Developer Architect chat assistant
app.post("/api/gemini/chat", async (req, res) => {
  const { messages, currentFile, currentFileContent } = req.body;

  try {
    if (!process.env.GEMINI_API_KEY) {
      // Mock chat fallback
      const lastUserMsg = messages[messages.length - 1]?.content || "";
      let answer = `I am running in simulated developer mode since **GEMINI_API_KEY** is not configured. 
      However, looking at the \`b-daab\` architecture, here is a breakdown:
      
      To integrate EasyOCR in \`vision/ocr.py\`, you can configure \`settings.PRIMARY_OCR_ENGINE = "easyocr"\`. 
      In real deployments, make sure PyTorch has CUDA acceleration setup so table extraction executes efficiently!
      
      Feel free to add your real Gemini API key in the **Settings > Secrets** panel in AI Studio to unlock live semantic parsing!`;
      
      if (lastUserMsg.toLowerCase().includes("easyocr")) {
        answer = "EasyOCR reads text coordinates very accurately for horizontal tables. It is initialized via `easyocr.Reader(['en'])` in `vision/ocr.py` and returns bounding bboxes styled `[x1, y1, x2, y2]`. To optimize character accuracy, feed the outputs through `eval/vision_metrics.py` to check the CER (Character Error Rate).";
      } else if (lastUserMsg.toLowerCase().includes("table") || lastUserMsg.toLowerCase().includes("parse")) {
        answer = "The `vision/table_parser.py` module uses horizontal and vertical kernel morphing: `cv2.getStructuringElement(cv2.MORPH_RECT, (cols, 1))`. This filters out cell grids, isolating bounding regions which are mapped into visual structures. Try tweaking the block size thresholds in `config.py`!";
      }

      return res.json({ success: true, simulated: true, response: answer });
    }

    const ai = getGeminiClient();

    // Reconstruct conversation history or system context instructions
    const systemContext = `You are the Lead Principal AI Engineer and System Architect for the "b-daab" project.
"b-daab" is a Python-based business document analysis, OCR grid layout parsing, and multimodal reasoning engine.

The core files include:
1. config.py (settings thresholds)
2. utils.py (bbox, coordinate transforms, IoU calculations)
3. app.py (Streamlit user interface)
4. vision/ocr.py (Tesseract / EasyOCR wraps)
5. vision/image_preprocessing.py (deskew profiles, binarization)
6. vision/table_parser.py (morphological grid segmentation)
7. multimodal/pipeline.py (prompt tokens mapping to Gemini)
8. eval/vision_metrics.py (WER, CER evaluation)
9. Dockerfile & docker-compose.yml (deployment layouts)

Respond with deep, highly technical, helpful, and concise answers. Give python examples if requested. Do not talk about API keys or env problems.
If the developer is currently inspecting a file, here is the file details:
- File name: ${currentFile || "None"}
- Code body:
${currentFileContent || "None"}
`;

    // Reconstruct messages chain for models.generateContent contents array
    const contents: any[] = [];
    
    // Add history
    for (const msg of messages) {
      contents.push({
        role: msg.role === "assistant" ? "model" : "user",
        parts: [{ text: msg.content }]
      });
    }

    const response = await ai.models.generateContent({
      model: "gemini-3.5-flash",
      contents,
      config: {
        systemInstruction: systemContext,
        temperature: 0.2,
      }
    });

    res.json({ success: true, simulated: false, response: response.text || "No response generated." });

  } catch (error: any) {
    console.error("Gemini Chat API error:", error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// -------------------------------------------------------------
// Serve Frontend / Vite Asset Integration
// -------------------------------------------------------------
if (process.env.NODE_ENV !== "production") {
  const vite = await createViteServer({
    server: { middlewareMode: true },
    appType: "spa",
  });
  app.use(vite.middlewares);
} else {
  const distPath = path.join(process.cwd(), "dist");
  app.use(express.static(distPath));
  app.get("*", (req, res) => {
    res.sendFile(path.join(distPath, "index.html"));
  });
}

app.listen(PORT, "0.0.0.0", () => {
  console.log(`[b-daab server] Full-stack engine listening on http.ingress:0.0.0.0:${PORT}`);
});
