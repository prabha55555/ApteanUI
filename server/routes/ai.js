const express = require('express');
const { body, validationResult } = require('express-validator');
const logger = require('../utils/logger');

const router = express.Router();

// Mock AI analysis data for demonstration
const mockAIAnalysis = {
  'PAT-001': {
    cardiacRisk: 0.85,
    deteriorationRisk: 0.72,
    overallRisk: 'High',
    predictions: {
      next24h: 'High risk of cardiac event',
      nextWeek: 'Monitor closely for deterioration',
      recommendations: [
        'Increase monitoring frequency',
        'Consider medication adjustment',
        'Prepare for potential intervention'
      ]
    },
    anomalies: [
      {
        type: 'heart_rate',
        severity: 'high',
        description: 'Heart rate consistently above normal range',
        confidence: 0.92
      },
      {
        type: 'blood_pressure',
        severity: 'medium',
        description: 'Blood pressure trending upward',
        confidence: 0.78
      }
    ]
  },
  'PAT-002': {
    cardiacRisk: 0.35,
    deteriorationRisk: 0.28,
    overallRisk: 'Medium',
    predictions: {
      next24h: 'Stable condition expected',
      nextWeek: 'Continue current treatment plan',
      recommendations: [
        'Maintain current medication schedule',
        'Monitor blood glucose levels',
        'Regular follow-up appointments'
      ]
    },
    anomalies: [
      {
        type: 'glucose',
        severity: 'low',
        description: 'Minor fluctuations in glucose levels',
        confidence: 0.65
      }
    ]
  },
  'PAT-003': {
    cardiacRisk: 0.15,
    deteriorationRisk: 0.12,
    overallRisk: 'Low',
    predictions: {
      next24h: 'Excellent recovery progress',
      nextWeek: 'Continue rehabilitation program',
      recommendations: [
        'Gradual increase in activity',
        'Continue physical therapy',
        'Monitor for any complications'
      ]
    },
    anomalies: []
  }
};

// @route   POST /api/ai/analyze
// @desc    Analyze patient data with AI
// @access  Private
router.post('/analyze', [
  body('patientId').notEmpty().withMessage('Patient ID is required'),
  body('vitals').isObject().withMessage('Vitals data is required')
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

    const { patientId, vitals, medicalHistory, medications } = req.body;

    // Simulate AI processing delay
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Get existing analysis or create new one
    let analysis = mockAIAnalysis[patientId];
    
    if (!analysis) {
      // Generate new analysis based on vitals
      const heartRate = vitals.heartRate || 72;
      const oxygen = vitals.oxygen || 98;
      const temperature = vitals.temperature || 98.6;
      
      // Simple risk calculation (mock AI logic)
      let cardiacRisk = 0.1;
      let deteriorationRisk = 0.1;
      
      if (heartRate > 100) cardiacRisk += 0.3;
      if (heartRate > 120) cardiacRisk += 0.2;
      if (oxygen < 95) deteriorationRisk += 0.4;
      if (oxygen < 90) deteriorationRisk += 0.3;
      if (temperature > 99.5) deteriorationRisk += 0.2;
      
      const overallRisk = Math.max(cardiacRisk, deteriorationRisk) > 0.7 ? 'High' : 
                         Math.max(cardiacRisk, deteriorationRisk) > 0.4 ? 'Medium' : 'Low';
      
      analysis = {
        cardiacRisk: Math.min(cardiacRisk, 1.0),
        deteriorationRisk: Math.min(deteriorationRisk, 1.0),
        overallRisk,
        predictions: {
          next24h: overallRisk === 'High' ? 'High risk of complications' : 
                   overallRisk === 'Medium' ? 'Monitor closely' : 'Stable condition expected',
          nextWeek: overallRisk === 'High' ? 'High risk of deterioration' : 
                    overallRisk === 'Medium' ? 'Continue monitoring' : 'Good prognosis',
          recommendations: generateRecommendations(overallRisk, vitals)
        },
        anomalies: detectAnomalies(vitals)
      };
      
      mockAIAnalysis[patientId] = analysis;
    }

    logger.info(`AI analysis completed for patient: ${patientId}`);

    res.json({
      success: true,
      data: {
        patientId,
        analysis,
        timestamp: new Date().toISOString(),
        modelVersion: '1.0.0'
      }
    });

  } catch (error) {
    logger.error('Error in AI analysis:', error);
    res.status(500).json({
      success: false,
      message: 'Error performing AI analysis'
    });
  }
});

// @route   GET /api/ai/risks/:patientId
// @desc    Get risk assessment for a patient
// @access  Private
router.get('/risks/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    
    const analysis = mockAIAnalysis[patientId];
    
    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'No AI analysis found for this patient'
      });
    }

    logger.info(`Fetching risk assessment for patient: ${patientId}`);
    
    res.json({
      success: true,
      data: {
        patientId,
        riskAssessment: {
          cardiacRisk: analysis.cardiacRisk,
          deteriorationRisk: analysis.deteriorationRisk,
          overallRisk: analysis.overallRisk,
          lastUpdated: new Date().toISOString()
        }
      }
    });
  } catch (error) {
    logger.error('Error fetching risk assessment:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching risk assessment'
    });
  }
});

// @route   GET /api/ai/predictions/:patientId
// @desc    Get AI predictions for a patient
// @access  Private
router.get('/predictions/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    
    const analysis = mockAIAnalysis[patientId];
    
    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'No AI predictions found for this patient'
      });
    }

    logger.info(`Fetching AI predictions for patient: ${patientId}`);
    
    res.json({
      success: true,
      data: {
        patientId,
        predictions: analysis.predictions,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Error fetching AI predictions:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching AI predictions'
    });
  }
});

// @route   GET /api/ai/anomalies/:patientId
// @desc    Get detected anomalies for a patient
// @access  Private
router.get('/anomalies/:patientId', async (req, res) => {
  try {
    const { patientId } = req.params;
    
    const analysis = mockAIAnalysis[patientId];
    
    if (!analysis) {
      return res.status(404).json({
        success: false,
        message: 'No AI analysis found for this patient'
      });
    }

    logger.info(`Fetching anomalies for patient: ${patientId}`);
    
    res.json({
      success: true,
      data: {
        patientId,
        anomalies: analysis.anomalies,
        timestamp: new Date().toISOString()
      }
    });
  } catch (error) {
    logger.error('Error fetching anomalies:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching anomalies'
    });
  }
});

// Helper function to generate recommendations
function generateRecommendations(riskLevel, vitals) {
  const recommendations = [];
  
  if (riskLevel === 'High') {
    recommendations.push('Increase monitoring frequency');
    recommendations.push('Consider immediate medical intervention');
    recommendations.push('Alert medical team');
  } else if (riskLevel === 'Medium') {
    recommendations.push('Monitor closely for changes');
    recommendations.push('Review current treatment plan');
    recommendations.push('Schedule follow-up appointment');
  } else {
    recommendations.push('Continue current treatment');
    recommendations.push('Maintain regular monitoring');
    recommendations.push('Follow prescribed medication schedule');
  }
  
  // Add specific recommendations based on vitals
  if (vitals.heartRate > 100) {
    recommendations.push('Monitor heart rate closely');
  }
  if (vitals.oxygen < 95) {
    recommendations.push('Check oxygen saturation regularly');
  }
  if (vitals.temperature > 99.5) {
    recommendations.push('Monitor temperature for fever');
  }
  
  return recommendations;
}

// Helper function to detect anomalies
function detectAnomalies(vitals) {
  const anomalies = [];
  
  if (vitals.heartRate > 100) {
    anomalies.push({
      type: 'heart_rate',
      severity: vitals.heartRate > 120 ? 'high' : 'medium',
      description: `Heart rate elevated: ${vitals.heartRate} bpm`,
      confidence: 0.85
    });
  }
  
  if (vitals.oxygen < 95) {
    anomalies.push({
      type: 'oxygen_saturation',
      severity: vitals.oxygen < 90 ? 'high' : 'medium',
      description: `Oxygen saturation low: ${vitals.oxygen}%`,
      confidence: 0.90
    });
  }
  
  if (vitals.temperature > 99.5) {
    anomalies.push({
      type: 'temperature',
      severity: vitals.temperature > 101 ? 'high' : 'medium',
      description: `Temperature elevated: ${vitals.temperature}°F`,
      confidence: 0.75
    });
  }
  
  return anomalies;
}

// @route   POST /api/ai/process-patient-data
// @desc    Process patient data with AI model
// @access  Private
router.post('/process-patient-data', async (req, res) => {
  try {
    const { patientId, medicalData } = req.body;

    if (!patientId || !medicalData) {
      return res.status(400).json({
        success: false,
        message: 'Patient ID and medical data are required'
      });
    }

    // This is a placeholder for the actual model processing
    // Your ML team will implement the actual model integration
    
    logger.info(`AI processing requested for patient: ${patientId}`);
    
    // Mock model processing result
    const mockResults = {
      diagnosisProbability: {
        'Hypertension': 0.82,
        'Diabetes Type 2': 0.45,
        'Coronary Heart Disease': 0.67
      },
      riskScore: 0.75,
      recommendedTests: ['Complete Blood Count', 'Lipid Panel', 'ECG'],
      recommendedTreatments: ['Diet modification', 'Regular BP monitoring']
    };
    
    // Update the Patient model with the results
    try {
      const Patient = require('../models/Patient');
      const patient = await Patient.findOne({ patientId });
      
      if (patient) {
        // Update the model results in the patient record
        patient.modelResults = {
          diagnosisProbability: mockResults.diagnosisProbability,
          riskScore: mockResults.riskScore,
          recommendedTests: mockResults.recommendedTests,
          recommendedTreatments: mockResults.recommendedTreatments,
          lastUpdated: new Date()
        };
        
        // Update patient status based on risk score
        if (mockResults.riskScore > 0.8) {
          patient.status = 'critical';
        } else if (mockResults.riskScore > 0.5) {
          patient.status = 'warning';
        } else {
          patient.status = 'stable';
        }
        
        await patient.save();
        logger.info(`Patient model results updated: ${patientId}`);
      }
    } catch (updateError) {
      logger.error(`Error updating patient with model results: ${updateError.message}`);
      // We don't want to fail the entire request if this part fails
      // So we just log the error but continue
    }
    
    res.status(200).json({
      success: true,
      message: 'Patient data processed successfully',
      results: mockResults
    });
    
  } catch (error) {
    logger.error('AI processing error:', error);
    res.status(500).json({
      success: false,
      message: 'Error processing patient data'
    });
  }
});

module.exports = router;
