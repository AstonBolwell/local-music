import React, {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
  } from "react";
  import { createPortal } from "react-dom";
  import { Check } from "lucide-react";
  import { colors, radii } from "../tokens";
  
  // ─── Types (re-exported for consumers) ───────────────────────────────────────
  
  export type ContextMenuAnchor =
    | "TOP_LEFT" | "TOP" | "TOP_RIGHT"
    | "LEFT"     | "CENTER" | "RIGHT"
    | "BOTTOM_LEFT" | "BOTTOM" | "BOTTOM_RIGHT";
  
  export type ContextMenuItem = ContextMenuAction | ContextMenuDivider;
  
  export interface ContextMenuAction {
    type?: "action";
    id: string;
    label: string;
    icon?: React.ReactNode;
    checked?: boolean;
    disabled?: boolean;
    danger?: boolean;
    onSelect: () => void;
  }
  
  export interface ContextMenuDivider {
    type: "divider";
    id: string;
  }
  
  export interface OpenContextMenuOptions {
    items: ContextMenuItem[];
    x: number;
    y: number;
    anchor?: ContextMenuAnchor;
    anchorOffsetX?: number;
    anchorOffsetY?: number;
    boundsPadding?: number;
  }
  
  // ─── Context ──────────────────────────────────────────────────────────────────
  
  interface ContextMenuContextValue {
    open: (opts: OpenContextMenuOptions) => void;
    close: () => void;
    isOpen: boolean;
  }
  
  const ContextMenuContext = createContext<ContextMenuContextValue | null>(null);
  
  export function useContextMenu() {
    const ctx = useContext(ContextMenuContext);
    if (!ctx) throw new Error("useContextMenu must be used inside <ContextMenuProvider>");
    return ctx;
  }
  
  // ─── Positioning helpers ──────────────────────────────────────────────────────
  
  function anchorFraction(anchor: ContextMenuAnchor) {
    const map: Record<ContextMenuAnchor, { fx: number; fy: number }> = {
      TOP_LEFT:     { fx: 0,   fy: 0   },
      TOP:          { fx: 0.5, fy: 0   },
      TOP_RIGHT:    { fx: 1,   fy: 0   },
      LEFT:         { fx: 0,   fy: 0.5 },
      CENTER:       { fx: 0.5, fy: 0.5 },
      RIGHT:        { fx: 1,   fy: 0.5 },
      BOTTOM_LEFT:  { fx: 0,   fy: 1   },
      BOTTOM:       { fx: 0.5, fy: 1   },
      BOTTOM_RIGHT: { fx: 1,   fy: 1   },
    };
    return map[anchor];
  }
  
  function anchorOffsetSign(anchor: ContextMenuAnchor) {
    return {
      sx: anchor.includes("RIGHT")  ? -1 : 1,
      sy: anchor.includes("BOTTOM") ? -1 : 1,
    };
  }
  
  // ─── Internal menu renderer ───────────────────────────────────────────────────
  
  interface MenuState extends OpenContextMenuOptions {
    visible: boolean;
  }
  
  const HIDDEN: MenuState = {
    visible: false,
    items: [],
    x: 0,
    y: 0,
  };
  
  function isDivider(item: ContextMenuItem): item is ContextMenuDivider {
    return item.type === "divider";
  }
  
  function ContextMenuRenderer({
    state,
    onClose,
  }: {
    state: MenuState;
    onClose: () => void;
  }) {
    const menuRef = useRef<HTMLDivElement>(null);
    const [pos, setPos] = useState<{ top: number; left: number } | null>(null);
  
    const {
      visible, items, x, y,
      anchor = "TOP_LEFT",
      anchorOffsetX = 0,
      anchorOffsetY = 0,
      boundsPadding = 8,
    } = state;
  
    // Outside click / Escape — deferred so the opening mousedown doesn't close immediately.
    useEffect(() => {
      if (!visible) return;
  
      const handleClick = (e: MouseEvent) => {
        if (menuRef.current && !menuRef.current.contains(e.target as Node)) onClose();
      };
      const handleKey = (e: KeyboardEvent) => {
        if (e.key === "Escape") onClose();
      };
  
      const t = setTimeout(() => document.addEventListener("mousedown", handleClick), 0);
      document.addEventListener("keydown", handleKey);
  
      return () => {
        clearTimeout(t);
        document.removeEventListener("mousedown", handleClick);
        document.removeEventListener("keydown", handleKey);
      };
    }, [visible, onClose]);
  
    // Measure + clamp before paint.
    useLayoutEffect(() => {
      if (!visible || !menuRef.current) { setPos(null); return; }
  
      const { width: mw, height: mh } = menuRef.current.getBoundingClientRect();
      const { fx, fy } = anchorFraction(anchor);
      const { sx, sy } = anchorOffsetSign(anchor);
  
      // Portalled into body so coords are already viewport-relative.
      let left = x - fx * mw + sx * anchorOffsetX;
      let top  = y - fy * mh + sy * anchorOffsetY;
  
      const pad = boundsPadding;
      left = Math.min(Math.max(left, pad), window.innerWidth  - mw - pad);
      top  = Math.min(Math.max(top,  pad), window.innerHeight - mh - pad);
  
      setPos({ top, left });
    }, [visible, x, y, anchor, anchorOffsetX, anchorOffsetY, boundsPadding, items]);
  
    if (!visible) return null;
  
    const isReady = pos !== null;
  
    return createPortal(
      <div
        ref={menuRef}
        style={{
          position: "fixed",
          top:  isReady ? pos!.top  : -9999,
          left: isReady ? pos!.left : -9999,
          visibility: isReady ? "visible" : "hidden",
  
          background: `${colors.bgCard}66`,
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          border: `1px solid ${colors.border}66`,
          boxShadow: "0 8px 20px rgba(0,0,0,0.25)",
          borderRadius: radii.sm,
          padding: "3px 0",
          fontSize: 12,
          color: colors.textSecondary,
          pointerEvents: "auto",
          whiteSpace: "nowrap",
          zIndex: 9999,
          minWidth: 160,
          willChange: "transform",
        }}
      >
        {items.map((item) => {
          if (isDivider(item)) {
            return (
              <div
                key={item.id}
                role="separator"
                style={{ height: 1, margin: "3px 0", background: `${colors.border}66` }}
              />
            );
          }
  
          const action = item as ContextMenuAction;
          return (
            <button
              key={action.id}
              disabled={action.disabled}
              onClick={() => {
                if (action.disabled) return;
                action.onSelect();
                onClose();
              }}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 8,
                width: "100%",
                padding: "5px 10px",
                background: "transparent",
                border: "none",
                cursor: action.disabled ? "default" : "pointer",
                color: action.disabled
                  ? `${colors.textSecondary}55`
                  : action.danger
                  ? colors.error
                  : action.checked
                  ? colors.accent
                  : colors.textSecondary,
                fontSize: "inherit",
                textAlign: "left",
                borderRadius: 0,
                opacity: action.disabled ? 0.5 : 1,
                transition: "background 0.2s ease, color 0.2s ease",
              }}
              onMouseEnter={(e) => {
                if (!action.disabled){
                  (e.currentTarget as HTMLButtonElement).style.background = `${colors.bgCard}99`;
                  (e.currentTarget as HTMLButtonElement).style.color = action.disabled
                  ? `${colors.textSecondary}55`
                  : action.danger
                  ? colors.error
                  : action.checked
                  ? colors.accentBright
                  : colors.textPrimary
                }
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background = "transparent";
                (e.currentTarget as HTMLButtonElement).style.color = action.disabled
                ? `${colors.textSecondary}55`
                : action.danger
                ? colors.error
                : action.checked
                ? colors.accent
                : colors.textSecondary
              }}
            >
              <span style={{ display: "flex", alignItems: "center", width: 14, flexShrink: 0, opacity: action.icon ? 1 : 0 }}>
                {action.icon}
              </span>
              <span style={{ flex: 1 }}>{action.label}</span>
              {action.checked !== undefined && (
                <span style={{ display: "flex", alignItems: "center", marginLeft: 8, color: colors.accentBright, opacity: action.checked ? 1 : 0 }}>
                  <Check size={11} strokeWidth={2.5} />
                </span>
              )}
            </button>
          );
        })}
      </div>,
      document.body
    );
  }
  
  // ─── Provider ─────────────────────────────────────────────────────────────────
  
  export function ContextMenuProvider({ children }: { children: React.ReactNode }) {
    const [state, setState] = useState<MenuState>(HIDDEN);
  
    const open = useCallback((opts: OpenContextMenuOptions) => {
      setState({ ...opts, visible: true });
    }, []);
  
    const close = useCallback(() => {
      setState(HIDDEN);
    }, []);
  
    return (
      <ContextMenuContext.Provider value={{ open, close, isOpen: state.visible }}>
        {children}
        <ContextMenuRenderer state={state} onClose={close} />
      </ContextMenuContext.Provider>
    );
  }