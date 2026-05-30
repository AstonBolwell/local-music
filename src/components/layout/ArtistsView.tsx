import React from "react";
import { colors, fonts } from "../../tokens";
import { SearchBar } from "../search/SearchBar";
import { Dot, Filter } from "lucide-react";
import { ArtistData } from "../../hooks/useArtists";

interface ArtistsViewProps {
  artists: ArtistData[];
  totalCount: number;
  loading: boolean;
  search: string;
  onSearchChange: (q: string) => void;
}

export const ArtistsView: React.FC<ArtistsViewProps> = ({
  artists,
  totalCount,
  loading,
  search,
  onSearchChange,
}) => {
  return (
    <main style={styles.main}>
      {/* Header */}
      <div style={styles.header}>
        <div style={{ display: "flex", alignItems: "baseline", gap: 12 }}>
          <h2 style={styles.title}>ARTISTS</h2>

          {!loading && totalCount > 0 && (
            <span style={styles.meta}>
              {totalCount.toLocaleString()} artists
              <Dot style={{ color: "transparent" }} />
            </span>
          )}
        </div>

        <SearchBar
          value={search}
          onChange={onSearchChange}
          resultCount={search.trim() ? artists.length : undefined}
          totalCount={search.trim() ? totalCount : undefined}
        />
      </div>

      {/* Scroll Content */}
      <div style={{ flex: 1, overflowY: "auto" }}>
        {loading ? (
          <div style={{ padding: 24, color: colors.textMuted }}>
            Loading artists...
          </div>
        ) : (
          <div style={styles.grid}>
            {artists.map((artist) => (
              <div key={artist.id ?? artist.name} style={styles.card}>
                <div style={styles.imageWrap}>
                  <img
                    src={artist.thumb}
                    alt={artist.name}
                    style={styles.image}
                  />
                </div>

                <div style={styles.name}>{artist.name}</div>

                <div style={styles.metaRow}>
                  <span style={styles.sub}>
                    {artist.trackCount} track{artist.trackCount === 1 ? "" : "s"}
                  </span>

                  {artist.genre && (
                    <span style={styles.sub}>• {artist.genre}</span>
                  )}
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
  main: {
    flex: 1,
    display: "flex",
    flexDirection: "column" as const,
    minWidth: 0,
    background: colors.bg,
    overflow: "hidden",
  },

  header: {
    padding: "20px 24px 16px",
    borderBottom: `1px solid ${colors.borderSub}`,
    display: "flex",
    flexDirection: "column" as const,
    gap: 14,
    background: colors.bg,
  },

  title: {
    margin: 0,
    fontSize: 22,
    fontFamily: fonts.display,
    letterSpacing: "0.06em",
    color: colors.textPrimary,
    lineHeight: 1,
  },

  meta: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: 500,
    display: "flex",
    alignItems: "center",
  },

  grid: {
    padding: "12px 24px 24px",
    display: "grid",
    gridTemplateColumns: "repeat(auto-fill, minmax(160px, 1fr))",
    gap: 20,
  },

  card: {
    background: colors.borderSub,
    borderRadius: 8,
    padding: 14,
    display: "flex",
    flexDirection: "column" as const,
    gap: 10,
    cursor: "pointer",
  },

  imageWrap: {
    width: "100%",
    aspectRatio: "1 / 1",
    borderRadius: "100%",
    filter: "saturate(1)",
    boxShadow: `indset 0 2px 12px rgba(0,0,0,0.5)`,
    overflow: "hidden",
    background: "#111",
  },

  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover" as const,
  },

  name: {
    color: colors.textPrimary,
    fontWeight: 600,
    fontSize: 14,
    overflow: "hidden",
    textOverflow: "ellipsis",
    whiteSpace: "nowrap" as const,
  },

  metaRow: {
    display: "flex",
    gap: 6,
    flexWrap: "wrap" as const,
  },

  sub: {
    color: colors.textMuted,
    fontSize: 12,
  },
};