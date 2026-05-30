export interface TrackArtwork {
    data: Uint8Array;
    format: string;
  }
  
  export interface TrackData {
    id: string;
  
    title: string;
    artist: string;
  
    album: string | null;
    albumArtist: string | null;
  
    genre: string[];
  
    year: number | null;
  
    trackNumber: number | null;
    trackTotal: number | null;
  
    discNumber: number | null;
    discTotal: number | null;
  
    duration: number;
  
    bitrate: number | null;
    sampleRate: number | null;
    channels: number | null;
  
    codec: string | null;
    container: string | null;
  
    lossless: boolean;
  
    composer: string[];
  
    bpm: number | null;
  
    artwork: TrackArtwork | null;
  
    fileName: string;
    extension: string;
  
    sizeBytes: number;
  
    createdAt: number;
    modifiedAt: number;
  
    path: string;
  
    // Playable resource URI
    uri: string;
  }