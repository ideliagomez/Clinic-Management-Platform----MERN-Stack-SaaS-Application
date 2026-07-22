const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  patientId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Patient', 
    required: [true, 'Patient ID is required']
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: [true, 'User ID is required']
  },
  appointmentDate: { 
    type: Date, 
    required: [true, 'Appointment date is required']
  },
  checkIn: { 
    type: Date, 
    default: null 
  },
  checkOut: { 
    type: Date, 
    default: null 
  },
  status: { 
    type: String, 
    enum: ['SCHEDULED', 'ATTENDED', 'IN_PROGRESS', 'CANCELLED', 'NO_SHOW'],
    default: 'SCHEDULED'
  },
  durationMinutes: { 
    type: Number, 
    default: null 
  },
  dayType: { 
    type: String, 
    enum: ['Full Day', 'Morning', 'Afternoon', 'Evening'],
    default: 'Morning'
  }
}, { timestamps: true });

appointmentSchema.index({ patientId: 1 });
appointmentSchema.index({ userId: 1 });
appointmentSchema.index({ appointmentDate: 1 });
appointmentSchema.index({ status: 1 });

module.exports = mongoose.model('Appointment', appointmentSchema);