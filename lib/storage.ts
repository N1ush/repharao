import { writeFile, readFile, mkdir, unlink } from "fs/promises";
import { existsSync } from "fs";
import path from "path";

const UPLOAD_DIR = path.join(process.cwd(), "uploads", "voice-messages");

export async function ensureUploadDir() {
  if (!existsSync(UPLOAD_DIR)) {
    await mkdir(UPLOAD_DIR, { recursive: true });
  }
}

export async function saveAudioFile(id: string, buffer: Buffer, ext: string): Promise<string> {
  await ensureUploadDir();
  const fileName = `${id}.${ext}`;
  const filePath = path.join(UPLOAD_DIR, fileName);
  await writeFile(filePath, buffer);
  return fileName;
}

export async function readAudioFile(fileName: string): Promise<Buffer> {
  const filePath = path.join(UPLOAD_DIR, fileName);
  return readFile(filePath);
}

export async function deleteAudioFile(fileName: string): Promise<void> {
  const filePath = path.join(UPLOAD_DIR, fileName);
  try {
    await unlink(filePath);
  } catch {
    // ignore if file doesn't exist
  }
}

export function getMimeTypeExtension(mimeType: string): string {
  const map: Record<string, string> = {
    "audio/webm": "webm",
    "audio/webm;codecs=opus": "webm",
    "audio/ogg": "ogg",
    "audio/ogg;codecs=opus": "ogg",
    "audio/mp4": "mp4",
    "audio/mpeg": "mp3",
    "audio/wav": "wav",
  };
  return map[mimeType] ?? "webm";
}
