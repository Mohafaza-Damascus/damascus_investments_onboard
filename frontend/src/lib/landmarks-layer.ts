import type { Map } from 'maplibre-gl';

// Permanent landmarks belong to the local base map and have no click behavior.
export function setupLandmarkLayers(map: Map, assetUrl: (path: string) => string): void {
  if (map.getSource('damascus-permanent-landmarks')) return;

  map.addSource('damascus-permanent-landmarks', {
    type: 'geojson',
    data: assetUrl('/data/damascus_permanent_landmarks.geojson'),
    attribution: '© OpenStreetMap contributors',
  });

  for (const [tier, minzoom] of [[1, 11], [2, 12.8], [3, 14.2]]) {
    map.addLayer({
      id: `landmarks-tier${tier}-label`,
      type: 'symbol',
      source: 'damascus-permanent-landmarks',
      filter: ['==', ['get', 'tier'], tier],
      minzoom,
      layout: {
        'text-field': ['get', 'title'],
        'text-font': ['Klokantech Noto Sans Regular'],
        'text-size': ['interpolate', ['linear'], ['zoom'], 11, 11, 14, 12, 17, 14],
        'text-variable-anchor': ['top', 'bottom', 'left', 'right'],
        'text-radial-offset': 1.3,
        'text-max-width': 8.5,
        'text-allow-overlap': false,
        'text-ignore-placement': false,
      },
      paint: {
        'text-color': [
          'case',
          ['==', ['get', 'type'], 'park'], '#047857',
          ['==', ['get', 'type'], 'square'], '#1e293b',
          '#064239',
        ],
        'text-halo-color': '#ffffff',
        'text-halo-width': 2,
        'text-halo-blur': 0.5,
      },
    });
  }
}
