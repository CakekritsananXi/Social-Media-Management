
const express = require('express');
const router = express.Router();
const { authenticateToken } = require('../middleware/auth');
const IntegrationService = require('../services/integrationService');

const integrationService = new IntegrationService();

// CRM Integrations
router.post('/crm/salesforce/connect', authenticateToken, async (req, res) => {
  try {
    const { instanceUrl, accessToken, refreshToken } = req.body;
    
    if (!instanceUrl || !accessToken) {
      return res.status(400).json({ error: 'Instance URL and access token are required' });
    }

    const result = await integrationService.connectSalesforce({
      instanceUrl,
      accessToken,
      refreshToken
    });

    if (result.success) {
      res.json({ message: 'Salesforce connected successfully', connection: result.connection });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Error connecting to Salesforce:', error);
    res.status(500).json({ error: 'Failed to connect to Salesforce' });
  }
});

router.post('/crm/hubspot/connect', authenticateToken, async (req, res) => {
  try {
    const { apiKey, portalId } = req.body;
    
    if (!apiKey || !portalId) {
      return res.status(400).json({ error: 'API key and portal ID are required' });
    }

    const result = await integrationService.connectHubSpot({
      apiKey,
      portalId
    });

    if (result.success) {
      res.json({ message: 'HubSpot connected successfully', connection: result.connection });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Error connecting to HubSpot:', error);
    res.status(500).json({ error: 'Failed to connect to HubSpot' });
  }
});

router.post('/crm/sync', authenticateToken, async (req, res) => {
  try {
    const { platform } = req.body;
    
    if (!platform) {
      return res.status(400).json({ error: 'Platform is required' });
    }

    const result = await integrationService.syncCustomerData(platform);
    res.json({ message: 'Data synced successfully', data: result });
  } catch (error) {
    console.error('Error syncing CRM data:', error);
    res.status(500).json({ error: 'Failed to sync CRM data' });
  }
});

// Design Tool Integrations
router.post('/design/canva/connect', authenticateToken, async (req, res) => {
  try {
    const { apiKey, userId } = req.body;
    
    if (!apiKey || !userId) {
      return res.status(400).json({ error: 'API key and user ID are required' });
    }

    const result = await integrationService.connectCanva({
      apiKey,
      userId
    });

    if (result.success) {
      res.json({ message: 'Canva connected successfully', connection: result.connection });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Error connecting to Canva:', error);
    res.status(500).json({ error: 'Failed to connect to Canva' });
  }
});

router.post('/design/figma/connect', authenticateToken, async (req, res) => {
  try {
    const { accessToken, teamId } = req.body;
    
    if (!accessToken || !teamId) {
      return res.status(400).json({ error: 'Access token and team ID are required' });
    }

    const result = await integrationService.connectFigma({
      accessToken,
      teamId
    });

    if (result.success) {
      res.json({ message: 'Figma connected successfully', connection: result.connection });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Error connecting to Figma:', error);
    res.status(500).json({ error: 'Failed to connect to Figma' });
  }
});

router.get('/design/assets/:platform/:projectId', authenticateToken, async (req, res) => {
  try {
    const { platform, projectId } = req.params;
    
    const assets = await integrationService.importDesignAssets(platform, projectId);
    res.json(assets);
  } catch (error) {
    console.error('Error importing design assets:', error);
    res.status(500).json({ error: 'Failed to import design assets' });
  }
});

router.get('/design/stock-photos', authenticateToken, async (req, res) => {
  try {
    const { query, platform = 'unsplash' } = req.query;
    
    if (!query) {
      return res.status(400).json({ error: 'Search query is required' });
    }

    const photos = await integrationService.accessStockPhotos(query, platform);
    res.json(photos);
  } catch (error) {
    console.error('Error accessing stock photos:', error);
    res.status(500).json({ error: 'Failed to access stock photos' });
  }
});

// Analytics Integrations
router.post('/analytics/google/connect', authenticateToken, async (req, res) => {
  try {
    const { clientId, clientSecret, refreshToken, propertyId } = req.body;
    
    if (!clientId || !clientSecret || !refreshToken || !propertyId) {
      return res.status(400).json({ error: 'All Google Analytics credentials are required' });
    }

    const result = await integrationService.connectGoogleAnalytics({
      clientId,
      clientSecret,
      refreshToken,
      propertyId
    });

    if (result.success) {
      res.json({ message: 'Google Analytics connected successfully', connection: result.connection });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Error connecting to Google Analytics:', error);
    res.status(500).json({ error: 'Failed to connect to Google Analytics' });
  }
});

router.get('/analytics/sync/:platform', authenticateToken, async (req, res) => {
  try {
    const { platform } = req.params;
    const { startDate, endDate } = req.query;
    
    const dateRange = {
      startDate: startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: endDate || new Date().toISOString()
    };

    const data = await integrationService.syncAnalyticsData(platform, dateRange);
    res.json(data);
  } catch (error) {
    console.error('Error syncing analytics data:', error);
    res.status(500).json({ error: 'Failed to sync analytics data' });
  }
});

router.get('/analytics/attribution', authenticateToken, async (req, res) => {
  try {
    const attribution = await integrationService.setupCrossPlatformAttribution();
    res.json(attribution);
  } catch (error) {
    console.error('Error setting up attribution:', error);
    res.status(500).json({ error: 'Failed to setup attribution' });
  }
});

// Communication Integrations
router.post('/communication/slack/connect', authenticateToken, async (req, res) => {
  try {
    const { botToken, userToken, teamId } = req.body;
    
    if (!botToken || !teamId) {
      return res.status(400).json({ error: 'Bot token and team ID are required' });
    }

    const result = await integrationService.connectSlack({
      botToken,
      userToken,
      teamId
    });

    if (result.success) {
      res.json({ message: 'Slack connected successfully', connection: result.connection });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Error connecting to Slack:', error);
    res.status(500).json({ error: 'Failed to connect to Slack' });
  }
});

router.post('/communication/teams/connect', authenticateToken, async (req, res) => {
  try {
    const { tenantId, clientId, clientSecret } = req.body;
    
    if (!tenantId || !clientId || !clientSecret) {
      return res.status(400).json({ error: 'All Teams credentials are required' });
    }

    const result = await integrationService.connectTeams({
      tenantId,
      clientId,
      clientSecret
    });

    if (result.success) {
      res.json({ message: 'Teams connected successfully', connection: result.connection });
    } else {
      res.status(400).json({ error: result.error });
    }
  } catch (error) {
    console.error('Error connecting to Teams:', error);
    res.status(500).json({ error: 'Failed to connect to Teams' });
  }
});

router.post('/communication/notify', authenticateToken, async (req, res) => {
  try {
    const { type, message, channels } = req.body;
    
    if (!type || !message || !channels || !Array.isArray(channels)) {
      return res.status(400).json({ error: 'Type, message, and channels array are required' });
    }

    const results = await integrationService.sendNotification(type, message, channels);
    res.json({ results });
  } catch (error) {
    console.error('Error sending notifications:', error);
    res.status(500).json({ error: 'Failed to send notifications' });
  }
});

router.post('/communication/push', authenticateToken, async (req, res) => {
  try {
    const { deviceTokens, message } = req.body;
    
    if (!deviceTokens || !Array.isArray(deviceTokens) || !message) {
      return res.status(400).json({ error: 'Device tokens array and message are required' });
    }

    const result = await integrationService.setupPushNotifications(deviceTokens, message);
    res.json(result);
  } catch (error) {
    console.error('Error sending push notifications:', error);
    res.status(500).json({ error: 'Failed to send push notifications' });
  }
});

// Get all connected integrations
router.get('/connections', authenticateToken, async (req, res) => {
  try {
    const connections = Array.from(integrationService.connections.entries()).map(([platform, connection]) => ({
      platform,
      status: connection.status,
      connectedAt: connection.connectedAt
    }));
    
    res.json({ connections });
  } catch (error) {
    console.error('Error fetching connections:', error);
    res.status(500).json({ error: 'Failed to fetch connections' });
  }
});

module.exports = router;
