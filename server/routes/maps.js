/**
 * VoterPath AI — Google Maps Routes
 * 
 * Proxies geocoding and places search requests to Google Maps APIs.
 * Keeps the API key server-side for security.
 */

const express = require('express');
const router = express.Router();
const axios = require('axios');

/**
 * GET /api/maps/geocode
 * 
 * Query: { address: string }
 * Geocodes an address to lat/lng coordinates.
 * 
 * Returns: { results: Array, status: string }
 */
router.get('/geocode', async (req, res) => {
  try {
    const { address } = req.query;

    if (!address || typeof address !== 'string') {
      return res.status(400).json({ error: 'Address query parameter is required.' });
    }

    if (!process.env.GOOGLE_MAPS_API_KEY) {
      return res.status(500).json({ error: 'Maps API key not configured.' });
    }

    const response = await axios.get('https://maps.googleapis.com/maps/api/geocode/json', {
      params: {
        address: address,
        key: process.env.GOOGLE_MAPS_API_KEY,
        region: 'in', // Bias results to India
        components: 'country:IN',
      },
    });

    res.json(response.data);
  } catch (error) {
    console.error('Geocode API error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Geocoding failed. Please try again.' });
  }
});

/**
 * GET /api/maps/places
 * 
 * Query: { lat: number, lng: number, type: string }
 * Searches for nearby places (e.g., polling stations, schools).
 * 
 * Returns: { results: Array, status: string }
 */
router.get('/places', async (req, res) => {
  try {
    const { lat, lng, type = 'school' } = req.query;

    if (!lat || !lng) {
      return res.status(400).json({ error: 'Latitude (lat) and longitude (lng) are required.' });
    }

    if (!process.env.GOOGLE_MAPS_API_KEY) {
      return res.status(500).json({ error: 'Maps API key not configured.' });
    }

    const response = await axios.get('https://maps.googleapis.com/maps/api/place/nearbysearch/json', {
      params: {
        location: `${lat},${lng}`,
        radius: 5000, // 5km radius
        type: type,
        keyword: 'polling station school government',
        key: process.env.GOOGLE_MAPS_API_KEY,
      },
    });

    res.json(response.data);
  } catch (error) {
    console.error('Places API error:', error.response?.data || error.message);
    res.status(500).json({ error: 'Places search failed. Please try again.' });
  }
});

/**
 * GET /api/maps/key
 * 
 * Returns the Maps API key for the frontend Google Maps component.
 * This is a controlled endpoint — the key is restricted to Maps JS API only.
 */
router.get('/key', (req, res) => {
  if (!process.env.GOOGLE_MAPS_API_KEY) {
    return res.status(500).json({ error: 'Maps API key not configured.' });
  }
  // Maps JS API key must be exposed to the client for the map to render.
  // Ensure this key is restricted to Maps JS API + your domain in Google Cloud Console.
  res.json({ key: process.env.GOOGLE_MAPS_API_KEY });
});

module.exports = router;
