import React, { useEffect, useRef, useState } from 'react';
import { CATEGORY_METADATA } from './CategoryBadge.jsx';
import { useLanguage } from '../context/LanguageContext.jsx';
import { Layers, Globe, Eye, Map as MapIcon, Compass } from 'lucide-react';

const GOOGLE_TILE_LAYERS = {
  '2D_ROADMAP': {
    nameEn: 'Google 2D Roadmap',
    nameHi: '2D गूगल रोडमैप',
    url: 'https://mt1.google.com/vt/lyrs=m&x={x}&y={y}&z={z}',
    attribution: '&copy; Google Maps',
    maxZoom: 20,
    subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
  },
  '3D_SATELLITE': {
    nameEn: 'Google 3D Satellite',
    nameHi: '3D गूगल सैटेलाइट',
    url: 'https://mt1.google.com/vt/lyrs=y&x={x}&y={y}&z={z}',
    attribution: '&copy; Google Earth / Satellite',
    maxZoom: 20,
    subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
  },
  '3D_TERRAIN': {
    nameEn: 'Google 3D Terrain',
    nameHi: '3D गूगल भू-भाग',
    url: 'https://mt1.google.com/vt/lyrs=p&x={x}&y={y}&z={z}',
    attribution: '&copy; Google Maps Terrain',
    maxZoom: 20,
    subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
  },
};

export const LeafletMap = ({
  center = [28.7041, 77.4422],
  zoom = 14,
  markers = [],
  selectedPosition = null,
  onLocationSelect = null,
  height = '450px',
  interactive = true,
  showRadius = false,
  radiusMeters = 3000,
}) => {
  const { language } = useLanguage();
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const currentTileLayerRef = useRef(null);
  const markersLayerRef = useRef(null);
  const selectMarkerRef = useRef(null);
  const radiusCircleRef = useRef(null);

  const [mapType, setMapType] = useState('2D_ROADMAP'); // '2D_ROADMAP' | '3D_SATELLITE' | '3D_TERRAIN'
  const [is3dTilt, setIs3dTilt] = useState(false);

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    const L = window.L;
    if (!L) {
      console.warn('Leaflet window.L loading...');
      return;
    }

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }

    const map = L.map(mapContainerRef.current, {
      center: center,
      zoom: zoom,
      zoomControl: interactive,
      dragging: interactive,
      touchZoom: interactive,
      scrollWheelZoom: interactive,
    });

    // Add initial Google Tile Layer
    const layerConfig = GOOGLE_TILE_LAYERS[mapType];
    const tileLayer = L.tileLayer(layerConfig.url, {
      attribution: layerConfig.attribution,
      maxZoom: layerConfig.maxZoom,
      subdomains: layerConfig.subdomains,
    }).addTo(map);

    currentTileLayerRef.current = tileLayer;
    markersLayerRef.current = L.layerGroup().addTo(map);
    mapInstanceRef.current = map;

    // Location selection on click
    if (onLocationSelect) {
      map.on('click', (e) => {
        const { lat, lng } = e.latlng;
        onLocationSelect(Number(lat.toFixed(6)), Number(lng.toFixed(6)));
      });
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Switch Tile Layer between Google 2D, 3D Satellite, 3D Terrain
  useEffect(() => {
    const L = window.L;
    const map = mapInstanceRef.current;
    if (!L || !map) return;

    if (currentTileLayerRef.current) {
      map.removeLayer(currentTileLayerRef.current);
    }

    const layerConfig = GOOGLE_TILE_LAYERS[mapType];
    const newTileLayer = L.tileLayer(layerConfig.url, {
      attribution: layerConfig.attribution,
      maxZoom: layerConfig.maxZoom,
      subdomains: layerConfig.subdomains,
    }).addTo(map);

    currentTileLayerRef.current = newTileLayer;
  }, [mapType]);

  // Update Selected Pinpoint Marker
  useEffect(() => {
    const L = window.L;
    const map = mapInstanceRef.current;
    if (!L || !map) return;

    if (selectMarkerRef.current) {
      map.removeLayer(selectMarkerRef.current);
      selectMarkerRef.current = null;
    }

    if (selectedPosition && selectedPosition[0] && selectedPosition[1]) {
      const pinIcon = L.divIcon({
        className: 'custom-selected-pin',
        html: `
          <div style="
            background: #D97706;
            width: 32px;
            height: 32px;
            border-radius: 50% 50% 50% 0;
            transform: rotate(-45deg);
            border: 3px solid #ffffff;
            box-shadow: 0 0 20px rgba(217, 119, 6, 0.9);
            display: flex;
            align-items: center;
            justify-content: center;
          ">
            <div style="width: 10px; height: 10px; background: white; border-radius: 50%;"></div>
          </div>
        `,
        iconSize: [32, 32],
        iconAnchor: [16, 32],
      });

      selectMarkerRef.current = L.marker(selectedPosition, { icon: pinIcon }).addTo(map);
      map.panTo(selectedPosition, { animate: true });
    }
  }, [selectedPosition]);

  // Update Complaint Markers
  useEffect(() => {
    const L = window.L;
    const map = mapInstanceRef.current;
    const layer = markersLayerRef.current;
    if (!L || !map || !layer) return;

    layer.clearLayers();

    markers.forEach((m) => {
      if (!m.latitude || !m.longitude) return;

      const meta = CATEGORY_METADATA[m.category] || CATEGORY_METADATA.OTHER;
      const color = meta.pinColor || '#3B82F6';

      const customIcon = L.divIcon({
        className: 'custom-civic-marker',
        html: `
          <div style="
            position: relative;
            background: rgba(15, 23, 42, 0.92);
            backdrop-filter: blur(4px);
            border: 2px solid ${color};
            border-radius: 9999px;
            padding: 4px 10px;
            color: #F8FAFC;
            font-size: 11px;
            font-weight: 800;
            display: flex;
            align-items: center;
            gap: 6px;
            box-shadow: 0 4px 16px rgba(0,0,0,0.6);
            white-space: nowrap;
          ">
            <span style="width: 9px; height: 9px; border-radius: 50%; background: ${color}; box-shadow: 0 0 6px ${color};"></span>
            <span>${m.ticketNumber || m.category}</span>
          </div>
        `,
        iconAnchor: [30, 20],
      });

      const marker = L.marker([m.latitude, m.longitude], { icon: customIcon });

      const popupHtml = `
        <div style="min-width: 230px; font-family: system-ui, sans-serif;">
          ${m.images?.[0]?.url ? `<img src="${m.images[0].url}" style="width: 100%; height: 120px; object-fit: cover; border-radius: 8px; margin-bottom: 8px;" />` : ''}
          <div style="font-weight: 800; font-size: 13px; color: #0284C7; margin-bottom: 4px;">
            #${m.ticketNumber}: ${m.title}
          </div>
          <div style="font-size: 11px; color: #64748B; margin-bottom: 8px;">
            📍 ${m.address || 'Location registered'}
          </div>
          <div style="display: flex; gap: 6px; margin-bottom: 10px; flex-wrap: wrap;">
            <span style="background: #1E293B; color: ${color}; padding: 2px 7px; border-radius: 6px; font-size: 10px; font-weight: 700;">
              ${m.category}
            </span>
            <span style="background: #1E293B; color: #F59E0B; padding: 2px 7px; border-radius: 6px; font-size: 10px; font-weight: 700;">
              ${m.status}
            </span>
          </div>
          <a href="/complaints/${m.id}" style="display: block; text-align: center; background: #0284C7; color: #ffffff; font-weight: 700; font-size: 11px; padding: 7px 12px; border-radius: 8px; text-decoration: none;">
            ${language === 'hi' ? 'पूर्ण विवरण देखें →' : 'View Full Details →'}
          </a>
        </div>
      `;

      marker.bindPopup(popupHtml);
      layer.addLayer(marker);
    });
  }, [markers, language]);

  // Radius circle
  useEffect(() => {
    const L = window.L;
    const map = mapInstanceRef.current;
    if (!L || !map) return;

    if (radiusCircleRef.current) {
      map.removeLayer(radiusCircleRef.current);
      radiusCircleRef.current = null;
    }

    if (showRadius && center) {
      radiusCircleRef.current = L.circle(center, {
        color: '#0284C7',
        fillColor: '#0284C7',
        fillOpacity: 0.14,
        radius: radiusMeters,
      }).addTo(map);
    }
  }, [showRadius, center, radiusMeters]);

  return (
    <div className="relative w-full rounded-2xl overflow-hidden shadow-2xl border border-slate-300 dark:border-slate-800 bg-slate-900">
      {/* Google Maps 2D / 3D Layer Switcher Control */}
      <div className="absolute top-3 right-3 z-[1000] flex flex-wrap items-center gap-1.5 p-1 bg-slate-950/85 backdrop-blur-md rounded-xl border border-slate-700/80 shadow-2xl">
        <button
          type="button"
          onClick={() => setMapType('2D_ROADMAP')}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
            mapType === '2D_ROADMAP'
              ? 'bg-blue-600 text-white shadow-md'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
          title={language === 'hi' ? 'गूगल 2D रोडमैप देखें' : 'View Google 2D Roadmap'}
        >
          <MapIcon className="w-3.5 h-3.5" />
          <span>{language === 'hi' ? '2D रोड' : '2D Map'}</span>
        </button>

        <button
          type="button"
          onClick={() => setMapType('3D_SATELLITE')}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
            mapType === '3D_SATELLITE'
              ? 'bg-emerald-600 text-white shadow-md'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
          title={language === 'hi' ? 'गूगल 3D सैटेलाइट व भवन देखें' : 'View Google 3D Satellite & Buildings'}
        >
          <Globe className="w-3.5 h-3.5" />
          <span>{language === 'hi' ? '3D सैटेलाइट' : '3D Satellite'}</span>
        </button>

        <button
          type="button"
          onClick={() => setMapType('3D_TERRAIN')}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 ${
            mapType === '3D_TERRAIN'
              ? 'bg-amber-600 text-white shadow-md'
              : 'text-slate-300 hover:text-white hover:bg-slate-800'
          }`}
          title={language === 'hi' ? 'गूगल 3D भू-भाग देखें' : 'View Google 3D Terrain'}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>{language === 'hi' ? '3D भू-भाग' : '3D Terrain'}</span>
        </button>

        {/* 3D Tilt Perspective Toggle */}
        <button
          type="button"
          onClick={() => setIs3dTilt(!is3dTilt)}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 border ${
            is3dTilt
              ? 'bg-indigo-600 text-white border-indigo-400 shadow-md'
              : 'text-slate-400 hover:text-white border-transparent hover:bg-slate-800'
          }`}
          title={language === 'hi' ? '3D झुकाव एवं पर्सपेक्टिव चालू/बंद' : 'Toggle 3D Perspective Tilt'}
        >
          <Compass className={`w-3.5 h-3.5 ${is3dTilt ? 'animate-spin' : ''}`} />
          <span>{language === 'hi' ? (is3dTilt ? '3D झुकाव: चालू' : '3D झुकाव') : (is3dTilt ? '3D Tilt: ON' : '3D Tilt')}</span>
        </button>
      </div>

      {/* Map Viewport with optional 3D Tilt perspective */}
      <div
        style={{
          perspective: is3dTilt ? '1000px' : 'none',
          overflow: 'hidden',
          transition: 'perspective 0.4s ease',
        }}
      >
        <div
          ref={mapContainerRef}
          style={{
            height,
            width: '100%',
            transform: is3dTilt ? 'rotateX(28deg) scale(1.05)' : 'none',
            transformOrigin: '50% 60%',
            transition: 'transform 0.4s cubic-bezier(0.16, 1, 0.3, 1)',
            zIndex: 1,
          }}
        />
      </div>

      {/* Location selection helper pill */}
      {onLocationSelect && (
        <div className="absolute bottom-3 left-3 z-[1000] bg-slate-950/90 backdrop-blur-md text-cyan-300 text-xs px-3.5 py-2 rounded-xl border border-cyan-500/30 flex items-center gap-2 shadow-2xl">
          <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping shrink-0"></span>
          <span>
            {language === 'hi'
              ? 'मैप पर कहीं भी क्लिक करके सटीक घटना स्थल (Pinpoint) चुनें'
              : 'Click anywhere on 2D or 3D map to pinpoint incident location'}
          </span>
        </div>
      )}
    </div>
  );
};
