import React from "react";
import { TrackData } from "../../../types/track.types";
import { TrackRow } from "./TrackRow";
import { TrackListHeader } from "./TrackListHeader";
import { LoadingSpinner } from "../common/LoadingSpinner";
import { EmptyState } from "../common/EmptyState";
import { Music2, Search } from "lucide-react";

interface TrackListProps {
  tracks: TrackData[];
  loading: boolean;
  currentTrack: TrackData | null;
  isPlaying: boolean;
  onPlay: (track: TrackData) => void;
  searchActive?: boolean;
  containerRef?: any;
  onContainerScroll?: () => void
}

export const TrackList: React.FC<TrackListProps> = ({
  tracks,
  loading,
  currentTrack,
  isPlaying,
  onPlay,
  searchActive = false,
}) => {
  if (loading) {
    return <LoadingSpinner message="Scanning your library..." />;
  }

  if (tracks.length === 0) {
    return searchActive ? (
      <EmptyState
        Icon={Search}
        title="No results"
        subtitle="Try a different search term"
      />
    ) : (
      <EmptyState
        Icon={Music2}
        title="No tracks found"
        subtitle="Make sure your music folder has audio files"
      />
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", height: "100%" }}>
      <div
        style={{
          flex: 1,
          overflowY: "auto",
        }}
      >
        <TrackListHeader />
        <div style={{width: "100%", height: 8}}></div>
        {tracks.map((track, i) => (
          <TrackRow
            key={track.id}
            track={track}
            index={i}
            isActive={currentTrack?.id === track.id}
            isPlaying={isPlaying && currentTrack?.id === track.id}
            onPlay={onPlay}
          />
        ))}
        <div style={{width: "100%", height: 32}}></div>
      </div>
    </div>
  );
};