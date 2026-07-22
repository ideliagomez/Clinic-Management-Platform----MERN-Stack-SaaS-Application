const Invoice = require('../models/Invoice');
const Patient = require('../models/Patient');

// Get all invoices (filtered by role)
exports.getAllInvoices = async (req, res) => {
  try {
    let query = {}
    
    // If user is PATIENT, only show their own invoices
    if (req.user.role === 'PATIENT') {
      const patient = await Patient.findOne({ userId: req.user.userId })
      if (!patient) {
        return res.status(404).json({ message: 'Patient record not found' })
      }
      query = { patientId: patient._id }
    }
    
    const invoices = await Invoice.find(query)
      .populate('patientId', 'firstName lastName email phone assignedDoctor')
      .populate('userId', 'firstName lastName email')
      .sort({ year: -1, month: -1 })
    
    res.json(invoices)
  } catch (error) {
    console.error('Error fetching invoices:', error)
    res.status(500).json({ message: error.message })
  }
}

// Get single invoice (with permission check)
exports.getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate('patientId', 'firstName lastName email phone assignedDoctor')
      .populate('userId', 'firstName lastName email')
    
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' })
    }
    
    // Check permission
    if (req.user.role === 'PATIENT') {
      const patient = await Patient.findOne({ userId: req.user.userId })
      if (!patient || invoice.patientId._id.toString() !== patient._id.toString()) {
        return res.status(403).json({ message: 'Access denied' })
      }
    }
    
    res.json(invoice)
  } catch (error) {
    console.error('Error fetching invoice:', error)
    res.status(500).json({ message: error.message })
  }
}

// Create invoice
// Note: only ADMIN reaches here (requireRole('ADMIN') in invoiceRoutes.js)
exports.createInvoice = async (req, res) => {
  try {
    console.log('Creating invoice with data:', req.body)
    
    const patient = await Patient.findById(req.body.patientId)
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' })
    }
    
    const existingInvoice = await Invoice.findOne({
      patientId: req.body.patientId,
      month: req.body.month,
      year: req.body.year
    })
    
    if (existingInvoice) {
      return res.status(400).json({ 
        message: 'Invoice already exists for this patient and month/year' 
      })
    }
    
    const invoice = new Invoice({
      patientId: req.body.patientId,
      userId: patient.userId,
      month: req.body.month,
      year: req.body.year,
      consultationFee: req.body.consultationFee || 0,
      extras: req.body.extras || 0,
      discounts: req.body.discounts || 0
      // total is computed by Invoice.js's pre('validate') hook
    })
    
    const savedInvoice = await invoice.save()
    const populatedInvoice = await Invoice.findById(savedInvoice._id)
      .populate('patientId', 'firstName lastName email phone assignedDoctor')
      .populate('userId', 'firstName lastName email')
    
    res.status(201).json(populatedInvoice)
  } catch (error) {
    console.error('Error creating invoice:', error)
    res.status(400).json({ message: error.message })
  }
}

// Update invoice
// Note: only ADMIN reaches here (requireRole('ADMIN') in invoiceRoutes.js)
exports.updateInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' })
    }
    
    const consultationFee = req.body.consultationFee !== undefined ? req.body.consultationFee : invoice.consultationFee
    const extras = req.body.extras !== undefined ? req.body.extras : invoice.extras
    const discounts = req.body.discounts !== undefined ? req.body.discounts : invoice.discounts
    
    const updateData = {
      month: req.body.month || invoice.month,
      year: req.body.year || invoice.year,
      consultationFee: consultationFee,
      extras: extras,
      discounts: discounts
      // total is recomputed by Invoice.js's pre('findOneAndUpdate') hook
    }
    
    const updatedInvoice = await Invoice.findByIdAndUpdate(
      req.params.id,
      updateData,
      { new: true, runValidators: true }
    ).populate('patientId', 'firstName lastName email phone assignedDoctor')
      .populate('userId', 'firstName lastName email')
    
    res.json(updatedInvoice)
  } catch (error) {
    console.error('Error updating invoice:', error)
    res.status(400).json({ message: error.message })
  }
}

// Delete invoice
// Note: only ADMIN reaches here (requireRole('ADMIN') in invoiceRoutes.js)
exports.deleteInvoice = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
    if (!invoice) {
      return res.status(404).json({ message: 'Invoice not found' })
    }
    
    await Invoice.findByIdAndDelete(req.params.id)
    res.json({ message: 'Invoice deleted successfully' })
  } catch (error) {
    console.error('Error deleting invoice:', error)
    res.status(500).json({ message: error.message })
  }
}