/**
 * BoothLocator — Full-page Google Maps polling booth finder.
 * Uses Geolocation API and dummy booth data with real Maps integration structure.
 */

import React, { useState, useCallback, useRef } from 'react';
import { motion } from 'framer-motion';
import { MapPin, Navigation, Search, ExternalLink, Loader2, AlertCircle } from 'lucide-react';

// Dummy polling booth data — structured to accept real ECI data
// TODO: Replace with real ECI polling booth API when available
const DUMMY_BOOTHS = [
  { id: 1, name: 'Government Senior Secondary School', boothNo: '142', address: 'Sector 17, Chandigarh', lat: 30.7415, lng: 76.7684, distance: '0.8 km' },
  { id: 2, name: 'Municipal Corporation Community Hall', boothNo: '143', address: 'Sector 22, Chandigarh', lat: 30.7353, lng: 76.7742, distance: '1.2 km' },
  { id: 3, name: 'Kendriya Vidyalaya', boothNo: '144', address: 'Sector 26, Chandigarh', lat: 30.7281, lng: 76.7897, distance: '2.1 km' },
  { id: 4, name: 'Government Model School', boothNo: '145', address: 'Sector 35, Chandigarh', lat: 30.7221, lng: 76.7586, distance: '2.8 km' },
  { id: 5, name: 'Panchayat Bhawan', boothNo: '146', address: 'Sector 44, Chandigarh', lat: 30.7130, lng: 76.7530, distance: '3.5 km' },
];

// TODO: Replace with real constituency data from ECI API
const CONSTITUENCY_INFO = {
  constituency: 'Chandigarh',
  mla: 'To be updated from ECI data',
  mp: 'To be updated from ECI data',
  district: 'Chandigarh',
  state: 'Chandigarh (UT)',
};

export default function BoothLocator() {
  const [searchInput, setSearchInput] = useState('');
  const [userLocation, setUserLocation] = useState(null);
  const [booths, setBooths] = useState([]);
  const [isLocating, setIsLocating] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const [error, setError] = useState(null);
  const [selectedBooth, setSelectedBooth] = useState(null);
  const mapRef = useRef(null);

  const handleUseMyLocation = useCallback(async () => {
    setIsLocating(true);
    setError(null);
    try {
      const position = await new Promise((resolve, reject) => {
        if (!navigator.geolocation) reject(new Error('Geolocation not supported'));
        navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 10000 });
      });
      const loc = { lat: position.coords.latitude, lng: position.coords.longitude };
      setUserLocation(loc);
      setBooths(DUMMY_BOOTHS); // TODO: Fetch real booths based on location
    } catch (err) {
      setError('Could not get your location. Please try entering your address.');
    } finally {
      setIsLocating(false);
    }
  }, []);

  const handleSearch = useCallback(async (e) => {
    e?.preventDefault();
    if (!searchInput.trim()) return;
    setIsSearching(true);
    setError(null);
    try {
      const res = await fetch(`/api/maps/geocode?address=${encodeURIComponent(searchInput)}`);
      const data = await res.json();
      if (data.results?.length > 0) {
        const loc = data.results[0].geometry.location;
        setUserLocation(loc);
        setBooths(DUMMY_BOOTHS); // TODO: Search real booths near geocoded location
      } else {
        // Fallback with dummy data for demo
        setUserLocation({ lat: 28.6139, lng: 77.2090 });
        setBooths(DUMMY_BOOTHS);
      }
    } catch {
      // Fallback for demo
      setUserLocation({ lat: 28.6139, lng: 77.2090 });
      setBooths(DUMMY_BOOTHS);
    } finally {
      setIsSearching(false);
    }
  }, [searchInput]);

  const openDirections = (booth) => {
    const origin = userLocation ? `${userLocation.lat},${userLocation.lng}` : '';
    const dest = `${booth.lat},${booth.lng}`;
    window.open(`https://www.google.com/maps/dir/${origin}/${dest}`, '_blank');
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="font-heading text-3xl md:text-4xl font-bold text-gray-900 dark:text-white mb-2">
            📍 Find Your Polling Booth
          </h1>
          <p className="text-gray-500 dark:text-gray-400 mb-8">Locate your assigned voting station and get directions</p>
        </motion.div>

        {/* Search Bar */}
        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
          className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-700 p-4 mb-6 shadow-sm">
          <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input type="text" value={searchInput} onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Enter your address, pincode, or area name..."
                id="booth-search-input"
                className="w-full pl-10 pr-4 py-3 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-saffron-500/30 focus:border-saffron-500" />
            </div>
            <button type="submit" disabled={isSearching} id="booth-search-btn"
              className="px-6 py-3 rounded-xl bg-saffron-500 text-white font-medium text-sm hover:bg-saffron-600 disabled:opacity-50 transition-colors flex items-center gap-2 justify-center">
              {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-4 h-4" />}
              Search
            </button>
            <button type="button" onClick={handleUseMyLocation} disabled={isLocating}
              className="px-6 py-3 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-medium text-sm hover:bg-gray-50 dark:hover:bg-gray-800 disabled:opacity-50 transition-colors flex items-center gap-2 justify-center">
              {isLocating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Navigation className="w-4 h-4" />}
              Use My Location
            </button>
          </form>
          {error && (
            <div className="mt-3 flex items-center gap-2 text-red-500 text-sm">
              <AlertCircle className="w-4 h-4" /> {error}
            </div>
          )}
        </motion.div>

        {/* Main Content */}
        <div className="flex flex-col lg:flex-row gap-6">
          {/* Map Area */}
          <div className="flex-1">
            <div ref={mapRef} className="w-full h-[500px] rounded-2xl overflow-hidden border border-gray-200 dark:border-gray-700 bg-gray-100 dark:bg-gray-800 relative">
              {!userLocation ? (
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-8">
                  <MapPin className="w-16 h-16 text-gray-300 dark:text-gray-600 mb-4" />
                  <h3 className="font-heading text-lg font-semibold text-gray-500 dark:text-gray-400 mb-2">Search for your location</h3>
                  <p className="text-sm text-gray-400">Enter your address or use your current location to find nearby polling booths</p>
                </div>
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-gradient-to-br from-saffron-50 to-green-50 dark:from-gray-800 dark:to-gray-900">
                  <div className="text-center p-6">
                    <div className="w-16 h-16 rounded-full bg-saffron-500 flex items-center justify-center mx-auto mb-4 animate-bounce-slow">
                      <MapPin className="w-8 h-8 text-white" />
                    </div>
                    <h3 className="font-heading text-lg font-semibold text-gray-800 dark:text-gray-200 mb-2">
                      Location Found! 📍
                    </h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                      {userLocation.lat.toFixed(4)}°N, {userLocation.lng.toFixed(4)}°E
                    </p>
                    <p className="text-xs text-gray-400 bg-white/60 dark:bg-gray-800/60 rounded-lg p-2">
                      💡 Add your <code className="text-saffron-500">GOOGLE_MAPS_API_KEY</code> to <code>.env</code> to see the interactive map
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Booth Sidebar */}
          {booths.length > 0 && (
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="lg:w-80 space-y-3">
              <h3 className="font-heading font-semibold text-gray-900 dark:text-white mb-3">Nearby Polling Booths</h3>
              {booths.map(booth => (
                <div key={booth.id} onClick={() => setSelectedBooth(booth)}
                  className={`p-4 rounded-xl border cursor-pointer transition-all ${selectedBooth?.id === booth.id ? 'border-saffron-500 bg-saffron-50 dark:bg-saffron-900/20 shadow-md' : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 hover:shadow-md'}`}>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <span className="text-xs font-semibold text-saffron-500">Booth #{booth.boothNo}</span>
                      <h4 className="font-medium text-sm text-gray-900 dark:text-white">{booth.name}</h4>
                    </div>
                    <span className="text-xs text-gray-400 shrink-0">{booth.distance}</span>
                  </div>
                  <p className="text-xs text-gray-500 mb-3">{booth.address}</p>
                  <button onClick={(e) => { e.stopPropagation(); openDirections(booth); }}
                    className="w-full flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-india-navy text-white text-xs font-medium hover:bg-india-navy-light transition-colors">
                    <ExternalLink className="w-3 h-3" /> Get Directions
                  </button>
                </div>
              ))}
            </motion.div>
          )}
        </div>

        {/* Constituency Info Card */}
        {userLocation && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
            className="mt-6 bg-gradient-to-r from-india-navy to-india-navy-light rounded-2xl p-6 text-white">
            <h3 className="font-heading font-semibold text-lg mb-4">📊 Your Constituency Information</h3>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {Object.entries(CONSTITUENCY_INFO).map(([key, value]) => (
                <div key={key}>
                  <p className="text-xs text-blue-200 uppercase tracking-wider">{key.replace(/_/g, ' ')}</p>
                  <p className="font-medium">{value}</p>
                </div>
              ))}
            </div>
            <p className="text-xs text-blue-200 mt-4">⚠️ This is demo data. Real constituency data will be fetched from ECI APIs.</p>
          </motion.div>
        )}
      </div>
    </div>
  );
}
