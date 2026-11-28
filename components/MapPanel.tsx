"use client";

import { useState } from "react";

/**
 * The map, in a rounded card with a burgundy border. It stays out of the page until
 * it is asked for (a third-party frame; while the street address is a
 * placeholder it can only show the suburb). One click loads it in place.
 */
export function MapPanel({ embedUrl, label, note }: { embedUrl: string; label: string; note?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="map" data-testid="visit-map" data-open={open || undefined}>
      <div className="map-card">
        {open ? (
          <iframe src={embedUrl} title={`Map: ${label}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" data-testid="map-frame" />
        ) : (
          <div className="map-closed">
            <p className="caps caps--gold">Map</p>
            <p className="map-place">{label}</p>
            <button type="button" className="btn btn-gold" onClick={() => setOpen(true)} data-testid="map-show">
              Show the map
            </button>
            {note && <p className="note">{note}</p>}
          </div>
        )}
      </div>
    </div>
  );
}
