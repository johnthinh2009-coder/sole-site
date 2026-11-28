/**
 * The map, shown straight away through a tall arch window cut into a burgundy panel, with the
 * thin warm LED line round the arch, the map a little warmed (sepia .15, saturation .9) so it sits with the room
 * while the streets stay readable. The frame loads lazily as it nears the screen. The address is
 * built from business.json, so the confirmed street address drops in later; until then a small
 * tag in the corner says so.
 */
export function MapPanel({ embedUrl, label, tag }: { embedUrl: string; label: string; tag?: string }) {
  return (
    <div className="map" data-testid="visit-map">
      <div className="map-arch">
        <iframe src={embedUrl} title={`Map: ${label}`} loading="lazy" referrerPolicy="no-referrer-when-downgrade" data-testid="map-frame" />
        {/* the burgundy wall the window is cut into, and the warm LED line round the arch (no clipping of the frame needed) */}
        <svg className="map-wall" viewBox="0 0 400 500" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 0H400V500H0Z M14 486V200A186 186 0 0 1 386 200V486Z" fillRule="evenodd" />
          <path className="map-led" d="M15.5 486V200A184.5 184.5 0 0 1 384.5 200V486" />
        </svg>
        {tag && (
          <p className="map-tag" data-testid="map-tag">
            {tag}
          </p>
        )}
      </div>
    </div>
  );
}
