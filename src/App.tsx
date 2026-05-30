import React from "react";
import { AudioEngineProvider } from "./context/audio";
import { AppShell } from "./components/layout/AppShell";
import { Sidebar } from "./components/sidebar/Sidebar";
import { MainPanel } from "./components/layout/MainPanel";
import { NowPlayingBar } from "./components/nowplaying/NowPlayingBar";
import { useTracks } from "./hooks/useTracks";
import { ContextMenuProvider } from "./context/ContextMenuContext";
import { NavView } from "../types/global.types";
import { useArtists } from "./hooks/useArtists";

// Google Fonts — loaded once at the app root
const FONT_LINK =
  "https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:wght@400;500;600;700&display=swap";

function App() {
  const [activeView, setActiveView] = React.useState<NavView>("library");

  const { tracks, filteredTracks, albums, filteredAlbums, loading, search, setSearch } = useTracks();
  const artists = useArtists(tracks)

  return (
    <>
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link href={FONT_LINK} rel="stylesheet" />

      <AudioEngineProvider>
        <ContextMenuProvider>
        <AppShell
          sidebar={
            <Sidebar
              activeView={activeView}
              onViewChange={setActiveView}
            />
          }
          main={
            <MainPanel
              artists={artists}
              view={activeView}
              albums={albums}
              filteredAlbums={filteredAlbums}
              tracks={tracks}
              filteredTracks={filteredTracks}
              loading={loading}
              search={search}
              onSearchChange={setSearch}
            />
          }
          nowPlayingBar={<NowPlayingBar/>}
        />
        </ContextMenuProvider>
      </AudioEngineProvider>
    </>
  );
}

export default App;