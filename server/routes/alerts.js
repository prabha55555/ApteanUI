const express = require('express');
const { body, validationResult } = require('express-validator');
const logger = require('../utils/logger');

const router = express.Router();

// Mock alerts data for demonstration
const mockAlerts = [
  {
    id: 1,
    patientId: 'PAT-001',
    type: 'critical',
    message: 'Heart rate elevated above normal range',
    timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(), // 2 minutes ago
    acknowledged: false,
    severity: 'high',
    category: 'vital'
  },
  {
    id: 2,
    patientId: 'PAT-001',
    type: 'warning',
    message: 'Blood pressure trending upward',
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(), // 15 minutes ago
    acknowledged: true,
    severity: 'medium',
    category: 'vital'
  },
  {
    id: 3,
    patientId: 'PAT-004',
    type: 'critical',
    message: 'Oxygen saturation critically low',
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(), // 5 minutes ago
    acknowledged: false,
    severity: 'high',
    category: 'vital'
  },
  {
    id: 4,
    patientId: 'PAT-002',
    type: 'info',
    message: 'Medication reminder: Take evening dose',
    timestamp: new Date(Date.now() - 30 * 60 * 1000).toISOString(), // 30 minutes ago
    acknowledged: false,
    severity: 'low',
    category: 'medication'
  }
];

// @route   GET /api/alerts
// @desc    Get all alerts
// @access  Private
router.get('/', async (req, res) => {
  try {
    const { patientId, type, acknowledged, limit = 50 } = req.query;
    
    let filteredAlerts = [...mockAlerts];
    
    // Filter by patient ID
    if (patientId) {
      filteredAlerts = filteredAlerts.filter(alert => alert.patientId === patientId);
    }
    
    // Filter by type
    if (type) {
      filteredAlerts = filteredAlerts.filter(alert => alert.type === type);
    }
    
    // Filter by acknowledged status
    if (acknowledged !== undefined) {
      const isAcknowledged = acknowledged === 'true';
      filteredAlerts = filteredAlerts.filter(alert => alert.acknowledged === isAcknowledged);
    }
    
    // Sort by timestamp (newest first)
    filteredAlerts.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
    
    // Limit results
    filteredAlerts = filteredAlerts.slice(0, parseInt(limit));

    logger.info(`Fetching alerts - Count: ${filteredAlerts.length}`);
    
    res.json({
      success: true,
      data: filteredAlerts,
      count: filteredAlerts.length
    });
  } catch (error) {
    logger.error('Error fetching alerts:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching alerts'
    });
  }
});

// @route   GET /api/alerts/:id
// @desc    Get alert by ID
// @access  Private
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const alert = mockAlerts.find(a => a.id === parseInt(id));
    
    if (!alert) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    logger.info(`Fetching alert: ${id}`);
    
    res.json({
      success: true,
      data: alert
    });
  } catch (error) {
    logger.error('Error fetching alert:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching alert'
    });
  }
});

// @route   POST /api/alerts
// @desc    Create new alert
// @access  Private
router.post('/', [
  body('patientId').notEmpty().withMessage('Patient ID is required'),
  body('type').isIn(['critical', 'warning', 'info']).withMessage('Type must be critical, warning, or info'),
  body('message').notEmpty().withMessage('Message is required'),
  body('severity').isIn(['high', 'medium', 'low']).withMessage('Severity must be high, medium, or low'),
  body('category').notEmpty().withMessage('Category is required')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { patientId, type, message, severity, category } = req.body;

    // Create new alert
    const newAlert = {
      id: mockAlerts.length + 1,
      patientId,
      type,
      message,
      severity,
      category,
      timestamp: new Date().toISOString(),
      acknowledged: false
    };

    mockAlerts.unshift(newAlert); // Add to beginning of array

    logger.info(`New alert created: ${newAlert.id} for patient ${patientId}`);

    // Emit real-time alert via Socket.io
    const io = req.app.get('io');
    if (io) {
      io.to(`patient-${patientId}`).emit('vital-alert', {
        alert: newAlert,
        message: `Critical Alert: ${message}`
      });
      
      // Also emit to all connected clients for critical alerts
      if (type === 'critical') {
        io.emit('critical-alert', newAlert);
      }
    }

    res.status(201).json({
      success: true,
      message: 'Alert created successfully',
      data: newAlert
    });

  } catch (error) {
    logger.error('Error creating alert:', error);
    res.status(500).json({
      success: false,
      message: 'Error creating alert'
    });
  }
});

// @route   PUT /api/alerts/:id/acknowledge
// @desc    Acknowledge an alert
// @access  Private
router.put('/:id/acknowledge', async (req, res) => {
  try {
    const { id } = req.params;
    const { acknowledgedBy, notes } = req.body;
    
    const alertIndex = mockAlerts.findIndex(a => a.id === parseInt(id));
    
    if (alertIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Alert not found'
      });
    }

    // Update alert
    mockAlerts[alertIndex] = {
      ...mockAlerts[alertIndex],
      acknowledged: true,
      acknowledgedBy: acknowledgedBy || 'System',
      acknowledgedAt: new Date().toISOString(),
      notes: notes || ''
    };

    logger.info(`Alert acknowledged: ${id} by ${acknowledgedBy || 'System'}`);

    res.json({
      success: true,
      message: 'Alert acknowledged successfully',
      data: mockAlerts[alertIndex]
    });

  } catch (error) {
    logger.error('Error acknowledging alert:', error);
    res.status(500).json({
      success: false,
      message: 'Error acknowledging alert'
    });
  }
});

// @route   GET /api/alerts/stats/summary
// @desc    Get alert statistics summary
// @access  Private
router.get('/stats/summary', async (req, res) => {
  try {
    const now = new Date();
    const last24h = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    
    // Filter alerts from last 24 hours
    const recentAlerts = mockAlerts.filter(alert => 
      new Date(alert.timestamp) >= last24h
    );

    const stats = {
      total: recentAlerts.length,
      critical: recentAlerts.filter(a => a.type === 'critical').length,
      warning: recentAlerts.filter(a => a.type === 'warning').length,
      info: recentAlerts.filter(a => a.type === 'info').length,
      acknowledged: recentAlerts.filter(a => a.acknowledged).length,
      unacknowledged: recentAlerts.filter(a => !a.acknowledged).length,
      byPatient: {}
    };

    // Group by patient
    recentAlerts.forEach(alert => {
      if (!stats.byPatient[alert.patientId]) {
        stats.byPatient[alert.patientId] = {
          total: 0,
          critical: 0,
          warning: 0,
          info: 0
        };
      }
      stats.byPatient[alert.patientId].total++;
      stats.byPatient[alert.patientId][alert.type]++;
    });

    logger.info('Fetching alert statistics summary');
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    logger.error('Error fetching alert statistics:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching alert statistics'
    });
  }
});

module.exports = router;
