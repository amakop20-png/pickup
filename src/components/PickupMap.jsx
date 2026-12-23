import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { ALL_STREETS, getStreetByName } from '../data/streetsData.js';
import './PickupMap.css';

const PORT_HARCOURT_CENTER = [4.8195, 7.032];

function createStreetIcon(street, isSelected) {
  return L.divIcon({
    className: 'pickup-leaflet-pin-wrap',
    html: `<span class="pickup-leaflet-pin pickup-leaflet-pin--${street.theme}${isSelected ? ' is-selected' : ''}" title="${street.name}">${street.zone.replace('ZONE ', '')}</span>`,
    iconSize: isSelected ? [38, 38] : [30, 30],
    iconAnchor: isSelected ? [19, 19] : [15, 15],
    popupAnchor: [0, -18],
  });
}

function PickupMap({
  streets = ALL_STREETS,
  selectedStreet,
  onSelectStreet,
  zoom = 13,
  height = 340,
  singleStreetMode = false,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const onSelectRef = useRef(onSelectStreet);

  useEffect(() => {
    onSelectRef.current = onSelectStreet;
  }, [onSelectStreet]);

  useEffect(() => {
    const node = containerRef.current;
    if (!node || mapRef.current) {
      return undefined;
    }

    const active = getStreetByName(selectedStreet);
    const initialCenter = singleStreetMode
      ? [active.lat, active.lng]
      : PORT_HARCOURT_CENTER;

    const map = L.map(node, {
      center: initialCenter,
      zoom,
      scrollWheelZoom: false,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    markersLayerRef.current = layerGroup;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
    };
    // Initialize Leaflet map once on mount; marker/view updates happen below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [singleStreetMode]);

  useEffect(() => {
    const map = mapRef.current;
    const layerGroup = markersLayerRef.current;
    if (!map || !layerGroup) {
      return;
    }

    layerGroup.clearLayers();
    const listToRender = singleStreetMode
      ? [getStreetByName(selectedStreet)]
      : streets;

    listToRender.forEach((street) => {
      const isSelected = street.name === selectedStreet;
      const marker = L.marker([street.lat, street.lng], {
        icon: createStreetIcon(street, isSelected),
      });

      marker.bindPopup(
        `<div class="pickup-map-popup">
          <span class="pickup-map-popup__zone">${street.zone}</span>
          <strong>${street.name}</strong>
          <span>${street.day} · ${street.window}</span>
        </div>`
      );

      marker.on('click', () => {
        onSelectRef.current?.(street.name);
      });

      marker.addTo(layerGroup);

      if (isSelected) {
        marker.openPopup();
      }
    });

    const active = getStreetByName(selectedStreet);
    if (active) {
      map.flyTo([active.lat, active.lng], singleStreetMode ? Math.max(zoom, 15) : zoom, {
        duration: 0.65,
      });
    }
  }, [streets, selectedStreet, singleStreetMode, zoom]);

  return (
    <div className="pickup-map-shell" style={{ height: `${height}px` }}>
      <div
        ref={containerRef}
        className="pickup-map-canvas"
        role="region"
        aria-label="Interactive Port Harcourt pickup map"
      />
    </div>
  );
}

export default PickupMap;
