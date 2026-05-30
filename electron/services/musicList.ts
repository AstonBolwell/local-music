import path from "path";
import { promises as fs } from "fs";
import { parseFile } from "music-metadata";
import { type TrackData } from "../../types/track.types";

const SUPPORTED_EXTENSIONS = new Set([
  ".mp3",
  ".flac",
  ".wav",
  ".m4a",
  ".aac",
  ".ogg",
  ".opus"
]);

async function walkDirectory(dir: string): Promise<string[]> {
  const entries = await fs.readdir(dir, { withFileTypes: true });

  const files = await Promise.all(
    entries.map(async (entry) => {
      const fullPath = path.join(dir, entry.name);

      if (entry.isDirectory()) {
        return walkDirectory(fullPath);
      }

      return fullPath;
    })
  );

  return files.flat();
}

function isValidTrack(track: TrackData): boolean {
  if (!track.path) return false;

  // broken or empty file
  if (!track.sizeBytes || track.sizeBytes <= 1024) return false;

  // duration checks (most important for player stability)
  if (
    typeof track.duration !== "number" ||
    !isFinite(track.duration) ||
    track.duration <= 0.3
  ) {
    return false;
  }

  // sanity check: NaN-safe
  if (Number.isNaN(track.duration)) return false;

  return true;
}

export async function getTrackList(folder: string): Promise<TrackData[]> {
  const allFiles = await walkDirectory(folder);

  const audioFiles = allFiles.filter((file) =>
    SUPPORTED_EXTENSIONS.has(path.extname(file).toLowerCase())
  );

  const tracks = await Promise.all(
    audioFiles.map(async (filePath) => {
      try {
        const stats = await fs.stat(filePath);

        if (stats.size === 0) return null;

        const metadata = await parseFile(filePath, {
          skipCovers: false,
        });

        const common = metadata?.common;
        const format = metadata?.format;
        const picture = common?.picture?.[0];

        const track: TrackData = {
          id: Buffer.from(filePath).toString("base64"),

          title:
            common?.title ??
            path.basename(filePath, path.extname(filePath)),

          artist: common?.artist ?? "Unknown Artist",
          album: common?.album ?? null,
          albumArtist: common?.albumartist ?? null,
          genre: common?.genre ?? [],
          year: common?.year ?? null,
          trackNumber: common?.track.no ?? null,
          trackTotal: common?.track.of ?? null,
          discNumber: common?.disk.no ?? null,
          discTotal: common?.disk.of ?? null,

          duration: format?.duration ?? 0,
          bitrate: format?.bitrate ?? null,
          sampleRate: format?.sampleRate ?? null,
          channels: format?.numberOfChannels ?? null,
          codec: format?.codec ?? null,
          container: format?.container ?? null,
          lossless: format?.lossless ?? false,

          composer: common?.composer ?? [],
          bpm: common?.bpm ?? null,

          artwork: picture
            ? {
                data: picture.data,
                format: picture.format,
              }
            : null,

          fileName: path.basename(filePath),
          extension: path.extname(filePath),
          sizeBytes: stats.size,

          createdAt: stats.birthtimeMs,
          modifiedAt: stats.mtimeMs,

          path: filePath,

          uri: `file://${filePath.replace(/\\/g, "/")}`,
        };

        return isValidTrack(track) ? track : null;
      } catch (err) {
        console.warn("Skipping corrupt track:", filePath, err);
        return null;
      }
    })
  );

  return tracks.filter((t): t is TrackData => t !== null);
}