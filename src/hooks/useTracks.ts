import { useEffect, useMemo, useState } from "react";
import { TrackData, TrackArtwork } from "../../types/track.types";

export interface AlbumData {
  id: string; // Now based purely on the lowercase album name
  title: string;
  artist: string; // Dynamically switches to "Various Artists" if tracks don't share the same artist
  trackCount: number;
  single: boolean;
  coverArt?: TrackArtwork;
}

interface UseTracksResult {
  tracks: TrackData[];
  filteredTracks: TrackData[];
  albums: AlbumData[];
  filteredAlbums: AlbumData[];
  loading: boolean;
  error: string | null;
  musicFolder: string;
  search: string;
  setSearch: (q: string) => void;
}

export function useTracks(): UseTracksResult {
  const [tracks, setTracks] = useState<TrackData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [musicFolder, setMusicFolder] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    async function load() {
      try {
        const [folder, trackList] = await Promise.all([
          window.api.getMusicFolder(),
          window.api.getTrackList(),
        ]);
        setMusicFolder(folder);
        setTracks(trackList);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load tracks");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const filteredTracks = useMemo(() => {
    const q = search.toLowerCase().trim();
    if (!q) return tracks;
    return tracks.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.artist.toLowerCase().includes(q) ||
        t.album?.toLowerCase().includes(q)
    );
  }, [tracks, search]);

  // Congregate tracks purely based on the album string name
  const congregateAlbums = (trackArray: TrackData[]): AlbumData[] => {
    const albumMap = new Map<string, AlbumData & { _trackIds: Set<string> }>();
  
    trackArray.forEach((track) => {
      const albumTitle = track.album;
      const trackArtist = track.artist;
  
      // If no album metadata at all, treat as its own single bucket
      const isUnknownAlbum = !albumTitle || albumTitle.trim() === "";
      const albumKey = isUnknownAlbum
        ? `__single__${track.id}`
        : albumTitle.toLowerCase().trim();
  
      if (!albumMap.has(albumKey)) {
        albumMap.set(albumKey, {
          id: albumKey,
          title: albumTitle || (isUnknownAlbum ? track.title : "Unknown Album"),
          single: isUnknownAlbum || (albumTitle === track.title),
          artist: trackArtist || "Unknown Artist",
          trackCount: 1,
          coverArt: track.artwork || undefined,
          _trackIds: new Set([track.id]),
        });
      } else {
        const existing = albumMap.get(albumKey)!;
  
        existing.trackCount += 1;
        existing.single = false;
        existing._trackIds.add(track.id);
  
        // Keep "Various Artists" logic only if we actually have valid artists
        if (
          trackArtist &&
          existing.artist &&
          existing.artist !== "Various Artists" &&
          existing.artist !== trackArtist
        ) {
          existing.artist = "Various Artists";
        }
      }
    });
  
    const albums = Array.from(albumMap.values()).map((album) => {
      const isSingle = !!album.single;
    
      const { _trackIds, ...clean } = album;
    
      return {
        ...clean,
        isSingle,
      };
    });
    
    albums.sort((a, b) => {
      // 1. Singles ALWAYS last
      if (a.isSingle !== b.isSingle) {
        return a.isSingle ? 1 : -1;
      }
    
      // 2. Non-singles: sort by track count (descending)
      return (b.trackCount ?? 0) - (a.trackCount ?? 0);
    });
  
    return albums;
  };

  const albums = useMemo(() => congregateAlbums(tracks), [tracks]);
  const filteredAlbums = useMemo(() => congregateAlbums(filteredTracks), [filteredTracks]);

  return { 
    tracks, 
    filteredTracks, 
    albums, 
    filteredAlbums,
    loading, 
    error, 
    musicFolder, 
    search, 
    setSearch 
  };
}