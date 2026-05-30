import { app } from "electron";
import path from "path";
import { promises as fs } from "fs";

const FOLDER_NAME = "LOCAL MUSIC";

export async function getOrCreateMusicFolder(): Promise<string> {
  // 1. Get OS Music directory
  const musicPath = app.getPath("music");

  // 2. Build target folder path
  const targetPath = path.join(musicPath, FOLDER_NAME);

  try {
    // 3. Check if it exists
    await fs.access(targetPath);
  } catch {
    // 4. If not, create it
    await fs.mkdir(targetPath, { recursive: true });
    console.log("Created music folder:", targetPath);
  }

  return targetPath;
}