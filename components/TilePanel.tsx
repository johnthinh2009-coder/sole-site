import type { CSSProperties } from "react";
import { type MenuItem, menuTabs } from "@/lib/content";
import { Picture } from "@/components/Picture";

/**
 * The picture area of a menu item, always inside the venue's arch. With a
 * photo it shows the photo; without one it is a small poster in the category
 * colour: the item's name in large Cormorant with a ◆. Setting `image` on the
 * item in content/menu.json is all it takes to switch.
 */
export function TilePanel({ item, sizes, lit = false, eager = false, className = "" }: { item: MenuItem; sizes: string; lit?: boolean; eager?: boolean; className?: string }) {
  const tab = menuTabs.find((entry) => entry.id === item.tab);
  const style = { ["--panel" as string]: tab?.panel, ["--panel-ink" as string]: tab?.ink, ["--panel-rule" as string]: tab?.rule } as CSSProperties;
  return (
    <span className={`tpanel arch ${lit ? "arch--lit" : ""} ${className}`.trim()} style={style} data-kind={item.tile ? "photo" : "type"} data-tab={item.tab}>
      {item.tile ? (
        <Picture image={item.tile} sizes={sizes} alt="" eager={eager} />
      ) : (
        <span className="tpanel-type" aria-hidden="true">
          <span className="tpanel-rule" />
          <span className="tpanel-name">{item.name}</span>
          <i className="diamond" />
          <span className="tpanel-tab">{item.tabLabel}</span>
        </span>
      )}
    </span>
  );
}
