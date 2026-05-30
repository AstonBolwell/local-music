import React from "react";
import { colors, fonts } from "../../tokens";
import { TrackData } from "../../../types/track.types";
import { SearchBar } from "../search/SearchBar";
import { TrackList } from "../tracks/TrackList";
import { formatTotalDuration } from "../../utils/format";
import { Dot } from "lucide-react";

interface LibraryViewProps {
  tracks: TrackData[];
  filteredTracks: TrackData[];
  loading: boolean;
  search: string;
  onSearchChange: (q: string) => void;
  currentTrack: any;
  isPlaying: boolean;
  onPlayTrack: (track: TrackData) => void;
}

export const LibraryView: React.FC<LibraryViewProps> = ({
  tracks,
  filteredTracks,
  loading,
  search,
  onSearchChange,
  currentTrack,
  isPlaying,
  onPlayTrack,
}) => {

  // Purely computed layout properties on execution runtime
  const totalTracksFormatted = tracks.length.toLocaleString();
  const totalDurationFormatted = formatTotalDuration(
    tracks.reduce((sum, t) => sum + (t.duration || 0), 0)
  );

  return (
    <main style={styles.main}>
      <div style={styles.header}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <h2 style={styles.title}>LIBRARY</h2>
          {!loading && tracks.length > 0 && (
            <span style={styles.meta}>
              {totalTracksFormatted} tracks
              <Dot />
              {totalDurationFormatted}
            </span>
          )}
        </div>

        <SearchBar
          value={search}
          onChange={onSearchChange}
          resultCount={search.trim() ? filteredTracks.length : undefined}
          totalCount={search.trim() ? tracks.length : undefined}
        />
      </div>

      <div style={{ flex: 1, overflow: "hidden" }}>
        <TrackList
          tracks={filteredTracks}
          loading={loading}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          onPlay={onPlayTrack}
          searchActive={search.trim().length > 0}
        />
      </div>
    </main>
  );
};

const styles = {
  main: { flex: 1, display: "flex", flexDirection: "column" as const, minWidth: 0, background: colors.bg, overflow: "hidden" },
  header: { padding: "20px 24px 16px", borderBottom: `1px solid ${colors.borderSub}`, display: "flex", flexDirection: "column" as const, gap: 14, background: colors.bg },
  title: { margin: 0, fontSize: 22, fontFamily: fonts.display, letterSpacing: "0.06em", color: colors.textPrimary, lineHeight: 1 },
  meta: { fontSize: 12, color: colors.textMuted, fontWeight: 500, display: "flex", alignItems: "center" },
};