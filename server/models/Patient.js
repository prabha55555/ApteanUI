const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  patientId: {
    type: String,
    required: true,
    unique: true
  },
  doctor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  medicalHistory: {
    type: String,
    default: ''
  },
  currentMedications: {
    type: String,
    default: ''
  },
  allergies: {
    type: String,
    default: ''
  },
  primaryCondition: {
    type: String,
    default: ''
  },
  emergencyContact: {
    name: {
      type: String,
      default: ''
    },
    phone: {
      type: String,
      default: ''
    },
    relationship: {
      type: String,
      default: ''
    }
  },
  address: {
    type: String,
    default: ''
  },
  height: {
    type: Number
  },
  weight: {
    type: Number
  },
  bloodType: {
    type: String
  },
  modelResults: {
    diagnosisProbability: {
      type: Map,
      of: Number
    },
    riskScore: {
      type: Number,
      default: 0
    },
    recommendedTests: [String],
    recommendedTreatments: [String],
    lastUpdated: {
      type: Date
    }
  },
  status: {
    type: String,
    enum: ['stable', 'warning', 'critical', 'unknown'],
    default: 'unknown'
  },
  notes: [{
    content: String,
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
}, { timestamps: true });

// Add index for faster queries
patientSchema.index({ patientId: 1 });
patientSchema.index({ doctor: 1 });

module.exports = mongoose.model('Patient', patientSchema);
