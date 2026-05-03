/**
 * VoterPath AI — Google Calendar Route
 * 
 * Implements full OAuth2 flow for Google Calendar integration.
 * Creates election reminder events with multiple reminders.
 */

const express = require('express');
const router = express.Router();
const { google } = require('googleapis');

/**
 * Creates an OAuth2 client with the configured credentials.
 */
function getOAuth2Client() {
  return new google.auth.OAuth2(
    process.env.GOOGLE_CALENDAR_CLIENT_ID,
    process.env.GOOGLE_CALENDAR_CLIENT_SECRET,
    process.env.GOOGLE_CALENDAR_REDIRECT_URI || 'http://localhost:5000/api/calendar/callback'
  );
}

/**
 * GET /api/calendar/auth
 * 
 * Initiates the OAuth2 authorization flow.
 * Redirects user to Google's consent screen.
 */
router.get('/auth', (req, res) => {
  try {
    if (!process.env.GOOGLE_CALENDAR_CLIENT_ID) {
      return res.status(500).json({ error: 'Calendar OAuth not configured.' });
    }

    const oauth2Client = getOAuth2Client();
    const authUrl = oauth2Client.generateAuthUrl({
      access_type: 'offline',
      scope: ['https://www.googleapis.com/auth/calendar.events'],
      prompt: 'consent',
      // Pass event details as state for retrieval after callback
      state: req.query.state || '',
    });

    res.json({ authUrl });
  } catch (error) {
    console.error('Calendar auth error:', error.message);
    res.status(500).json({ error: 'Failed to initiate calendar authorization.' });
  }
});

/**
 * GET /api/calendar/callback
 * 
 * OAuth2 callback endpoint. Exchanges auth code for tokens
 * and creates the calendar event, then redirects back to the client.
 */
router.get('/callback', async (req, res) => {
  try {
    const { code, state } = req.query;

    if (!code) {
      return res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}?calendar=error&msg=no_code`);
    }

    const oauth2Client = getOAuth2Client();
    const { tokens } = await oauth2Client.getToken(code);
    oauth2Client.setCredentials(tokens);

    // Parse event details from state
    let eventDetails = {};
    try {
      eventDetails = state ? JSON.parse(decodeURIComponent(state)) : {};
    } catch {
      eventDetails = {};
    }

    // Create the calendar event
    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    const event = {
      summary: eventDetails.title || '🗳️ Election Day — Go Vote!',
      description: eventDetails.description ||
        `Election Day Reminder from VoterPath AI\n\n` +
        `📍 Visit your assigned polling booth between 7:00 AM - 6:00 PM\n\n` +
        `📋 Valid ID Documents (carry any one):\n` +
        `• Voter ID Card (EPIC)\n` +
        `• Aadhaar Card\n` +
        `• Passport\n` +
        `• Driving License\n` +
        `• PAN Card\n` +
        `• Service ID (Central/State Govt)\n` +
        `• Student ID (issued by university)\n` +
        `• Property document with photo\n` +
        `• Bank/Post Office passbook with photo\n` +
        `• Smart Card issued by RGI\n` +
        `• MNREGA Job Card\n` +
        `• Health Insurance Smart Card\n\n` +
        `✅ Tips:\n` +
        `- Check your booth and serial number before leaving\n` +
        `- Carry your ID proof\n` +
        `- Look for the indelible ink mark on your left index finger after voting\n\n` +
        `Powered by VoterPath AI 🇮🇳`,
      start: {
        dateTime: eventDetails.startTime || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString(),
        timeZone: 'Asia/Kolkata',
      },
      end: {
        dateTime: eventDetails.endTime || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000 + 11 * 60 * 60 * 1000).toISOString(),
        timeZone: 'Asia/Kolkata',
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'popup', minutes: 10080 },  // 7 days before
          { method: 'popup', minutes: 1440 },    // 1 day before
          { method: 'popup', minutes: 60 },      // 1 hour before (polling day morning)
          { method: 'email', minutes: 10080 },   // 7 days before via email
          { method: 'email', minutes: 1440 },    // 1 day before via email
        ],
      },
      colorId: '11', // Tomato color — stands out
    };

    const createdEvent = await calendar.events.insert({
      calendarId: 'primary',
      resource: event,
    });

    // Redirect back to client with success
    const redirectUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}?calendar=success&eventId=${createdEvent.data.id}`;
    res.redirect(redirectUrl);
  } catch (error) {
    console.error('Calendar callback error:', error.message);
    const redirectUrl = `${process.env.CLIENT_URL || 'http://localhost:5173'}?calendar=error&msg=${encodeURIComponent(error.message)}`;
    res.redirect(redirectUrl);
  }
});

/**
 * POST /api/calendar/create
 * 
 * Creates a calendar event using a provided access token.
 * Body: { accessToken, eventDetails }
 * 
 * Returns: { success: true, eventId, eventLink }
 */
router.post('/create', async (req, res) => {
  try {
    const { accessToken, eventDetails } = req.body;

    if (!accessToken) {
      return res.status(400).json({ error: 'Access token is required.' });
    }

    const oauth2Client = getOAuth2Client();
    oauth2Client.setCredentials({ access_token: accessToken });

    const calendar = google.calendar({ version: 'v3', auth: oauth2Client });

    const event = {
      summary: eventDetails?.title || '🗳️ Election Day — Go Vote!',
      description: eventDetails?.description || 'Reminder from VoterPath AI to exercise your right to vote!',
      start: {
        dateTime: eventDetails?.startTime || new Date().toISOString(),
        timeZone: 'Asia/Kolkata',
      },
      end: {
        dateTime: eventDetails?.endTime || new Date(Date.now() + 3600000).toISOString(),
        timeZone: 'Asia/Kolkata',
      },
      reminders: {
        useDefault: false,
        overrides: [
          { method: 'popup', minutes: 10080 },
          { method: 'popup', minutes: 1440 },
          { method: 'popup', minutes: 60 },
        ],
      },
    };

    const createdEvent = await calendar.events.insert({
      calendarId: 'primary',
      resource: event,
    });

    res.json({
      success: true,
      eventId: createdEvent.data.id,
      eventLink: createdEvent.data.htmlLink,
    });
  } catch (error) {
    console.error('Calendar create error:', error.message);
    res.status(500).json({ error: 'Failed to create calendar event.' });
  }
});

module.exports = router;
