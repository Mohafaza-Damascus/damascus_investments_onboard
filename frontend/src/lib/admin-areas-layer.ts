import type { Map } from 'maplibre-gl';
import type {
  FeatureCollection,
  GeoJsonProperties,
  Polygon,
  MultiPolygon,
} from 'geojson';

type AdminAreaCollection = FeatureCollection<
  Polygon | MultiPolygon,
  GeoJsonProperties
>;

export function setupAdminAreaLayers(
  map: Map,
  adminAreasData: AdminAreaCollection,
): void {
  if (map.getSource('admin-boundaries')) return;

  // جميع الحدود تأتي من Laravel.
  map.addSource('admin-boundaries', {
    type: 'geojson',
    data: adminAreasData,
    promoteId: 'id',
  });

  // القطاعات: level 8
  map.addLayer({
    id: 'admin-sectors-fill',
    type: 'fill',
    source: 'admin-boundaries',
    filter: ['==', ['get', 'level'], 8],
    maxzoom: 12,
    paint: {
      'fill-color': [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        '#c8a76a',
        '#064239',
      ],
      'fill-opacity': [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        0.28,
        0.11,
      ],
    },
  });

  map.addLayer({
    id: 'admin-sectors-line',
    type: 'line',
    source: 'admin-boundaries',
    filter: ['==', ['get', 'level'], 8],
    maxzoom: 12,
    paint: {
      'line-color': '#064239',
      'line-width': 2.5,
    },
  });

  map.addLayer({
    id: 'admin-sectors-label',
    type: 'symbol',
    source: 'admin-boundaries',
    filter: ['==', ['get', 'level'], 8],
    maxzoom: 12,
    layout: {
      'text-field': ['get', 'name_ar'],
      'text-font': ['Klokantech Noto Sans Regular'],
      'text-size': 15,
    },
    paint: {
      'text-color': '#064239',
      'text-halo-color': '#ffffff',
      'text-halo-width': 2,
    },
  });

  // البلديات: level 9
  map.addLayer({
    id: 'admin-municipalities-fill',
    type: 'fill',
    source: 'admin-boundaries',
    filter: ['==', ['get', 'level'], 9],
    minzoom: 12,
    maxzoom: 12.5,
    paint: {
      'fill-color': [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        '#c8a76a',
        '#064239',
      ],
      'fill-opacity': [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        0.28,
        0.11,
      ],
    },
  });

  map.addLayer({
    id: 'admin-municipalities-line',
    type: 'line',
    source: 'admin-boundaries',
    filter: ['==', ['get', 'level'], 9],
    minzoom: 12,
    maxzoom: 12.5,
    paint: {
      'line-color': [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        '#dfb76c',
        '#064239',
      ],
      'line-width': [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        3.5,
        2,
      ],
      'line-opacity': 0.88,
    },
  });

  map.addLayer({
    id: 'admin-municipalities-label',
    type: 'symbol',
    source: 'admin-boundaries',
    filter: ['==', ['get', 'level'], 9],
    minzoom: 12,
    maxzoom: 12.5,
    layout: {
      'text-field': ['get', 'name_ar'],
      'text-font': ['Klokantech Noto Sans Regular'],
      'text-size': 12,
    },
    paint: {
      'text-color': '#064239',
      'text-halo-color': '#ffffff',
      'text-halo-width': 2,
    },
  });

  // الأحياء: level 10
  map.addLayer({
    id: 'admin-neighborhoods-fill',
    type: 'fill',
    source: 'admin-boundaries',
    filter: ['==', ['get', 'level'], 10],
    minzoom: 12.5,
    maxzoom: 13.5,
    paint: {
      'fill-color': [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        '#c8a76a',
        '#064239',
      ],
      'fill-opacity': [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        0.28,
        0.08,
      ],
    },
  });

  map.addLayer({
    id: 'admin-neighborhoods-line',
    type: 'line',
    source: 'admin-boundaries',
    filter: ['==', ['get', 'level'], 10],
    minzoom: 12.5,
    maxzoom: 13.5,
    paint: {
      'line-color': [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        '#dfb76c',
        '#064239',
      ],
      'line-width': [
        'case',
        ['boolean', ['feature-state', 'hover'], false],
        3,
        1.6,
      ],
      'line-dasharray': [2, 1],
      'line-opacity': 0.88,
    },
  });

  map.addLayer({
    id: 'admin-neighborhoods-label',
    type: 'symbol',
    source: 'admin-boundaries',
    filter: ['==', ['get', 'level'], 10],
    minzoom: 12.5,
    maxzoom: 13.5,
    layout: {
      'text-field': ['get', 'name_ar'],
      'text-font': ['Klokantech Noto Sans Regular'],
      'text-size': [
        'interpolate',
        ['linear'],
        ['zoom'],
        12.5,
        11,
        16,
        14.5,
      ],
      'text-allow-overlap': false,
      'text-padding': 4,
    },
    paint: {
      'text-color': '#064239',
      'text-halo-color': '#ffffff',
      'text-halo-width': 2.2,
    },
  });
}
