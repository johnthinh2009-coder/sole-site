"use client";

import { useState } from "react";
import { Arch } from "@/components/graphic/Arch";
import { Diamond } from "@/components/graphic/Kit";

/**
 * The map in an arch window cut into the wall. It stays out of the page until
 * it is asked for (a third-party frame; while the street address is a
 * placeholder it can only show the suburb). One click loads it in place.
 */
export function MapPanel({ embedUrl, label, note }: { embedUrl: string; label: string; note?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="map" data-testid="visit-map" data-open={open || undefined}>
      <Arch ratio={0.74} lit className="map-arch">
        {open ? (
          <iframe src={embedUrl} title={`Map: ${label}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" data-testid="map-frame" />
        ) : (
          <div className="map-closed">
            <p className="caps caps--gold">Map</p>
            <p className="map-place">{label}</p>
            <Diamond width={150} />
            <button type="button" className="btn btn-gold" onClick={() => setOpen(true)} data-testid="map-show">
              Show the map
            </button>
            {note && <p className="note">{note}</p>}
          </div>
        )}
      </Arch>
    </div>
  );
}
