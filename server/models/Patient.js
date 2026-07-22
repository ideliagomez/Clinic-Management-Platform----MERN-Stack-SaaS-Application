const mongoose = require('mongoose');

const patientSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  firstName: { 
    type: String, 
    required: [true, 'First name is required'],
    trim: true
  },
  lastName: { 
    type: String, 
    required: [true, 'Last name is required'],
    trim: true
  },
  email: { 
    type: String, 
    required: [true, 'Email is required'],
    lowercase: true,
    trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please enter a valid email']
  },
  phone: { 
    type: String, 
    required: [true, 'Phone number is required'],
    trim: true
  },
  // Keep this list in sync with SPECIALTIES in client/src/assets/assets.jsx —
  // they're two independent copies of the same enum (no shared package
  // between client/server), so adding a specialty here without updating the
  // other means the client's registration form and this validator disagree.
  // TODO: consider exposing this via a small GET endpoint instead, so the
  // client fetches it rather than hardcoding a second copy.
  specialty: {
    type: String,
    required: [true, 'Specialty is required'],
    enum: ["Cardiology", "Pediatrics", "Gynecology", "Dermatology", "Neurology", "Orthopedics", "Ophthalmology", "Psychiatry", "Radiology", "General Medicine"]
  },
  assignedDoctor: { 
    type: String, 
    required: [true, 'Assigned doctor is required'],
    trim: true
  },
  consultationFee: { 
    type: Number, 
    required: [true, 'Consultation fee is required'],
    min: 0
  },
  extras: { 
    type: Number, 
    default: 0,
    min: 0
  },
  discounts: { 
    type: Number, 
    default: 0,
    min: 0
  },
  medicalHistory: { 
    type: String, 
    default: '',
    trim: true
  },
  status: { 
    type: String, 
    enum: ['ACTIVE', 'INACTIVE'], 
    default: 'ACTIVE' 
  },
  registrationDate: { 
    type: Date, 
    default: Date.now 
  },
  image: { 
    type: String, 
    default: '' 
  },
  isDeleted: { 
    type: Boolean, 
    default: false 
  }
}, { 
  timestamps: true 
});

// Indexes for better query performance
patientSchema.index({ userId: 1 }, { unique: true });
patientSchema.index({ email: 1 });
patientSchema.index({ isDeleted: 1 });
patientSchema.index({ specialty: 1 });
patientSchema.index({ status: 1 });

// Compound index for email + isDeleted
patientSchema.index({ email: 1, isDeleted: 1 });

module.exports = mongoose.model('Patient', patientSchema);