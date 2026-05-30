import React from "react";
import { colors, spacing } from "../../tokens";
import { SidebarLogo } from "./SidebarLogo";
import { SidebarNav } from "./SidebarNav";
import { type NavView } from "./SidebarNav";

interface SidebarProps {
  activeView: NavView;
  onViewChange: (view: NavView) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({
  activeView,
  onViewChange,
}) => {
  const [collapsed, setCollapsed] = React.useState<boolean>(false); 

  return (
    <aside
      style={{
        width: collapsed ? spacing.sidebarCollapsed : spacing.sidebar,
        minWidth: collapsed ? spacing.sidebarCollapsed : spacing.sidebar,
        height: "100%",
        background: colors.bgPanel,
        borderRight: `1px solid ${colors.borderSub}`,
        display: "flex",
        flexDirection: "column",
        gap: 0,
        overflow: "hidden",
        transition: "all 0.2s",
      }}
    >
      <SidebarLogo collapsed={collapsed}/>

      <div
        style={{
          height: 1,
          background: colors.borderSub,
          margin: "0 20px",
        }}
      />

      <SidebarNav activeView={activeView} onViewChange={onViewChange} collapsed={collapsed} onClick={() => {setCollapsed((c) => !c)}}/>
    </aside>
  );
};