import React from "react";
import { colors, radii } from "../../tokens";
import { Search } from "lucide-react";
import { Tooltip } from "../common/Tooltip";

interface SearchBarProps {
  value: string;
  onChange: (q: string) => void;
  placeholder?: string;
  resultCount?: number;
  totalCount?: number;
}

export const SearchBar: React.FC<SearchBarProps> = ({
  value,
  onChange,
  placeholder = "Search by title, artist, or album...",
  resultCount,
  totalCount,
}) => {
  const [focused, setFocused] = React.useState(false);
  const inputRef = React.useRef<HTMLInputElement>(null);

  const showCount = value.trim() && resultCount !== undefined;

  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        gap: 12,
      }}
    >
        <div
          style={{
            flex: 1,
            position: "relative",
            display: "flex",
            alignItems: "center",
          }}
        >
          {/* Search icon */}
          <span
            style={{
              position: "absolute",
              left: 12,
              paddingTop: 2,
              color: focused ? colors.accent : colors.textMuted,
              pointerEvents: "none",
              transition: "color 0.15s ease",
              zIndex: 1,
            }}
          >
            <Search size={14}/>
          </span>

            <input
              ref={inputRef}
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder={placeholder}
              style={{
                width: "100%",
                padding: "10px 36px 10px 36px",
                borderRadius: radii.full,
                border: `1px solid ${focused ? colors.accentDim : colors.border}`,
                background: colors.bgCard,
                color: colors.textPrimary,
                fontSize: 13,
                outline: "none",
                transition: "border-color 0.15s ease, box-shadow 0.15s ease",
                boxShadow: focused ? `0 0 0 2px ${colors.accentGlow}` : "none",
                letterSpacing: "0.01em",
              }}
            />

          {/* Clear button */}
          {value && (
            <Tooltip content="Clear">
            <button
              onClick={() => {
                onChange("");
                inputRef.current?.focus();
              }}
              style={{
                position: "absolute",
                right: 12,
                background: "none",
                border: "none",
                color: colors.textMuted,
                cursor: "pointer",
                fontSize: 16,
                lineHeight: 1,
                padding: 0,
                display: "flex",
                alignItems: "center",
              }}
            >
              ×
            </button>
            </Tooltip>
          )}
        </div>

      {/* Result count pill */}
      {showCount && (
        <div
          style={{
            fontSize: 12,
            color: colors.textMuted,
            whiteSpace: "nowrap",
            flexShrink: 0,
          }}
        >
          <span style={{ color: colors.accentBright, fontWeight: 600 }}>
            {resultCount}
          </span>
          {totalCount !== undefined && (
            <span> / {totalCount}</span>
          )}
          <span> tracks</span>
        </div>
      )}
    </div>
  );
};