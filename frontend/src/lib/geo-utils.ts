
import type { Feature, Polygon, MultiPolygon, Position } from 'geojson';

/**
 * إنشاء MapLibre expression لإخفاء تسميات الخريطة
 * الواقعة داخل مضلعات القطاعات الإدارية.
 */
export function labelAreaMask(
  areas: Feature<Polygon | MultiPolygon>[],
) {
  const polygons: Position[][][] = [];

  for (const feature of areas) {
    const geometry = feature.geometry;

    if (geometry.type === 'Polygon') {
      if (geometry.coordinates[0]?.length >= 4) {
        polygons.push(geometry.coordinates);
      }
      continue;
    }

    for (const polygon of geometry.coordinates) {
      if (polygon[0]?.length >= 4) {
        polygons.push(polygon);
      }
    }
  }

  if (polygons.length === 0) {
    return false;
  }

  return [
    'within',
    {
      type: 'MultiPolygon',
      coordinates: polygons,
    },
  ];
}
