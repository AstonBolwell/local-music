import { useEffect, useRef, useState } from "react";
import { TrackData } from "../../types/track.types";

export interface ArtistData {
  name: string;
  trackCount: number;
  thumb: string;
  id?: string;
  genre?: string;
}

export function useArtists(tracks: TrackData[]) {
  const [artists, setArtists] = useState<ArtistData[]>([]);
  const cache = useRef<Map<string, any>>(new Map());

  const fetchArtist = async (name: string) => {
    const key = name.toLowerCase().trim();

    if (cache.current.has(key)) {
      return cache.current.get(key);
    }

    try {
      const res = await fetch(
        `https://www.theaudiodb.com/api/v1/json/123/search.php?s=${encodeURIComponent(
          name
        )}`
      );

      const json = await res.json();
      const artist = json?.artists?.[0] ?? null;

      cache.current.set(key, artist);
      return artist;
    } catch {
      cache.current.set(key, null);
      return null;
    }
  };

  useEffect(() => {
    let cancelled = false;

    const run = async () => {
      const tempMap = new Map<
        string,
        { api: any; trackCount: number }
      >();

      for (const track of tracks) {
        if (!track.artist) continue;

        // split ONLY by commas (ignore & entirely)
        const parts = track.artist.split(",");

        for (const raw of parts) {
          const name = raw.trim();
          if (!name) continue;

          const api = await fetchArtist(name);

          // HARD RULE: must exist + must have thumbnail
          if (!api?.strArtistThumb) continue;

          const key = api.idArtist ?? name.toLowerCase();

          if (!tempMap.has(key)) {
            tempMap.set(key, {
              api,
              trackCount: 1,
            });
          } else {
            tempMap.get(key)!.trackCount += 1;
          }
        }
      }

      const result: ArtistData[] = Array.from(tempMap.values())
        .map(({ api, trackCount }) => ({
          name: api.strArtist,
          trackCount,
          thumb: api.strArtistThumb,
          id: api.idArtist,
          genre: api.strGenre || undefined,
        }))
        .sort((a, b) => b.trackCount - a.trackCount);

      if (!cancelled) {
        setArtists(result);
      }
    };

    if (tracks.length) run();
    else setArtists([]);

    return () => {
      cancelled = true;
    };
  }, [tracks]);

  return artists;
}