import express, { Request, Response } from "express";
import { Readable } from "stream";
import fs from "fs";
import path from "path";
import cors from "cors";
import { stringify } from "querystring";
// import { version } from "os";
const app = express();
const PORT = process.env.PORT || 3000;
const update = { version: "1.0.5" };
app.use(express.json());
app.use(
  cors({
    origin: "*",
  })
);

// POST route for downloading the file
app.post("/download-updates", (req: Request, res: Response) => {
  try {
    const { file } = req.query;
    const fileName1 = String(file);
    console.log("file names---1", fileName1);
    // console.log("file names---2", fileName2);
    // const fileName2 = "RELEASES";
    const filePath1 = path.join(__dirname, "../update", fileName1);
    console.log("path of file 1--", filePath1);
    // const filePath2 = path.join(__dirname, "../update", fileName2);
    // console.log("file path of 2---", filePath2);

    // Check if files exist
    if (!fs.existsSync(filePath1)) {
      const missingFiles = [];
      if (!fs.existsSync(filePath1)) missingFiles.push(fileName1);
      // if (!fs.existsSync(filePath2)) missingFiles.push(fileName2);

      return res.status(404).json({
        success: false,
        message: `Files not found: ${missingFiles.join(", ")}`,
      });
    }

    const stats1 = fs.statSync(filePath1);
    // const stats2 = fs.statSync(filePath2);
    const totalSize = stats1.size;

    // Set headers for multi-part download
    res.setHeader("Content-Type", "application/octet-stream");
    res.setHeader("Content-Disposition", 'attachment; filename="files.bin"');
    res.setHeader("Content-Length", totalSize.toString());

    // Create streams for both files
    const fileStream1 = fs.createReadStream(filePath1);
    // const fileStream2 = fs.createReadStream(filePath2);

    // Pipe first file, then second file
    fileStream1.pipe(res, { end: true });

    // fileStream1.on("end", () => {
    //   fileStream2.pipe(res);
    // });

    // Handle stream errors for both files
    fileStream1.on("error", (error) => {
      console.error("File stream 1 error:", error);
      if (!res.headersSent) {
        res.status(500).json({
          success: false,
          message: "Error streaming file 1",
        });
      }
    });

    // fileStream2.on("error", (error) => {
    //   console.error("File stream 2 error:", error);
    //   if (!res.headersSent) {
    //     res.status(500).json({
    //       success: false,
    //       message: "Error streaming file 2",
    //     });
    //   }
    // });
  } catch (error) {
    console.error("Download error:", error);
    if (!res.headersSent) {
      res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  }
});
// isupdate availble
app.get("/check-updates", async (req, res) => {
  const clientVersion = req.query.clientVersion;
  const available = clientVersion !== update.version;

  const filesToDownload = ["updated.nupkg", "RELEASES"];
  console.log("check for update", {
    update,
    filesToDownload,
    clientVersion,
    available,
  });

  res.status(200).json({
    version: update.version,
    filesToDownload,
    available,
  });
});
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
