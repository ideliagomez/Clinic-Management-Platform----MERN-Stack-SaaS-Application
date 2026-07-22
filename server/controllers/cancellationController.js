const Cancellation = require('../models/Cancellation');
const Patient = require('../models/Patient');

// Get all cancellations (filtered by role)
exports.getAllCancellations = async (req, res) => {
  try {
    let query = {}
    
    // If user is PATIENT, only show their own cancellations
    if (req.user.role === 'PATIENT') {
      const patient = await Patient.findOne({ userId: req.user.userId })
      if (!patient) {
        return res.status(404).json({ message: 'Patient record not found' })
      }
      query = { patientId: patient._id }
    }
    
    const cancellations = await Cancellation.find(query)
      .populate('patientId', 'firstName lastName email phone')
      .populate('userId', 'firstName lastName email')
      .sort({ createdAt: -1 })
    
    res.json(cancellations)
  } catch (error) {
    console.error('Error fetching cancellations:', error)
    res.status(500).json({ message: error.message })
  }
}

// Create cancellation (both roles can create for themselves)
exports.createCancellation = async (req, res) => {
  try {
    let patientId = req.body.patientId
    let userId
    
    // If PATIENT is creating cancellation for themselves
    if (req.user.role === 'PATIENT') {
      const patient = await Patient.findOne({ userId: req.user.userId })
      if (!patient) {
        return res.status(404).json({ message: 'Patient record not found' })
      }
      patientId = patient._id
      userId = req.user.userId
    } else {
      // ADMIN can create for any patient
      const patient = await Patient.findById(req.body.patientId)
      if (!patient) {
        return res.status(404).json({ message: 'Patient not found' })
      }
      userId = patient.userId
    }
    
    const cancellation = new Cancellation({
      patientId: patientId,
      userId: userId,
      reason: req.body.reason,
      appointmentDate: req.body.appointmentDate,
      cancelledDate: req.body.cancelledDate || new Date(),
      notes: req.body.notes || '',
      status: req.body.status || 'PENDING'
    })
    
    const savedCancellation = await cancellation.save()
    const populatedCancellation = await Cancellation.findById(savedCancellation._id)
      .populate('patientId', 'firstName lastName email phone')
      .populate('userId', 'firstName lastName email')
    
    res.status(201).json(populatedCancellation)
  } catch (error) {
    console.error('Error creating cancellation:', error)
    res.status(400).json({ message: error.message })
  }
}

// Update cancellation (with permission check)
exports.updateCancellation = async (req, res) => {
  try {
    const cancellation = await Cancellation.findById(req.params.id)
    if (!cancellation) {
      return res.status(404).json({ message: 'Cancellation not found' })
    }
    
    // Check permission
    if (req.user.role === 'PATIENT') {
      const patient = await Patient.findOne({ userId: req.user.userId })
      if (!patient || cancellation.patientId.toString() !== patient._id.toString()) {
        return res.status(403).json({ message: 'Access denied' })
      }
    }
    
    const updateData = {
      reason: req.body.reason || cancellation.reason,
      notes: req.body.notes !== undefined ? req.body.notes : cancellation.notes,
      status: req.body.status || cancellation.status
    }
    
    const updatedCancellation = await Cancellation.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('patientId', 'firstName lastName email phone')
      .populate('userId', 'firstName lastName email')
    
    res.json(updatedCancellation)
  } catch (error) {
    console.error('Error updating cancellation:', error)
    res.status(400).json({ message: error.message })
  }
}

// Delete cancellation (with permission check)
exports.deleteCancellation = async (req, res) => {
  try {
    const cancellation = await Cancellation.findById(req.params.id)
    if (!cancellation) {
      return res.status(404).json({ message: 'Cancellation not found' })
    }
    
    // Check permission
    if (req.user.role === 'PATIENT') {
      const patient = await Patient.findOne({ userId: req.user.userId })
      if (!patient || cancellation.patientId.toString() !== patient._id.toString()) {
        return res.status(403).json({ message: 'Access denied' })
      }
    }
    
    await Cancellation.findByIdAndDelete(req.params.id)
    res.json({ message: 'Cancellation deleted successfully' })
  } catch (error) {
    console.error('Error deleting cancellation:', error)
    res.status(500).json({ message: error.message })
  }
}