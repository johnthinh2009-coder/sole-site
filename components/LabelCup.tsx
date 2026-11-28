import type { ReactNode } from "react";
import { clipImages } from "@/lib/content";
import { Picture } from "@/components/Picture";
import { Spotlight } from "@/components/graphic/Spotlight";

export type CupMoment = "rest" | "error" | "success";

/**
 * The sand cup under the spotlight, the hero object of /login and the Table tab of /book, with
 * whatever label is stuck on it (children). The lid is the same photo clipped to its top, so it
 * can press on. On success the lid presses on and the cup makes a slow half turn: the label
 * travels round the cylinder and out of sight.
 */
export function LabelCup({ moment = "rest", turn = false, sizes, children, extra, className = "", testId }: { moment?: CupMoment; turn?: boolean; sizes: string; children?: ReactNode; extra?: ReactNode; className?: string; testId?: string }) {
  const cup = clipImages.cups.sand;
  return (
    <div className={`lcup ${className}`.trim()} data-state={moment} data-turn={turn || undefined} data-testid={testId}>
      <Spotlight as="span" variant="object" className="lcup-light" />
      <div className="lcup-cup" style={{ ["--ar" as string]: `${cup.width / cup.height}` }}>
        <Picture image={cup} sizes={sizes} alt="" eager className="lcup-body" />
        <span className="lcup-label">{children}</span>
        <Picture image={cup} sizes={sizes} alt="" eager className="lcup-lid" />
        {extra}
      </div>
    </div>
  );
}
