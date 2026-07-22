const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');

// Get all appointments (filtered by role)
exports.getAllAppointments = async (req, res) => {
  try {
    let query = {}
    
    // If user is PATIENT, only show their own appointments
    if (req.user.role === 'PATIENT') {
      const patient = await Patient.findOne({ userId: req.user.userId })
      if (!patient) {
        return res.status(404).json({ message: 'Patient record not found' })
      }
      query = { patientId: patient._id }
    }
    
    const appointments = await Appointment.find(query)
      .populate('patientId', 'firstName lastName email phone assignedDoctor')
      .populate('userId', 'firstName lastName email')
      .sort({ appointmentDate: -1 })
    
    res.json(appointments)
  } catch (error) {
    console.error('Error fetching appointments:', error)
    res.status(500).json({ message: error.message })
  }
}

// Get single appointment (with permission check)
exports.getAppointmentById = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
      .populate('patientId', 'firstName lastName email phone assignedDoctor')
      .populate('userId', 'firstName lastName email')
    
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' })
    }
    
    // Check permission: PATIENT can only see their own appointments
    if (req.user.role === 'PATIENT') {
      const patient = await Patient.findOne({ userId: req.user.userId })
      if (!patient || appointment.patientId._id.toString() !== patient._id.toString()) {
        return res.status(403).json({ message: 'Access denied' })
      }
    }
    
    res.json(appointment)
  } catch (error) {
    console.error('Error fetching appointment:', error)
    res.status(500).json({ message: error.message })
  }
}

// Create appointment (with role validation)
exports.createAppointment = async (req, res) => {
  try {
    console.log('Creating appointment with data:', req.body)
    
    let patientId = req.body.patientId
    let userId
    
    // If PATIENT is creating appointment for themselves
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
    
    const appointment = new Appointment({
      patientId: patientId,
      userId: userId,
      appointmentDate: req.body.appointmentDate,
      checkIn: req.body.checkIn || null,
      checkOut: req.body.checkOut || null,
      status: req.body.status || 'SCHEDULED',
      durationMinutes: req.body.durationMinutes || null,
      dayType: req.body.dayType || 'Morning'
    })
    
    const savedAppointment = await appointment.save()
    console.log('Appointment saved successfully:', savedAppointment._id)
    
    const populatedAppointment = await Appointment.findById(savedAppointment._id)
      .populate('patientId', 'firstName lastName email phone assignedDoctor')
      .populate('userId', 'firstName lastName email')
    
    res.status(201).json(populatedAppointment)
  } catch (error) {
    console.error('Error creating appointment:', error)
    res.status(400).json({ 
      message: error.message,
      details: error.errors 
    })
  }
}

// Update appointment (with permission check)
exports.updateAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' })
    }
    
    // Check permission: PATIENT can only update their own appointments
    if (req.user.role === 'PATIENT') {
      const patient = await Patient.findOne({ userId: req.user.userId })
      if (!patient || appointment.patientId.toString() !== patient._id.toString()) {
        return res.status(403).json({ message: 'Access denied' })
      }
    }
    
    const updateData = {
      appointmentDate: req.body.appointmentDate || appointment.appointmentDate,
      checkIn: req.body.checkIn !== undefined ? req.body.checkIn : appointment.checkIn,
      checkOut: req.body.checkOut !== undefined ? req.body.checkOut : appointment.checkOut,
      status: req.body.status || appointment.status,
      durationMinutes: req.body.durationMinutes !== undefined ? req.body.durationMinutes : appointment.durationMinutes,
      dayType: req.body.dayType || appointment.dayType
    }
    
    const updatedAppointment = await Appointment.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('patientId', 'firstName lastName email phone assignedDoctor')
      .populate('userId', 'firstName lastName email')
    
    res.json(updatedAppointment)
  } catch (error) {
    console.error('Error updating appointment:', error)
    res.status(400).json({ 
      message: error.message,
      details: error.errors 
    })
  }
}

// Delete appointment (with permission check)
exports.deleteAppointment = async (req, res) => {
  try {
    const appointment = await Appointment.findById(req.params.id)
    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' })
    }
    
    // Check permission: PATIENT can only delete their own appointments
    if (req.user.role === 'PATIENT') {
      const patient = await Patient.findOne({ userId: req.user.userId })
      if (!patient || appointment.patientId.toString() !== patient._id.toString()) {
        return res.status(403).json({ message: 'Access denied' })
      }
    }
    
    await Appointment.findByIdAndDelete(req.params.id)
    res.json({ message: 'Appointment deleted successfully' })
  } catch (error) {
    console.error('Error deleting appointment:', error)
    res.status(500).json({ message: error.message })
  }
}