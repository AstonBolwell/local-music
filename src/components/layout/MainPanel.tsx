import React, { useEffect } from "react";
import { AlbumsView } from "./AlbumsView";
import { LibraryView } from "./LibraryView";
import { TrackData } from "../../../types/track.types";
import { useAudioEngineContext } from "../../context/audio";
import { AlbumData } from "../../hooks/useTracks";
import { NavView } from "../../../types/global.types";
import { ArtistsView } from "./ArtistsView";
import { ArtistData } from "../../hooks/useArtists";

interface MainPanelProps {
  view: NavView;
  loading: boolean;
  search: string;
  onSearchChange: (q: string) => void;
  tracks?: TrackData[];
  filteredTracks?: TrackData[];
  albums?: AlbumData[];
  filteredAlbums?: AlbumData[];
  artists?: ArtistData[];
}

export const MainPanel: React.FC<MainPanelProps> = ({
  view,
  loading,
  search,
  onSearchChange,
  tracks = [],
  filteredTracks = [],
  albums = [],
  filteredAlbums = [],
  artists = [],
}) => {
  const { player, play, togglePlay, loadQueue } = useAudioEngineContext();
  const { currentTrack, isPlaying } = player;

  useEffect(() => {
    if (tracks.length > 0) {
      loadQueue(tracks);
    }
  }, [tracks]);

  const handlePlayTrack = React.useCallback(
    (track: TrackData) => {
      if (currentTrack?.id === track.id) {
        togglePlay();
      } else {
        play(track as any);
      }
    },
    [currentTrack, play, togglePlay]
  );

  return (
    <div
      style={{
        flex: 1,
        position: "relative",
        minHeight: 0,
      }}
    >
      {/* Library */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: view === "library" ? "flex" : "none",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        <LibraryView
          tracks={tracks}
          filteredTracks={filteredTracks}
          loading={loading}
          search={search}
          onSearchChange={onSearchChange}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          onPlayTrack={handlePlayTrack}
        />
      </div>

      {/* Albums */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: view === "albums" ? "flex" : "none",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        <AlbumsView
          loading={loading}
          search={search}
          onSearchChange={onSearchChange}
          albums={filteredAlbums}
          totalCount={albums.length}
        />
      </div>

      {/* Artists */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: view === "artists" ? "flex" : "none",
          flexDirection: "column",
          minHeight: 0,
        }}
      >
        <ArtistsView
          loading={loading}
          search={search}
          onSearchChange={onSearchChange}
          artists={artists}
          totalCount={artists.length}
        />
      </div>
    </div>
  );
};