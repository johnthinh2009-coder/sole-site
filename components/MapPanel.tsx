"use client";

import { useState } from "react";

/**
 * The map stays out of the page until it is asked for (it is a third-party
 * frame, and while the street address is a placeholder it can only show the
 * suburb). One click loads it in place.
 */
export function MapPanel({ embedUrl, label, note }: { embedUrl: string; label: string; note?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="map arch arch--lit on-dark" data-testid="visit-map" data-open={open || undefined}>
      {open ? (
        <iframe src={embedUrl} title={`Map: ${label}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" data-testid="map-frame" />
      ) : (
        <div className="map-closed">
          <p className="caps caps--gold">Map</p>
          <p className="map-place">{label}</p>
          <span className="diamond-rule" aria-hidden="true">
            <i />
          </span>
          <button type="button" className="btn btn-gold" onClick={() => setOpen(true)} data-testid="map-show">
            Show the map
          </button>
          {note && <p className="note">{note}</p>}
        </div>
      )}
    </div>
  );
}
