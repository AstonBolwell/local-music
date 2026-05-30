import React, { useState } from "react";
import { colors, fonts } from "../../tokens";
import { SearchBar } from "../search/SearchBar";
import { AlbumArt } from "../common/AlbumArt";
import { Dot } from "lucide-react";
import { AlbumData } from "../../hooks/useTracks";

interface AlbumsViewProps {
  albums: AlbumData[];
  totalCount: number;
  loading: boolean;
  search: string;
  onSearchChange: (q: string) => void;
}

export const AlbumsView: React.FC<AlbumsViewProps> = ({
  albums,
  totalCount,
  loading,
  search,
  onSearchChange,
}) => {
  const [isGridView, setIsGridView] = useState(true);

  return (
    <main style={styles.main}>
      {/* Upper Main Header */}
      <div style={styles.header}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <h2 style={styles.title}>ALBUMS</h2>
          {!loading && totalCount > 0 && (
            <span style={styles.meta}>
                {(totalCount - albums.filter(a => a.single).length).toLocaleString()} albums
                <Dot/>
                {(albums.filter(a => a.single).length).toLocaleString()} singles
            </span>
          )}
        </div>

        <SearchBar
          value={search}
          onChange={onSearchChange}
          resultCount={search.trim() ? albums.length : undefined}
          totalCount={search.trim() ? totalCount : undefined}
        />
      </div>

      {/* Sub-Header Actions Bar (Below the divider) */}
      <div style={styles.actionBar}>
        <div style={styles.toggleContainer}>
          <button
            onClick={() => setIsGridView(true)}
            style={{
              ...styles.toggleBtn,
              color: isGridView ? colors.textPrimary : colors.textMuted,
              background: isGridView ? colors.borderSub : "transparent",
            }}
            title="Grid view"
          >
            ⊞ Grid
          </button>
          <button
            onClick={() => setIsGridView(false)}
            style={{
              ...styles.toggleBtn,
              color: !isGridView ? colors.textPrimary : colors.textMuted,
              background: !isGridView ? colors.borderSub : "transparent",
            }}
            title="List view"
          >
            ☰ List
          </button>
        </div>
      </div>

      {/* Main Scroll Content */}
      <div 
        style={{ flex: 1, overflowY: "auto" }}
      >
        {loading ? (
          <div style={{ padding: 24, color: colors.textMuted }}>Loading albums...</div>
        ) : (
          <div style={isGridView ? styles.grid : styles.listViewContainer}>
            {albums.map((album) => (
              <div 
                key={album.id} 
                style={isGridView ? styles.card : styles.listItem}
              >
                <div style={isGridView ? { width: "100%" } : { width: 44, height: 44, flexShrink: 0 }}>
                  <AlbumArt size={isGridView ? "fill" : 44} artwork={album.coverArt}/>
                </div>
                
                <div style={{ minWidth: 0, display: "flex", flexDirection: "column", justifyContent: "center" }}>
                  <div style={styles.albumTitle}>{album.title}</div>
                  <div style={styles.albumArtist}>{album.single ? "Single • ":""}{album.artist}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
};

const styles = {
  main: { flex: 1, display: "flex", flexDirection: "column" as const, minWidth: 0, background: colors.bg, overflow: "hidden" },
  header: { padding: "20px 24px 16px", borderBottom: `1px solid ${colors.borderSub}`, display: "flex", flexDirection: "column" as const, gap: 14, background: colors.bg },
  title: { margin: 0, fontSize: 22, fontFamily: fonts.display, letterSpacing: "0.06em", color: colors.textPrimary, lineHeight: 1 },
  meta: { fontSize: 12, color: colors.textMuted, fontWeight: 500, display: "flex", alignItems: "center" },
  
  // Dedicated sub-header toolbar below the main divider line
  actionBar: {
    padding: "10px 24px",
    display: "flex",
    justifyContent: "flex-end", // Align controls to the right side
    alignItems: "center",
    background: colors.bg,
  },
  toggleContainer: {
    display: "flex",
    gap: 4,
    background: colors.bg,
    border: `1px solid ${colors.borderSub}`,
    borderRadius: 4,
    padding: 2,
  },
  toggleBtn: {
    border: "none",
    padding: "4px 10px",
    borderRadius: 3,
    fontSize: 12,
    fontWeight: 500,
    cursor: "pointer",
    display: "flex",
    alignItems: "center",
    gap: 6,
    transition: "all 0.15s ease",
  },

  // Grid Structure
  grid: {
    padding: "12px 24px 24px", // Tighter top padding since the action bar provides spacing
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
    gap: 24,
  },
  card: {
    background: colors.borderSub,
    padding: 16,
    borderRadius: 6,
    display: "flex",
    flexDirection: "column" as const,
    gap: 12,
  },

  // List Structure
  listViewContainer: {
    padding: "4px 24px 24px",
    display: "flex",
    flexDirection: "column" as const,
  },
  listItem: {
    display: "flex",
    alignItems: "center",
    gap: 16,
    padding: "10px 12px",
    borderRadius: 4,
    borderBottom: `1px solid ${colors.borderSub}33`,
    background: "transparent",
  },

  // Typography
  albumTitle: {
    color: colors.textPrimary,
    fontWeight: 600,
    fontSize: 14,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap" as const,
  },
  albumArtist: {
    color: colors.textMuted,
    fontSize: 12,
    marginTop: 2,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap" as const,
  },
};