const mongoose = require('mongoose');

const cancellationSchema = new mongoose.Schema({
  patientId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'Patient', 
    required: true 
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: 'User', 
    required: true 
  },
  reason: { 
    type: String, 
    enum: ['SICK', 'EMERGENCY', 'ILLNESS', 'OTHER'], 
    required: true 
  },
  appointmentDate: { type: Date, required: true },
  cancelledDate: { type: Date, default: Date.now },
  notes: String,
  status: { 
    type: String, 
    enum: ['PENDING', 'CONFIRMED', 'REJECTED'], 
    default: 'PENDING' 
  }
}, { timestamps: true });

// Indexes
cancellationSchema.index({ patientId: 1 });
cancellationSchema.index({ userId: 1 });
cancellationSchema.index({ status: 1 });

module.exports = mongoose.model('Cancellation', cancellationSchema);