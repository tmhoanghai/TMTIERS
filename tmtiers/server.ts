import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import dotenv from "dotenv";
import { spawn } from "child_process";

dotenv.config();

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes - Using Python for authentication to keep secrets secure on the backend
  app.post("/api/admin/login", (req, res) => {
    const { password } = req.body;
    
    // Call Python script to verify password
    const pythonProcess = spawn("python3", ["auth.py"]);
    
    let output = "";
    pythonProcess.stdout.on("data", (data) => {
      output += data.toString();
    });

    // Send password to Python via stdin
    pythonProcess.stdin.write(JSON.stringify({ password }));
    pythonProcess.stdin.end();

    pythonProcess.on("close", (code) => {
      try {
        const result = JSON.parse(output);
        if (result.success) {
          res.json({ success: true });
        } else {
          res.status(401).json({ success: false, message: result.message || "Sai mật khẩu" });
        }
      } catch (e) {
        console.error("Python auth error:", e, output);
        res.status(500).json({ success: false, message: "Lỗi hệ thống xác thực" });
      }
    });
  });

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
    console.log(`Server running on port ${PORT}`);
  });
}

startServer();
