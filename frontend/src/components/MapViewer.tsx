'use client';

import { useEffect, useRef, useState } from 'react';
import type { GeoJSONSource, StyleSpecification } from 'maplibre-gl';
import type { Feature, FeatureCollection, Geometry, Point } from 'geojson';
import { ArrowLeft, MapPin } from 'lucide-react';
import Image from 'next/image';
import { HandCoinsIcon } from '@phosphor-icons/react/ssr';
import 'maplibre-gl/dist/maplibre-gl.css';
import { applyGovernorateTheme } from '@/lib/governorate-theme';
import { setupLandmarkLayers } from '@/lib/landmarks-layer';
import { setupAdminAreaLayers } from '@/lib/admin-areas-layer';
import LicensePanel, { type PermitInfo } from './LicensePanel';
import LocationStatsPanel from './LocationStatsPanel';

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH || '';
const assetUrl = (path: string) => `${window.location.origin}${BASE_PATH}${path}`;
type LocationFeature = Feature<Point, { id: number; status: 'active' | 'available'; permit: PermitInfo | null }>;
type LocationCollection = FeatureCollection<Point, LocationFeature['properties']>;
type AdminAreaCollection = FeatureCollection<Geometry, { id: number }>;
type Category = { slug: string; name: string };
const emptyLocations = (): LocationCollection => ({ type: 'FeatureCollection', features: [] });
const INITIAL_VIEW = { center: [36.273, 33.512] as [number, number], zoom: 11.2 };

function geometryBounds(geometry: Geometry | null): [[number, number], [number, number]] | null {
  if (!geometry) return null;

  let west = Infinity;
  let south = Infinity;
  let east = -Infinity;
  let north = -Infinity;
  const visitCoordinates = (coordinates: unknown): void => {
    if (!Array.isArray(coordinates)) return;
    const longitude = coordinates[0];
    const latitude = coordinates[1];
    if (typeof longitude === 'number' && typeof latitude === 'number') {
      west = Math.min(west, longitude);
      south = Math.min(south, latitude);
      east = Math.max(east, longitude);
      north = Math.max(north, latitude);
      return;
    }
    coordinates.forEach(visitCoordinates);
  };
  const visitGeometry = (item: Geometry): void => {
    if (item.type === 'GeometryCollection') {
      item.geometries.forEach(visitGeometry);
    } else {
      visitCoordinates(item.coordinates);
    }
  };
  visitGeometry(geometry);

  return Number.isFinite(west) && Number.isFinite(south) && Number.isFinite(east) && Number.isFinite(north)
    ? [[west, south], [east, north]]
    : null;
}

export default function MapViewer() {
  const containerRef = useRef<HTMLDivElement>(null);
  const investmentIconRef = useRef<SVGSVGElement>(null);
  const mapRef = useRef<import('maplibre-gl').Map | null>(null);
  const locationsRef = useRef<LocationCollection>(emptyLocations());
  const [selectedLocation, setSelectedLocation] = useState<LocationFeature | null>(null);
  const [showLicenses, setShowLicenses] = useState(false);
  const showLicensesRef = useRef(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<Category | null>(null);
  const selectedCategoryRef = useRef<Category | null>(null);
  const [error, setError] = useState(false);
  const selectedAreaIdRef = useRef('');
  const adminAreasRequestRef = useRef<Promise<AdminAreaCollection> | null>(null);

  function onStatsAreaChange(areaId: string) {
    selectedAreaIdRef.current = areaId;
    setSelectedLocation(null);
    const map = mapRef.current;
    const source = map?.getSource('license-locations') as GeoJSONSource | undefined;
    if (!areaId) {
      source?.setData(locationsRef.current);
      map?.easeTo({ ...INITIAL_VIEW, bearing: 0, pitch: 0, padding: 0, duration: 700 });
      return;
    }

    source?.setData(emptyLocations());
    const category = selectedCategoryRef.current?.slug;
    void fetch(assetUrl(`/api/admin-areas/${areaId}/locations?category=${category}`))
      .then((response) => {
        if (!response.ok) throw new Error(`Area locations: ${response.status}`);
        return response.json() as Promise<LocationCollection>;
      })
      .then((data) => {
        if (selectedAreaIdRef.current === areaId && selectedCategoryRef.current?.slug === category) {
          (mapRef.current?.getSource('license-locations') as GeoJSONSource | undefined)?.setData(data);
        }
      })
      .catch((cause: unknown) => {
        if (selectedAreaIdRef.current !== areaId || selectedCategoryRef.current?.slug !== category) return;
        console.error('Failed to load locations for the selected area', cause);
        setError(true);
      });

    if (!adminAreasRequestRef.current) {
      adminAreasRequestRef.current = fetch(assetUrl('/api/admin-areas'))
        .then((response) => {
          if (!response.ok) throw new Error(`Administrative areas: ${response.status}`);
          return response.json() as Promise<AdminAreaCollection>;
        });
    }

    const request = adminAreasRequestRef.current;
    void request.then((data) => {
      if (selectedAreaIdRef.current !== areaId) return;
      const area = data.features.find((feature) => String(feature.properties.id) === areaId);
      const bounds = area && geometryBounds(area.geometry);
      if (!bounds) throw new Error(`Boundary not found for administrative area ${areaId}`);

      const currentMap = mapRef.current;
      if (!currentMap) return;
      currentMap.fitBounds(bounds, {
        padding: {
          top: 40,
          bottom: 40,
          left: 40,
          right: Math.min(320, currentMap.getContainer().clientWidth / 2),
        },
        maxZoom: 12.4,
        duration: 700,
      });
    }).catch((cause: unknown) => {
      if (adminAreasRequestRef.current === request) adminAreasRequestRef.current = null;
      if (selectedAreaIdRef.current !== areaId) return;
      console.error('Failed to zoom to the selected administrative area', cause);
      setError(true);
    });
  }

  function selectCategory(category: Category) {
    showLicensesRef.current = selectedCategoryRef.current?.slug !== category.slug;
    selectedCategoryRef.current = showLicensesRef.current ? category : null;
    setSelectedCategory(selectedCategoryRef.current);
    setShowLicenses(showLicensesRef.current);
    setSelectedLocation(null);
    selectedAreaIdRef.current = '';
    locationsRef.current = emptyLocations();
    (mapRef.current?.getSource('license-locations') as GeoJSONSource | undefined)?.setData(locationsRef.current);
    if (selectedCategoryRef.current) void loadLocations(selectedCategoryRef.current.slug);
  }

  async function loadLocations(category: string) {
    try {
      const response = await fetch(assetUrl(`/api/locations?category=${category}`));
      if (!response.ok) throw new Error(`Locations: ${response.status}`);
      const data = await response.json() as LocationCollection;
      if (selectedCategoryRef.current?.slug !== category) return;
      locationsRef.current = data;
      if (!selectedAreaIdRef.current) {
        (mapRef.current?.getSource('license-locations') as GeoJSONSource | undefined)?.setData(data);
      }
    } catch (cause) {
      if (selectedCategoryRef.current?.slug !== category) return;
      console.error('Failed to load locations', cause);
      setError(true);
    }
  }

  useEffect(() => {
    const map = mapRef.current;
    if (!map?.getLayer('license-location-dots')) return;
    map.setLayoutProperty('license-location-dots', 'visibility', showLicenses ? 'visible' : 'none');
  }, [showLicenses]);

  useEffect(() => {
    let active = true;
    let map: import('maplibre-gl').Map | undefined;
    const abortController = new AbortController();

    async function initializeMap() {
      try {
        const maplibregl = await import('maplibre-gl');
        if (!active || !containerRef.current) return;

        maplibregl.setWorkerUrl(assetUrl('/maplibre-gl-worker.mjs'));
        if (maplibregl.getRTLTextPluginStatus() === 'unavailable') {
          await maplibregl.setRTLTextPlugin(assetUrl('/mapbox-gl-rtl-text.min.js'), false);
        }

        const response = await fetch(assetUrl('/damascus-clean-style.json'), {
          signal: abortController.signal,
        });
        if (!response.ok) throw new Error(`Map style: ${response.status}`);
        const style = (await response.json()) as StyleSpecification;
        if (!investmentIconRef.current) return;
        const icon = new window.Image();
        icon.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(investmentIconRef.current));
        await icon.decode();
        if (!active || !containerRef.current) return;

        // Keep every map resource on this application's own origin.
        const tiles = style.sources.openmaptiles;
        if (tiles.type === 'vector') {
          tiles.tiles = [assetUrl('/vector-tiles/{z}/{x}/{y}.pbf')];
        }
        style.glyphs = assetUrl('/fonts/{fontstack}/{range}.pbf');
        style.sprite = assetUrl('/sprites/ofm');

        map = new maplibregl.Map({
          container: containerRef.current,
          style,
          ...INITIAL_VIEW,
          minZoom: 10,
          maxZoom: 18,
          maxBounds: [[36.10, 33.35], [36.48, 33.65]],
        });
        mapRef.current = map;

        map.once('style.load', () => {
          if (!active || !map) return;
          applyGovernorateTheme(map);
          setupAdminAreaLayers(map, assetUrl);
          setupLandmarkLayers(map, assetUrl);
          for (const [status, color] of [['active', '#d62828'], ['available', '#258052']]) {
            const canvas = document.createElement('canvas');
            canvas.width = 42;
            canvas.height = 54;
            const ctx = canvas.getContext('2d')!;
            const pin = new Path2D('M21 52 C18 46 2 32 2 21 A19 19 0 0 1 40 21 C40 32 24 46 21 52 Z');
            ctx.fillStyle = color;
            ctx.fill(pin);
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 2.5;
            ctx.lineJoin = 'round';
            ctx.stroke(pin);
            ctx.drawImage(icon, 7, 7, 28, 28);
            map.addImage('investment-' + status, ctx.getImageData(0, 0, canvas.width, canvas.height), { pixelRatio: 2 });
          }
          map.addSource('license-locations', { type: 'geojson', data: emptyLocations() });
          map.addLayer({
            id: 'license-location-dots', type: 'symbol', source: 'license-locations',
            layout: {
              visibility: showLicensesRef.current ? 'visible' : 'none',
              'icon-image': ['concat', 'investment-', ['get', 'status']],
              'icon-anchor': 'bottom',
              'icon-allow-overlap': true,
              'icon-ignore-placement': true,
            },
          });

          if (selectedCategoryRef.current) void loadLocations(selectedCategoryRef.current.slug);

          map.on('click', (event) => {
            if (!map) return;
            const hits = map.queryRenderedFeatures(event.point, {
              layers: ['license-location-dots', 'admin-sectors-fill', 'admin-neighborhoods-fill', 'admin-municipalities-fill'],
            });
            const dot = hits.find((hit) => hit.layer.id === 'license-location-dots');
            if (dot) {
              setSelectedLocation(locationsRef.current.features.find(
                (feature) => feature.id === Number(dot.properties?.id)
              ) || null);
              return;
            }
            const sector = hits.find((hit) => hit.layer.id === 'admin-sectors-fill');
            if (sector) {
              map.easeTo({ center: event.lngLat, zoom: 12.3, duration: 600 });
              return;
            }
            const neighborhood = hits.find((hit) => hit.layer.id === 'admin-neighborhoods-fill');
            if (neighborhood) {
              setSelectedLocation(null);
              map.easeTo({ center: event.lngLat, zoom: 13.5, duration: 500 });
              return;
            }
            const municipality = hits.find((hit) => hit.layer.id === 'admin-municipalities-fill');
            if (!municipality) return;
            setSelectedLocation(null);
            map.easeTo({ center: event.lngLat, zoom: 12.5, duration: 500 });
          });
          map.on('mouseenter', 'license-location-dots', () => { map?.getCanvas().style.setProperty('cursor', 'pointer'); });
          map.on('mouseleave', 'license-location-dots', () => { map?.getCanvas().style.removeProperty('cursor'); });
          for (const [layer, source] of [
            ['admin-sectors-fill', 'damascus-sectors'],
            ['admin-municipalities-fill', 'admin-boundaries'],
            ['admin-neighborhoods-fill', 'admin-boundaries'],
          ]) {
            let hoveredId: number | null = null;
            map.on('mousemove', layer, (event) => {
              const id = Number(event.features?.[0]?.properties?.id);
              if (!Number.isFinite(id) || hoveredId === id) return;
              if (hoveredId !== null) map?.setFeatureState({ source, id: hoveredId }, { hover: false });
              map?.setFeatureState({ source, id }, { hover: true });
              hoveredId = id;
              map?.getCanvas().style.setProperty('cursor', 'pointer');
            });
            map.on('mouseleave', layer, () => {
              if (hoveredId !== null) map?.setFeatureState({ source, id: hoveredId }, { hover: false });
              hoveredId = null;
              map?.getCanvas().style.removeProperty('cursor');
            });
          }
        });
      } catch (cause) {
        if (!active || abortController.signal.aborted) return;
        console.error('Failed to load the local Damascus map', cause);
        setError(true);
      }
    }

    void initializeMap();
    return () => {
      active = false;
      abortController.abort();
      map?.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    fetch(assetUrl('/api/categories'))
      .then((response) => { if (!response.ok) throw new Error(); return response.json(); })
      .then((data: { items: Category[] }) => setCategories(data.items))
      .catch(() => setError(true));
  }, []);

  return (
    <div className="relative h-full w-full bg-[#f8f4f0]">
      <div ref={containerRef} className="h-full w-full" aria-label="خريطة دمشق" />
      <span hidden><HandCoinsIcon ref={investmentIconRef} size={36} color="white" weight="fill" /></span>
      <header dir="rtl" className="map-topbar">
        <button type="button" className="map-header-logo" onClick={() => mapRef.current?.easeTo({ ...INITIAL_VIEW, duration: 700 })} aria-label="العودة إلى عرض دمشق">
          <Image src={`${BASE_PATH}/damascus_governorate_logo.png`} alt="شعار محافظة دمشق" width={52} height={52} unoptimized />
        </button>
        <nav className="map-categories" aria-label="الأصناف">
          {categories.map((category) => <button key={category.slug} type="button" onClick={() => selectCategory(category)}
            aria-pressed={selectedCategory?.slug === category.slug}
            className={`map-category-button ${selectedCategory?.slug === category.slug ? 'is-active' : ''}`}>
            <MapPin className="h-4 w-4 shrink-0" aria-hidden="true" /><span>{category.name}</span>
          </button>)}
        </nav>
      </header>
      <a href="https://dec.damascus.gov.sy/portal" className="map-header-home" aria-label="الرئيسية">
        <ArrowLeft className="h-5 w-5" /><span>الرئيسية</span>
      </a>
      {showLicenses && selectedCategory && <LocationStatsPanel key={selectedCategory.slug} category={selectedCategory} onAreaChange={onStatsAreaChange} />}
      {selectedLocation && (
        <LicensePanel key={selectedLocation.id} locationId={Number(selectedLocation.id)}
          permit={selectedLocation.properties.permit} categoryName={selectedCategory?.name || ''} onClose={() => setSelectedLocation(null)} />
      )}
      {error && (
        <p role="alert" className="absolute inset-x-4 top-4 rounded bg-white p-3 text-center text-[#064239]">
          تعذّر تحميل الخريطة أو المواقع.
        </p>
      )}
    </div>
  );
}
