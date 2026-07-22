const User = require('../models/User');
const { deletePatientCascadeByUserId } = require('../services/patientDeletionService');
const Patient = require('../models/Patient');

// Get all users
// Note: only ADMIN reaches here (requireRole('ADMIN') in userRoutes.js)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({}).select('-password');
    res.json(users);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get user by ID
// Note: only ADMIN reaches here (requireRole('ADMIN') in userRoutes.js)
exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Create user
// Note: only ADMIN reaches here (requireRole('ADMIN') in userRoutes.js)
// Fixed: previously did `new User(req.body)`, allowing mass assignment of
// any field (e.g. isActive, timestamps, or unexpected properties). Now only
// the fields the User model actually needs are pulled from the body.
exports.createUser = async (req, res) => {
  try {
    const { email, password, role, firstName, lastName, isActive } = req.body;

    const user = new User({
      email,
      password,
      role,
      firstName,
      lastName,
      isActive
    });
    const savedUser = await user.save();
    
    // If role is PATIENT, create patient record
    if (user.role === 'PATIENT') {
      const patient = new Patient({
        userId: savedUser._id,
        firstName: savedUser.firstName,
        lastName: savedUser.lastName,
        email: savedUser.email,
        phone: req.body.phone || '',
        specialty: req.body.specialty || 'General Medicine',
        assignedDoctor: req.body.assignedDoctor || 'Not assigned',
        consultationFee: req.body.consultationFee || 0
      });
      await patient.save();
    }
    
    res.status(201).json({ 
      message: 'User created successfully',
      user: { ...savedUser.toObject(), password: undefined }
    });
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
};

// Delete user with cascade
// Note: only ADMIN reaches here (requireRole('ADMIN') in userRoutes.js)
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    // Cascade delete all related data (patient record, appointments,
    // invoices, cancellations) and the user itself, in one place.
    const result = await deletePatientCascadeByUserId(user._id);
    
    res.json({ message: 'User and all related data deleted successfully', result });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};