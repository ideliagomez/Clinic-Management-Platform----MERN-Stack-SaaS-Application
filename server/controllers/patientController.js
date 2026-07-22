const Patient = require('../models/Patient');
const User = require('../models/User');
const bcrypt = require('bcryptjs');
const { deletePatientCascade } = require('../services/patientDeletionService');

// Get all patients (filtered by role)
exports.getAllPatients = async (req, res) => {
  try {
    let query = { isDeleted: false };
    
    // If user is PATIENT, only show their own data
    if (req.user.role === 'PATIENT') {
      const patient = await Patient.findOne({ userId: req.user.userId });
      if (!patient) {
        return res.status(404).json({ message: 'Patient record not found' });
      }
      query = { ...query, _id: patient._id };
    }
    
    const patients = await Patient.find(query)
      .populate('userId', 'firstName lastName email role');
    
    res.json(patients);
  } catch (error) {
    console.error('Error fetching patients:', error);
    res.status(500).json({ message: error.message });
  }
};

// Get single patient (with permission check)
exports.getPatientById = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id)
      .populate('userId', 'firstName lastName email role');
    
    if (!patient || patient.isDeleted) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    
    // Check permission: PATIENT can only see their own record
    if (req.user.role === 'PATIENT') {
      const currentPatient = await Patient.findOne({ userId: req.user.userId });
      if (!currentPatient || currentPatient._id.toString() !== patient._id.toString()) {
        return res.status(403).json({ message: 'Access denied' });
      }
    }
    
    res.json(patient);
  } catch (error) {
    console.error('Error fetching patient:', error);
    res.status(500).json({ message: error.message });
  }
};

// Create patient (with auto-generated user)
// Note: the ADMIN role check now lives in requireRole('ADMIN') in patientRoutes.js
exports.createPatient = async (req, res) => {
  try {
    console.log('Creating patient with data:', req.body);
    
    // Check if email already exists in active patients
    const existingPatient = await Patient.findOne({ 
      email: req.body.email,
      isDeleted: false 
    });
    
    if (existingPatient) {
      return res.status(400).json({ 
        message: 'A patient with this email already exists' 
      });
    }
    
    // Check if user already exists
    let user = await User.findOne({ email: req.body.email });
    let userId;
    
    if (user) {
      userId = user._id;
      console.log('Using existing user:', userId);
    } else {
      // Create new user
      const tempPassword = Math.random().toString(36).slice(-8);
      const hashedPassword = await bcrypt.hash(tempPassword, 10);
      
      user = new User({
        email: req.body.email,
        password: hashedPassword,
        role: 'PATIENT',
        firstName: req.body.firstName,
        lastName: req.body.lastName,
        isActive: true
      });
      const savedUser = await user.save();
      userId = savedUser._id;
      console.log('Auto-created new user for patient:', userId);
    }
    
    const patient = new Patient({
      firstName: req.body.firstName,
      lastName: req.body.lastName,
      email: req.body.email,
      phone: req.body.phone,
      specialty: req.body.specialty,
      assignedDoctor: req.body.assignedDoctor,
      consultationFee: req.body.consultationFee,
      extras: req.body.extras || 0,
      discounts: req.body.discounts || 0,
      medicalHistory: req.body.medicalHistory || '',
      status: req.body.status || 'ACTIVE',
      userId: userId,
      isDeleted: false
    });
    
    const savedPatient = await patient.save();
    console.log('Patient saved successfully:', savedPatient._id);
    
    const populatedPatient = await Patient.findById(savedPatient._id)
      .populate('userId', 'firstName lastName email role');
    
    res.status(201).json(populatedPatient);
  } catch (error) {
    console.error('Error creating patient:', error);
    res.status(400).json({ 
      message: error.message,
      details: error.errors 
    });
  }
};

// Update patient
// Note: only ADMIN reaches here (requireRole('ADMIN') in patientRoutes.js)
exports.updatePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient || patient.isDeleted) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    
    // Check if email is being changed and if new email already exists
    if (req.body.email && req.body.email !== patient.email) {
      const existingPatient = await Patient.findOne({ 
        email: req.body.email,
        isDeleted: false,
        _id: { $ne: req.params.id }
      });
      
      if (existingPatient) {
        return res.status(400).json({ message: 'Email already in use by another patient' });
      }
    }
    
    const updateData = {
      firstName: req.body.firstName || patient.firstName,
      lastName: req.body.lastName || patient.lastName,
      email: req.body.email || patient.email,
      phone: req.body.phone || patient.phone,
      specialty: req.body.specialty || patient.specialty,
      assignedDoctor: req.body.assignedDoctor || patient.assignedDoctor,
      consultationFee: req.body.consultationFee || patient.consultationFee,
      extras: req.body.extras !== undefined ? req.body.extras : patient.extras,
      discounts: req.body.discounts !== undefined ? req.body.discounts : patient.discounts,
      medicalHistory: req.body.medicalHistory !== undefined ? req.body.medicalHistory : patient.medicalHistory,
      status: req.body.status || patient.status
    };
    
    const updatedPatient = await Patient.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('userId', 'firstName lastName email role');
    
    // Update associated user
    if (updatedPatient.userId) {
      await User.findByIdAndUpdate(updatedPatient.userId._id, {
        firstName: updatedPatient.firstName,
        lastName: updatedPatient.lastName,
        email: updatedPatient.email
      });
    }
    
    console.log('Patient updated successfully');
    res.json(updatedPatient);
  } catch (error) {
    console.error('Error updating patient:', error);
    res.status(400).json({ 
      message: error.message,
      details: error.errors 
    });
  }
};

// Hard delete - Permanently remove patient and all related data
// Note: only ADMIN reaches here (requireRole('ADMIN') in patientRoutes.js)
exports.deletePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    
    console.log('Permanently deleting patient:', patient.email);
    
    const result = await deletePatientCascade({
      patientId: patient._id,
      userId: patient.userId
    });
    
    console.log('Cascade delete result:', result);
    
    res.json({ message: 'Patient and all related data permanently deleted' });
  } catch (error) {
    console.error('Error deleting patient:', error);
    res.status(500).json({ message: error.message });
  }
};

// Soft delete - Just mark as deleted, keep in database
// Note: only ADMIN reaches here (requireRole('ADMIN') in patientRoutes.js)
exports.softDeletePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    
    console.log('Soft deleting patient:', patient.email);
    
    patient.isDeleted = true;
    await patient.save();
    
    // Also deactivate the user
    if (patient.userId) {
      await User.findByIdAndUpdate(patient.userId, { isActive: false });
    }
    
    res.json({ message: 'Patient soft deleted successfully' });
  } catch (error) {
    console.error('Error soft deleting patient:', error);
    res.status(500).json({ message: error.message });
  }
};

// Restore soft-deleted patient
// Note: only ADMIN reaches here (requireRole('ADMIN') in patientRoutes.js)
exports.restorePatient = async (req, res) => {
  try {
    const patient = await Patient.findById(req.params.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }
    
    if (!patient.isDeleted) {
      return res.status(400).json({ message: 'Patient is not deleted' });
    }
    
    console.log('Restoring patient:', patient.email);
    
    patient.isDeleted = false;
    await patient.save();
    
    // Reactivate the user
    if (patient.userId) {
      await User.findByIdAndUpdate(patient.userId, { isActive: true });
    }
    
    const restoredPatient = await Patient.findById(patient._id)
      .populate('userId', 'firstName lastName email role');
    
    res.json({ 
      message: 'Patient restored successfully', 
      patient: restoredPatient 
    });
  } catch (error) {
    console.error('Error restoring patient:', error);
    res.status(500).json({ message: error.message });
  }
};

// Debug - Get all patients including deleted (for testing, admin only)
// Note: only ADMIN reaches here (requireRole('ADMIN') in patientRoutes.js)
exports.debugGetAll = async (req, res) => {
  try {
    const allPatients = await Patient.find({})
      .populate('userId', 'firstName lastName email role');
    
    const activePatients = allPatients.filter(p => !p.isDeleted);
    const deletedPatients = allPatients.filter(p => p.isDeleted);
    
    res.json({
      total: allPatients.length,
      active: activePatients.length,
      deleted: deletedPatients.length,
      activeList: activePatients,
      deletedList: deletedPatients
    });
  } catch (error) {
    console.error('Error in debug getAll:', error);
    res.status(500).json({ message: error.message });
  }
};