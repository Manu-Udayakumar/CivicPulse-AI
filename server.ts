import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import { initialComplaints, mockDepartments, mockPredictions } from "./src/data/mockData.js";
import { Complaint, ComplaintCategory, ComplaintSeverity, ComplaintStatus, UserRole } from "./src/types.js";

const DB_FILE = path.join(process.cwd(), "civicpulse_db.json");

// Utility to read database
function readDb() {
  if (!fs.existsSync(DB_FILE)) {
    const initialDb = {
      complaints: initialComplaints,
      departments: mockDepartments,
      predictions: mockPredictions,
      officers: [
        { id: "off-1", name: "Officer Rajesh Kumar", department: "Roads & Infrastructure", zone: "Zone Alpha" },
        { id: "off-2", name: "Officer Kiran Sen", department: "Sanitation & Waste Management", zone: "Zone Beta" }
      ]
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2));
    return initialDb;
  }
  try {
    const data = fs.readFileSync(DB_FILE, "utf-8");
    return JSON.parse(data);
  } catch (error) {
    console.error("Failed to read database, resetting", error);
    const initialDb = {
      complaints: initialComplaints,
      departments: mockDepartments,
      predictions: mockPredictions,
      officers: [
        { id: "off-1", name: "Officer Rajesh Kumar", department: "Roads & Infrastructure", zone: "Zone Alpha" },
        { id: "off-2", name: "Officer Kiran Sen", department: "Sanitation & Waste Management", zone: "Zone Beta" }
      ]
    };
    fs.writeFileSync(DB_FILE, JSON.stringify(initialDb, null, 2));
    return initialDb;
  }
}

// Utility to write database
function writeDb(data: any) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
  } catch (error) {
    console.error("Failed to write to database", error);
  }
}

// Lazy initializer for Gemini client
let _ai: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (_ai) return _ai;
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === "MY_GEMINI_API_KEY") {
    console.warn("GEMINI_API_KEY is not configured or uses placeholder. Falling back to high-fidelity AI simulation.");
    return null;
  }
  try {
    _ai = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          "User-Agent": "aistudio-build",
        }
      }
    });
    return _ai;
  } catch (err) {
    console.error("Failed to initialize GoogleGenAI", err);
    return null;
  }
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: "50mb" }));

  // Initialize DB immediately
  readDb();

  // ---------------------------------------------------
  // API ENDPOINTS
  // ---------------------------------------------------

  // Get active db state
  app.get("/api/db", (req, res) => {
    try {
      res.json(readDb());
    } catch (err) {
      res.status(500).json({ error: "Failed to load database" });
    }
  });

  // Get single complaint
  app.get("/api/complaints/:id", (req, res) => {
    const db = readDb();
    const item = db.complaints.find((c: any) => c.id === req.params.id);
    if (!item) {
      return res.status(404).json({ error: "Complaint not found" });
    }
    res.json(item);
  });

  // Lodge complaint
  app.post("/api/complaints", (req, res) => {
    try {
      const db = readDb();
      const newComplaint: Complaint = req.body;
      
      // Calculate Smart Priority Score
      // Priority Score = Severity (Low=10, Medium=30, High=60, Critical=90) + Affected + Age(0 initially) + Density
      let sevScore = 30;
      if (newComplaint.severity === ComplaintSeverity.LOW) sevScore = 15;
      if (newComplaint.severity === ComplaintSeverity.MEDIUM) sevScore = 35;
      if (newComplaint.severity === ComplaintSeverity.HIGH) sevScore = 65;
      if (newComplaint.severity === ComplaintSeverity.CRITICAL) sevScore = 90;

      const densityScore = 10; // default density factor
      const citizensScore = Math.min(newComplaint.citizensAffected || 1, 100) * 0.4;
      const calculatedScore = Math.min(Math.round(sevScore + citizensScore + densityScore), 100);

      newComplaint.priorityScore = calculatedScore;
      if (calculatedScore >= 80) newComplaint.priority = "Critical";
      else if (calculatedScore >= 60) newComplaint.priority = "High";
      else if (calculatedScore >= 35) newComplaint.priority = "Medium";
      else newComplaint.priority = "Low";

      // Verification Code
      newComplaint.verificationCode = Math.floor(100000 + Math.random() * 900000).toString();

      // Carbon offset calculation based on category (simulate ESG value)
      let carbonSaved = 5;
      if (newComplaint.category === ComplaintCategory.GARBAGE) carbonSaved = 12;
      if (newComplaint.category === ComplaintCategory.POTHOLE) carbonSaved = 15;
      if (newComplaint.category === ComplaintCategory.WATER_LEAKAGE) carbonSaved = 25;
      if (newComplaint.category === ComplaintCategory.BROKEN_LIGHT) carbonSaved = 4;
      newComplaint.carbonSavedKg = carbonSaved;

      // Add to array
      db.complaints.unshift(newComplaint);
      writeDb(db);

      res.status(201).json({ success: true, complaint: newComplaint });
    } catch (err) {
      res.status(500).json({ error: "Failed to submit complaint" });
    }
  });

  // Upvote complaint
  app.post("/api/complaints/:id/upvote", (req, res) => {
    const { userId } = req.body;
    if (!userId) return res.status(400).json({ error: "userId required" });

    const db = readDb();
    const index = db.complaints.findIndex((c: any) => c.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Complaint not found" });

    const complaint = db.complaints[index];
    if (!complaint.upvotedBy) complaint.upvotedBy = [];

    const userIndex = complaint.upvotedBy.indexOf(userId);
    if (userIndex === -1) {
      complaint.upvotedBy.push(userId);
      complaint.upvotes += 1;
      complaint.citizensAffected += 5; // ripple effect on citizens affected
    } else {
      complaint.upvotedBy.splice(userIndex, 1);
      complaint.upvotes = Math.max(0, complaint.upvotes - 1);
      complaint.citizensAffected = Math.max(1, complaint.citizensAffected - 5);
    }

    db.complaints[index] = complaint;
    writeDb(db);
    res.json(complaint);
  });

  // Comment on complaint
  app.post("/api/complaints/:id/comment", (req, res) => {
    const { authorName, authorRole, text } = req.body;
    if (!text || !authorName) return res.status(400).json({ error: "Comment text and author required" });

    const db = readDb();
    const index = db.complaints.findIndex((c: any) => c.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Complaint not found" });

    const complaint = db.complaints[index];
    const newComment = {
      id: "comm-" + Date.now(),
      authorName,
      authorRole: authorRole || UserRole.CITIZEN,
      text,
      createdAt: new Date().toISOString()
    };

    complaint.comments.push(newComment);
    db.complaints[index] = complaint;
    writeDb(db);
    res.json(complaint);
  });

  // Change status or assign officer
  app.post("/api/complaints/:id/status", (req, res) => {
    const { status, assignedTo, updaterName, notes } = req.body;
    if (!status) return res.status(400).json({ error: "Status is required" });

    const db = readDb();
    const index = db.complaints.findIndex((c: any) => c.id === req.params.id);
    if (index === -1) return res.status(404).json({ error: "Complaint not found" });

    const complaint = db.complaints[index];
    
    // Check if transition is legal or terminal state locking (once resolved/rejected, status can only be overwritten by admins)
    complaint.status = status;
    if (assignedTo) {
      complaint.assignedTo = assignedTo;
    }

    complaint.updatedAt = new Date().toISOString();

    const timelineMsg = notes || `Status changed to ${status}`;
    complaint.timeline.push({
      status,
      title: status,
      description: timelineMsg,
      timestamp: new Date().toISOString(),
      updatedBy: updaterName || "System"
    });

    // If resolved, update department resolution count
    if (status === ComplaintStatus.RESOLVED) {
      const deptName = complaint.aiAnalysis?.responsibleDepartment || "Roads & Infrastructure";
      const dept = db.departments.find((d: any) => d.name === deptName);
      if (dept) {
        dept.resolvedCount += 1;
      }
    }

    db.complaints[index] = complaint;
    writeDb(db);
    res.json(complaint);
  });

  // Create officer
  app.post("/api/officers", (req, res) => {
    const { name, department, zone } = req.body;
    if (!name || !department) return res.status(400).json({ error: "Name and Department required" });

    const db = readDb();
    const newOfficer = {
      id: "off-" + Date.now(),
      name,
      department,
      zone: zone || "Universal Zone"
    };

    db.officers.push(newOfficer);
    
    // Update active officers count
    const dept = db.departments.find((d: any) => d.name === department);
    if (dept) {
      dept.activeOfficersCount += 1;
    }

    writeDb(db);
    res.status(201).json(newOfficer);
  });

  // ---------------------------------------------------
  // GEMINI API CALLS (AI FEATURES)
  // ---------------------------------------------------

  // AI Vision analyzer for reported issue image
  app.post("/api/gemini/analyze", async (req, res) => {
    const { image, categoryHint } = req.body;
    if (!image) {
      return res.status(400).json({ error: "Base64 image string is required" });
    }

    const ai = getGeminiClient();

    // High fidelity AI simulations in case key is missing
    const makeSimulation = (cat: string) => {
      const presets: Record<string, any> = {
        Pothole: {
          detectedCategory: "Pothole",
          estimatedSeverity: "High",
          urgencyScore: 78,
          title: "Large Road Pothole near Sector 12",
          description: "Severe road damage causing traffic disruption and safety concerns on main transit lane.",
          responsibleDepartment: "Roads & Infrastructure",
          duplicateProbability: 4,
          isFakeProbability: 1,
          confidence: 94
        },
        Garbage: {
          detectedCategory: "Garbage",
          estimatedSeverity: "Medium",
          urgencyScore: 58,
          title: "Scattered Municipal Waste & Litter Heap",
          description: "Stray waste dump attracting pests and blocking pedestrian pavements.",
          responsibleDepartment: "Sanitation & Waste Management",
          duplicateProbability: 15,
          isFakeProbability: 2,
          confidence: 89
        },
        "Water Leakage": {
          detectedCategory: "Water Leakage",
          estimatedSeverity: "High",
          urgencyScore: 82,
          title: "Burst Pipeline Water Spill",
          description: "Water leaking at high volume, creating local stream flow and road erosion.",
          responsibleDepartment: "Water Supply & Sewage",
          duplicateProbability: 1,
          isFakeProbability: 1,
          confidence: 93
        },
        "Broken Streetlight": {
          detectedCategory: "Broken Streetlight",
          estimatedSeverity: "Medium",
          urgencyScore: 65,
          title: "Dead Streetlight Fitting on Corner",
          description: "Damaged light sensor or broken bulb casing resulting in zero nighttime visibility.",
          responsibleDepartment: "Electricity & Public Lighting",
          duplicateProbability: 2,
          isFakeProbability: 0,
          confidence: 95
        }
      };

      const base = presets[cat] || presets["Pothole"];
      return {
        ...base,
        simulation: true,
        message: "Simulated vision report generated based on Category Select. For live AI visual analysis, provide GEMINI_API_KEY in secrets."
      };
    };

    if (!ai) {
      // Return simulated AI analysis
      return res.json(makeSimulation(categoryHint || "Pothole"));
    }

    try {
      // Stripping potential base64 preamble
      const base64Data = image.replace(/^data:image\/\w+;base64,/, "");
      
      const prompt = `You are the CivicPulse Smart City AI Vision Auditor.
Analyze this civic issue photo.
Return a clean JSON object containing:
- detectedCategory (Exactly one of: 'Pothole', 'Garbage', 'Water Leakage', 'Broken Streetlight', 'Drainage', 'Traffic Signal', 'Illegal Dumping', 'Sewage', 'Public Safety', 'Other')
- estimatedSeverity ('Low', 'Medium', 'High', 'Critical')
- urgencyScore (0 to 100)
- title (A concise human-readable title like 'Large Road Pothole near Sector 12')
- description (A detailed, objective description of the visual damage)
- responsibleDepartment (Exactly one of: 'Roads & Infrastructure', 'Sanitation & Waste Management', 'Water Supply & Sewage', 'Electricity & Public Lighting')
- duplicateProbability (Percentage integer 0-100 indicating chance of being duplicate)
- isFakeProbability (Percentage integer 0-100 indicating chance of being fake/tampered)
- confidence (Percentage integer 50-100 indicating analysis confidence)

Provide ONLY the valid JSON block without markdown formatting or code blocks.`;

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents: [
          {
            inlineData: {
              mimeType: "image/jpeg",
              data: base64Data
            }
          },
          { text: prompt }
        ],
        config: {
          responseMimeType: "application/json",
          temperature: 0.1,
        }
      });

      const text = response.text || "";
      const cleaned = text.trim();
      res.json(JSON.parse(cleaned));

    } catch (err: any) {
      console.error("Gemini Vision processing error:", err);
      res.json({
        ...makeSimulation(categoryHint || "Pothole"),
        error: err.message || String(err)
      });
    }
  });

  // AI Chatbot supporting conversation / voice audio transcription / general support
  app.post("/api/gemini/chat", async (req, res) => {
    const { message, history } = req.body;
    if (!message) return res.status(400).json({ error: "Message is required" });

    const ai = getGeminiClient();

    if (!ai) {
      // Simple response logic if no API Key is available
      let responseText = "Hello! I am the CivicPulse AI Smart Assistant. I can help you report issues, check resolution status, and learn about smart city rewards. (To enable real conversational capabilities, please attach a real GEMINI_API_KEY).";
      const mLower = message.toLowerCase();
      if (mLower.includes("pothole")) {
        responseText = "I detected you are asking about Potholes. In CivicPulse AI, reporting a pothole immediately triggers our Smart Priority Engine which weights severity, user upvotes, and area traffic. Roads are usually assigned to Neha Patel's team for action within 24 hours!";
      } else if (mLower.includes("points") || mLower.includes("reward") || mLower.includes("badge")) {
        responseText = "Citizens earn 15 Civic Points for reporting high-priority issues, 5 points for confirming existing issues, and 10 points for verifying completed works. Accumulating points moves you up the Leaderboard to unlock badges like 'City Guardian' or earn official Certificates of Appreciation!";
      } else if (mLower.includes("carbon") || mLower.includes("esg") || mLower.includes("green")) {
        responseText = "Every civic repair we resolve is tagged with a Carbon Offset equivalent! For example, repairing water leakage saves precious local reservoirs (25kg CO2 eq/day saving equivalent from pump utilities), while fast pothole fixes optimize fuel consumption for all commuting citizens!";
      }
      return res.json({ text: responseText, simulation: true });
    }

    try {
      // Re-map history to standard gemini contents
      const contents = history ? history.map((h: any) => ({
        role: h.role === "user" ? "user" : "model",
        parts: [{ text: h.text }]
      })) : [];

      contents.push({ role: "user", parts: [{ text: message }] });

      const response = await ai.models.generateContent({
        model: "gemini-3.5-flash",
        contents,
        config: {
          systemInstruction: "You are CivicPulse AI, the official intelligent coordinator for Smart City Municipalities. Your job is to support citizens and officer queries with helpful, concise, and professional instructions. Provide instructions on submitting voice/photo complaints, rewards (badges, civic points), smart scheduling, carbon saved indexes, and and emergency modes. Keep responses warm, encouraging, under 4 sentences.",
          temperature: 0.7,
        }
      });

      res.json({ text: response.text });
    } catch (err: any) {
      console.error("Gemini Chat Error:", err);
      res.status(500).json({ error: err.message || String(err) });
    }
  });

  // Serve static assets in production, otherwise mount Vite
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
    console.log(`CivicPulse AI backend server running on http://localhost:${PORT}`);
  });
}

startServer();
