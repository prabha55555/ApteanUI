const express = require('express');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');
const Patient = require('../models/Patient');
const logger = require('../utils/logger');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Mock patient data for demonstration (will be removed once the real data is used)
const mockPatients = [
  {
    id: 'PAT-001',
    name: 'John Smith',
    age: 65,
    condition: 'Hypertension',
    lastUpdate: '2 minutes ago',
    status: 'critical',
    vitals: {
      heartRate: 95,
      bloodPressure: '150/95',
      oxygen: 88,
      temperature: 99.2
    },
    aiRisk: {
      cardiacRisk: 0.85,
      deteriorationRisk: 0.72,
      overallRisk: 'High'
    }
  },
  {
    id: 'PAT-002',
    name: 'Sarah Johnson',
    age: 42,
    condition: 'Diabetes Type 2',
    lastUpdate: '5 minutes ago',
    status: 'warning',
    vitals: {
      heartRate: 78,
      bloodPressure: '130/85',
      oxygen: 96,
      temperature: 98.6
    },
    aiRisk: {
      cardiacRisk: 0.35,
      deteriorationRisk: 0.28,
      overallRisk: 'Medium'
    }
  },
  {
    id: 'PAT-003',
    name: 'Michael Brown',
    age: 58,
    condition: 'Post-surgery Recovery',
    lastUpdate: '1 minute ago',
    status: 'normal',
    vitals: {
      heartRate: 72,
      bloodPressure: '120/80',
      oxygen: 98,
      temperature: 98.4
    },
    aiRisk: {
      cardiacRisk: 0.15,
      deteriorationRisk: 0.12,
      overallRisk: 'Low'
    }
  }
];

// @route   GET /api/patients
// @desc    Get all patients
// @access  Private (Doctor only)
router.get('/', async (req, res) => {
  try {
    logger.info('Fetching all patients');
    
    res.json({
      success: true,
      data: mockPatients,
      count: mockPatients.length
    });
  } catch (error) {
    logger.error('Error fetching patients:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching patients'
    });
  }
});

// @route   GET /api/patients/:patientId
// @desc    Get patient by ID
// @access  Private
router.get('/:patientId', protect, async (req, res) => {
  try {
    const { patientId } = req.params;
    
    logger.info(`Fetching patient with ID: ${patientId}`);
    
    // First try to find in the database
    const patientRecord = await Patient.findOne({ patientId }).populate('user', 'firstName lastName email dateOfBirth');
    
    if (patientRecord) {
      logger.info(`Patient found in database: ${patientId}`);
      
      // Calculate age from date of birth if available
      let age = null;
      if (patientRecord.user.dateOfBirth) {
        const birthDate = new Date(patientRecord.user.dateOfBirth);
        const today = new Date();
        age = today.getFullYear() - birthDate.getFullYear();
        // Adjust age if birthday hasn't occurred yet this year
        if (today.getMonth() < birthDate.getMonth() || 
            (today.getMonth() === birthDate.getMonth() && today.getDate() < birthDate.getDate())) {
          age--;
        }
      }
      
      // Format data for frontend
      return res.json({
        success: true,
        data: {
          id: patientId,
          name: `${patientRecord.user.firstName} ${patientRecord.user.lastName}`,
          email: patientRecord.user.email,
          age: age || 'Unknown',
          condition: patientRecord.primaryCondition || 'Not specified',
          lastUpdate: patientRecord.updatedAt ? new Date(patientRecord.updatedAt).toLocaleString() : 'Never',
          status: patientRecord.status || 'unknown',
          vitals: patientRecord.vitals || {
            heartRate: 'N/A',
            bloodPressure: 'N/A',
            oxygen: 'N/A',
            temperature: 'N/A'
          },
          aiRisk: patientRecord.modelResults ? {
            cardiacRisk: patientRecord.modelResults.diagnosisProbability?.['Coronary Heart Disease'] || 0,
            deteriorationRisk: patientRecord.modelResults.riskScore || 0,
            overallRisk: patientRecord.modelResults.riskScore > 0.7 ? 'High' : 
                         patientRecord.modelResults.riskScore > 0.4 ? 'Medium' : 'Low'
          } : {
            cardiacRisk: 0,
            deteriorationRisk: 0,
            overallRisk: 'Unknown'
          },
          medicalHistory: patientRecord.medicalHistory || 'No history recorded',
          currentMedications: patientRecord.currentMedications || 'None',
          allergies: patientRecord.allergies || 'None known',
          emergencyContact: patientRecord.emergencyContact?.name ? 
            `${patientRecord.emergencyContact.name} (${patientRecord.emergencyContact.phone || 'No phone'})` : 
            'Not provided',
          address: patientRecord.address || 'Not provided',
          // Include any model results/recommendations
          recommendations: patientRecord.modelResults?.recommendedTreatments || [],
          recommendedTests: patientRecord.modelResults?.recommendedTests || []
        }
      });
    }
    
    // Fallback to mock data if not found in database
    const patient = mockPatients.find(p => p.id === patientId);
    
    if (!patient) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    logger.info(`Fetching patient from mock data: ${patientId}`);
    
    res.json({
      success: true,
      data: patient
    });
  } catch (error) {
    logger.error('Error fetching patient:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching patient'
    });
  }
});

// @route   POST /api/patients
// @desc    Add new patient
// @access  Private (Doctor only)
router.post('/', [
  body('firstName').notEmpty().withMessage('First name is required'),
  body('lastName').notEmpty().withMessage('Last name is required'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('primaryCondition').notEmpty().withMessage('Primary condition is required')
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

    const {
      firstName,
      lastName,
      email,
      phone,
      dateOfBirth,
      gender,
      address,
      emergencyContact,
      emergencyPhone,
      medicalHistory,
      currentMedications,
      allergies,
      primaryCondition
    } = req.body;

    // Generate new patient ID
    const newPatientId = `PAT-${Date.now().toString(36).toUpperCase()}`;

    const newPatient = {
      id: newPatientId,
      name: `${firstName} ${lastName}`,
      email,
      phone,
      dateOfBirth,
      gender,
      address,
      emergencyContact,
      emergencyPhone,
      medicalHistory,
      currentMedications,
      allergies,
      condition: primaryCondition,
      status: 'normal',
      lastUpdate: 'Just added',
      vitals: {
        heartRate: 72,
        bloodPressure: '120/80',
        oxygen: 98,
        temperature: 98.6
      },
      aiRisk: {
        cardiacRisk: 0.1,
        deteriorationRisk: 0.05,
        overallRisk: 'Low'
      }
    };

    // Add to mock data
    mockPatients.push(newPatient);

    logger.info(`New patient added: ${newPatientId}`);

    res.status(201).json({
      success: true,
      message: 'Patient added successfully',
      data: newPatient
    });

  } catch (error) {
    logger.error('Error adding patient:', error);
    res.status(500).json({
      success: false,
      message: 'Error adding patient'
    });
  }
});

// @route   PUT /api/patients/:id
// @desc    Update patient
// @access  Private
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = req.body;

    const patientIndex = mockPatients.findIndex(p => p.id === id);
    
    if (patientIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    // Update patient data
    mockPatients[patientIndex] = {
      ...mockPatients[patientIndex],
      ...updateData,
      lastUpdate: 'Just updated'
    };

    logger.info(`Patient updated: ${id}`);

    res.json({
      success: true,
      message: 'Patient updated successfully',
      data: mockPatients[patientIndex]
    });

  } catch (error) {
    logger.error('Error updating patient:', error);
    res.status(500).json({
      success: false,
      message: 'Error updating patient'
    });
  }
});

// @route   DELETE /api/patients/:id
// @desc    Delete patient
// @access  Private (Doctor only)
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const patientIndex = mockPatients.findIndex(p => p.id === id);
    
    if (patientIndex === -1) {
      return res.status(404).json({
        success: false,
        message: 'Patient not found'
      });
    }

    // Remove patient
    mockPatients.splice(patientIndex, 1);

    logger.info(`Patient deleted: ${id}`);

    res.json({
      success: true,
      message: 'Patient deleted successfully'
    });

  } catch (error) {
    logger.error('Error deleting patient:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting patient'
    });
  }
});

// @route   POST /api/patients/add
// @desc    Add a new patient
// @access  Private (Doctor only)
router.post('/add', protect, async (req, res) => {
  try {
    const {
      firstName, lastName, email, phone, dateOfBirth,
      gender, address, emergencyContact, emergencyPhone,
      medicalHistory, currentMedications, allergies, primaryCondition
    } = req.body;

    // Check if patient already exists with this email
    let patientUser = await User.findOne({ email });
    let newUser = false;

    // If no user exists, create one with patient role
    if (!patientUser) {
      // Generate a secure random password - patient will need to reset it
      const tempPassword = Math.random().toString(36).slice(-8) + Math.random().toString(36).toUpperCase().slice(-2) + Math.random().toString(36).slice(-2) + '!';
      
      patientUser = new User({
        firstName,
        lastName,
        email,
        password: tempPassword, // This will be hashed by the pre-save hook in User model
        role: 'patient',
        phone,
        dateOfBirth
      });

      patientUser.patientId = patientUser.generatePatientId();
      await patientUser.save();
      
      newUser = true;
      
      // TODO: Send email to patient with temp password and instructions to reset
    }

    // Ensure the user is a patient
    if (patientUser.role !== 'patient') {
      return res.status(400).json({
        success: false,
        message: 'Email is already registered as a non-patient user'
      });
    }

    // Create new patient record (simplified for now, without doctor association)
    const patient = new Patient({
      user: patientUser._id,
      patientId: patientUser.patientId,
      medicalHistory,
      currentMedications,
      allergies,
      primaryCondition,
      emergencyContact: {
        name: emergencyContact,
        phone: emergencyPhone
      },
      address
    });
    
    await patient.save();
    
    logger.info(`New patient added: ${patientUser.patientId}`);

    res.status(201).json({
      success: true,
      message: newUser ? 'Patient created successfully' : 'Patient updated successfully',
      patient: {
        patientId: patient.patientId,
        firstName: patientUser.firstName,
        lastName: patientUser.lastName,
        email: patientUser.email
      }
    });

  } catch (error) {
    logger.error('Error adding patient:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding patient'
    });
  }
});

module.exports = router;
