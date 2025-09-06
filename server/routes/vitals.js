const express = require('express');
const { body, validationResult } = require('express-validator');
const logger = require('../utils/logger');

const router = express.Router();

// Mock vital data for demonstration
const mockVitalHistory = {
  'PAT-001': [
    { time: '00:00', heartRate: 78, bloodPressure: 120, oxygen: 95, temperature: 98.6 },
    { time: '02:00', heartRate: 82, bloodPressure: 125, oxygen: 94, temperature: 98.7 },
    { time: '04:00', heartRate: 85, bloodPressure: 130, oxygen: 93, temperature: 98.8 },
    { time: '06:00', heartRate: 88, bloodPressure: 135, oxygen: 92, temperature: 99.0 },
    { time: '08:00', heartRate: 92, bloodPressure: 140, oxygen: 90, temperature: 99.1 },
    { time: '10:00', heartRate: 95, bloodPressure: 145, oxygen: 88, temperature: 99.2 },
  ],
  'PAT-002': [
    { time: '00:00', heartRate: 75, bloodPressure: 125, oxygen: 97, temperature: 98.5 },
    { time: '02:00', heartRate: 76, bloodPressure: 128, oxygen: 96, temperature: 98.6 },
    { time: '04:00', heartRate: 77, bloodPressure: 130, oxygen: 96, temperature: 98.6 },
    { time: '06:00', heartRate: 78, bloodPressure: 130, oxygen: 96, temperature: 98.6 },
    { time: '08:00', heartRate: 78, bloodPressure: 130, oxygen: 96, temperature: 98.6 },
    { time: '10:00', heartRate: 78, bloodPressure: 130, oxygen: 96, temperature: 98.6 },
  ],
  'PAT-003': [
    { time: '00:00', heartRate: 70, bloodPressure: 115, oxygen: 98, temperature: 98.4 },
    { time: '02:00', heartRate: 71, bloodPressure: 118, oxygen: 98, temperature: 98.4 },
    { time: '04:00', heartRate: 72, bloodPressure: 120, oxygen: 98, temperature: 98.4 },
    { time: '06:00', heartRate: 72, bloodPressure: 120, oxygen: 98, temperature: 98.4 },
    { time: '08:00', heartRate: 72, bloodPressure: 120, oxygen: 98, temperature: 98.4 },
    { time: '10:00', heartRate: 72, bloodPressure: 120, oxygen: 98, temperature: 98.4 },
  ]
};

// @route   GET /api/vitals/:patientId
// @desc    Get current vitals for a patient
// @access  Private
router.get('/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    
    // Get the latest vital reading
    const history = mockVitalHistory[patientId];
    if (!history || history.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No vital data found for this patient'
      });
    }

    const currentVitals = history[history.length - 1];

    logger.info(`Fetching current vitals for patient: ${patientId}`);
    
    res.json({
      success: true,
      data: {
        patientId,
        timestamp: new Date().toISOString(),
        vitals: currentVitals
      }
    });
  } catch (error) {
    logger.error('Error fetching vitals:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching vitals'
    });
  }
});

// @route   GET /api/vitals/:patientId/history
// @desc    Get vital history for a patient
// @access  Private
router.get('/:patientId/history', async (req, res) => {
  try {
    const { patientId } = req.params;
    const { timeframe = '24h' } = req.query;
    
    const history = mockVitalHistory[patientId];
    if (!history) {
      return res.status(404).json({
        success: false,
        message: 'No vital history found for this patient'
      });
    }

    // Filter based on timeframe (mock implementation)
    let filteredHistory = history;
    if (timeframe === '12h') {
      filteredHistory = history.slice(-6); // Last 6 readings
    } else if (timeframe === '7d') {
      filteredHistory = history; // All available data
    }

    logger.info(`Fetching vital history for patient: ${patientId} (${timeframe})`);
    
    res.json({
      success: true,
      data: {
        patientId,
        timeframe,
        history: filteredHistory
      }
    });
  } catch (error) {
    logger.error('Error fetching vital history:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching vital history'
    });
  }
});

// @route   POST /api/vitals
// @desc    Record new vital signs
// @access  Private
router.post('/', [
  body('patientId').notEmpty().withMessage('Patient ID is required'),
  body('heartRate').isNumeric().withMessage('Heart rate must be a number'),
  body('bloodPressure').notEmpty().withMessage('Blood pressure is required'),
  body('oxygen').isNumeric().withMessage('Oxygen level must be a number'),
  body('temperature').isNumeric().withMessage('Temperature must be a number')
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

    const { patientId, heartRate, bloodPressure, oxygen, temperature } = req.body;

    // Create new vital reading
    const newReading = {
      time: new Date().toLocaleTimeString('en-US', { 
        hour12: false, 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      heartRate: parseInt(heartRate),
      bloodPressure: parseInt(bloodPressure.split('/')[0]), // Extract systolic
      oxygen: parseInt(oxygen),
      temperature: parseFloat(temperature)
    };

    // Add to history
    if (!mockVitalHistory[patientId]) {
      mockVitalHistory[patientId] = [];
    }
    
    mockVitalHistory[patientId].push(newReading);

    // Keep only last 24 readings (simulate 24 hours of hourly readings)
    if (mockVitalHistory[patientId].length > 24) {
      mockVitalHistory[patientId] = mockVitalHistory[patientId].slice(-24);
    }

    logger.info(`New vital reading recorded for patient: ${patientId}`);

    // Emit real-time update via Socket.io
    const io = req.app.get('io');
    if (io) {
      io.to(`patient-${patientId}`).emit('vital-update', {
        patientId,
        vitals: newReading,
        timestamp: new Date().toISOString()
      });
    }

    res.status(201).json({
      success: true,
      message: 'Vital signs recorded successfully',
      data: {
        patientId,
        vitals: newReading,
        timestamp: new Date().toISOString()
      }
    });

  } catch (error) {
    logger.error('Error recording vitals:', error);
    res.status(500).json({
      success: false,
      message: 'Error recording vitals'
    });
  }
});

// @route   GET /api/vitals/:patientId/trends
// @desc    Get vital trends analysis
// @access  Private
router.get('/:patientId/trends', async (req, res) => {
  try {
    const { patientId } = req.params;
    
    const history = mockVitalHistory[patientId];
    if (!history || history.length < 2) {
      return res.status(404).json({
        success: false,
        message: 'Insufficient data for trend analysis'
      });
    }

    // Calculate trends (mock implementation)
    const latest = history[history.length - 1];
    const previous = history[history.length - 2];

    const trends = {
      heartRate: {
        current: latest.heartRate,
        previous: previous.heartRate,
        trend: latest.heartRate > previous.heartRate ? 'increasing' : 'decreasing',
        change: Math.abs(latest.heartRate - previous.heartRate)
      },
      oxygen: {
        current: latest.oxygen,
        previous: previous.oxygen,
        trend: latest.oxygen > previous.oxygen ? 'increasing' : 'decreasing',
        change: Math.abs(latest.oxygen - previous.oxygen)
      },
      temperature: {
        current: latest.temperature,
        previous: previous.temperature,
        trend: latest.temperature > previous.temperature ? 'increasing' : 'decreasing',
        change: Math.abs(latest.temperature - previous.temperature)
      }
    };

    logger.info(`Fetching vital trends for patient: ${patientId}`);
    
    res.json({
      success: true,
      data: {
        patientId,
        trends,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Error fetching vital trends:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching vital trends'
    });
  }
});

module.exports = router;
