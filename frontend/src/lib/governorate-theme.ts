import type { Map } from 'maplibre-gl';

// Neutral identity from the Damascus map project.
export function applyGovernorateTheme(map: Map): void {
  type PaintProperty = Parameters<Map['setPaintProperty']>[1];
  const paint = (ids: string[], property: PaintProperty, value: string) => {
    ids.forEach((id) => { if (map.getLayer(id)) map.setPaintProperty(id, property, value); });
  };

  paint(['background'], 'background-color', '#f8f4f0');
  paint(['building', 'building-top'], 'fill-color', '#ebd3be');
  paint(['building', 'building-top'], 'fill-outline-color', '#dcd1be');
  paint(['highway-area'], 'fill-color', '#fc8');
  paint(['highway-motorway', 'highway-trunk', 'tunnel-motorway', 'tunnel-trunk-primary', 'bridge-motorway', 'bridge-trunk-primary', 'highway-motorway-link', 'tunnel-motorway-link', 'bridge-motorway-link'], 'line-color', '#fc8');
  paint(['highway-motorway-casing', 'highway-trunk-casing', 'tunnel-motorway-casing', 'tunnel-trunk-primary-casing', 'bridge-motorway-casing', 'bridge-trunk-primary-casing', 'highway-motorway-link-casing', 'tunnel-motorway-link-casing', 'bridge-motorway-link-casing'], 'line-color', '#e9ac77');
  paint(['highway-primary'], 'line-color', '#fea');
  paint(['highway-primary-casing'], 'line-color', '#e9ac77');
  paint(['highway-secondary-tertiary', 'highway-link', 'tunnel-secondary-tertiary', 'tunnel-link', 'bridge-secondary-tertiary', 'bridge-link'], 'line-color', '#fea');
  paint(['highway-secondary-tertiary-casing', 'highway-link-casing', 'tunnel-secondary-tertiary-casing', 'tunnel-link-casing', 'bridge-secondary-tertiary-casing', 'bridge-link-casing'], 'line-color', '#e9ac77');
  paint(['highway-minor', 'highway-path', 'tunnel-minor', 'tunnel-service-track', 'tunnel-path', 'bridge-minor', 'bridge-path'], 'line-color', '#ffffff');
  paint(['highway-minor-casing', 'tunnel-minor-casing', 'tunnel-service-track-casing', 'bridge-minor-casing', 'bridge-path-casing'], 'line-color', '#cfcdca');
  paint(['highway-name-major', 'highway-name-minor', 'highway-name-path'], 'text-color', '#666666');
  paint(['highway-name-major', 'highway-name-minor', 'highway-name-path'], 'text-halo-color', '#ffffff');
}
