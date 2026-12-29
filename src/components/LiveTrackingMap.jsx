import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

function createDestinationIcon() {
  return L.divIcon({
    className: 'tracking-pin-wrap',
    html: `<span class="tracking-dest-pin" aria-hidden="true"></span>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -14],
  });
}

function createVehicleIcon(heading = 0) {
  return L.divIcon({
    className: 'tracking-pin-wrap',
    html: `<span class="tracking-vehicle-pin" style="transform: rotate(${heading}deg)" aria-hidden="true">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/>
        <path d="M15 18H9"/>
        <path d="M19 18h2a1 1 0 0 0 1-1v-3.65a1 1 0 0 0-.22-.624l-3.48-4.35A1 1 0 0 0 17.52 8H14"/>
        <circle cx="17" cy="18" r="2"/>
        <circle cx="7" cy="18" r="2"/>
      </svg>
    </span>`,
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -22],
  });
}

function LiveTrackingMap({
  destination,
  vehicleLocation,
  route = [],
  vehicleLabel = 'Collection Vehicle',
  statusBanner = '',
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const layerRef = useRef(null);

  const destLat = destination?.lat;
  const destLng = destination?.lng;
  const hasVehicleGps =
    vehicleLocation &&
    typeof vehicleLocation.lat === 'number' &&
    typeof vehicleLocation.lng === 'number';

  useEffect(() => {
    const node = containerRef.current;
    if (!node || mapRef.current) return undefined;

    const initialCenter = hasVehicleGps
      ? [vehicleLocation.lat, vehicleLocation.lng]
      : [destLat ?? 4.8156, destLng ?? 7.0135];

    const map = L.map(node, {
      center: initialCenter,
      zoom: 14,
      zoomControl: true,
      scrollWheelZoom: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    layerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      layerRef.current = null;
    };
    // Initialize Leaflet map once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    const layer = layerRef.current;
    if (!map || !layer) return;

    layer.clearLayers();
    const boundsPoints = [];

    if (typeof destLat === 'number' && typeof destLng === 'number') {
      const destPoint = [destLat, destLng];
      boundsPoints.push(destPoint);
      L.marker(destPoint, { icon: createDestinationIcon() })
        .bindPopup(
          `<strong>Your Collection Address</strong><br/>${destination?.address || 'Registered pickup point'}`,
        )
        .addTo(layer);
    }

    if (hasVehicleGps) {
      const vehPoint = [vehicleLocation.lat, vehicleLocation.lng];
      boundsPoints.push(vehPoint);

      if (Array.isArray(route) && route.length >= 2) {
        L.polyline(route, {
          color: '#054a42',
          weight: 5,
          opacity: 0.9,
        }).addTo(layer);
      } else if (typeof destLat === 'number' && typeof destLng === 'number') {
        L.polyline([vehPoint, [destLat, destLng]], {
          color: '#054a42',
          weight: 4,
          dashArray: '8 8',
          opacity: 0.85,
        }).addTo(layer);
      }

      L.marker(vehPoint, {
        icon: createVehicleIcon(vehicleLocation.heading || 0),
      })
        .bindPopup(`<strong>${vehicleLabel}</strong><br/>Live GPS position`)
        .addTo(layer);
    }

    if (boundsPoints.length >= 2) {
      map.fitBounds(boundsPoints, { padding: [48, 48], maxZoom: 15 });
    } else if (boundsPoints.length === 1) {
      map.setView(boundsPoints[0], 15);
    }
  }, [destLat, destLng, destination?.address, hasVehicleGps, vehicleLocation, route, vehicleLabel]);

  const handleRecenter = () => {
    const map = mapRef.current;
    if (!map) return;
    if (hasVehicleGps && typeof destLat === 'number' && typeof destLng === 'number') {
      map.fitBounds(
        [
          [vehicleLocation.lat, vehicleLocation.lng],
          [destLat, destLng],
        ],
        { padding: [48, 48], maxZoom: 15 },
      );
    } else if (hasVehicleGps) {
      map.setView([vehicleLocation.lat, vehicleLocation.lng], 15);
    } else if (typeof destLat === 'number' && typeof destLng === 'number') {
      map.setView([destLat, destLng], 15);
    }
  };

  return (
    <div className="tracking-map-shell">
      <div
        ref={containerRef}
        className="tracking-map-canvas"
        role="region"
        aria-label="Live waste collection vehicle map"
      />
      {statusBanner && (
        <div className="tracking-map-overlay" role="status">
          {statusBanner}
        </div>
      )}
      <button
        type="button"
        className="tracking-recenter-btn"
        onClick={handleRecenter}
        aria-label="Recenter map"
      >
        Recenter map
      </button>
    </div>
  );
}

export default LiveTrackingMap;
