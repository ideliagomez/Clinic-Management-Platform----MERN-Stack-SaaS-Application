const mongoose = require('mongoose');

const invoiceSchema = new mongoose.Schema({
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
  month: { type: Number, required: true, min: 1, max: 12 },
  year: { type: Number, required: true },
  consultationFee: { type: Number, required: true },
  extras: { type: Number, default: 0 },
  discounts: { type: Number, default: 0 },
  total: { type: Number, required: true }
}, { timestamps: true });

// Indexes
invoiceSchema.index({ patientId: 1 });
invoiceSchema.index({ userId: 1 });
invoiceSchema.index({ year: 1, month: 1 });

// Single source of truth for the invoice total. Previously this formula was
// duplicated in two methods of invoiceController.js; now it lives here so it
// can never drift between create/update paths (or any future one).
//
// Runs on pre('validate') rather than pre('save') so the computed value is
// in place before the `required: true` check on `total` runs.
invoiceSchema.pre('validate', function(next) {
  this.total = (this.consultationFee || 0) + (this.extras || 0) - (this.discounts || 0);
  next();
});

// Controllers that update via findByIdAndUpdate/findOneAndUpdate bypass
// document middleware, so the total needs to be recomputed here too when
// any of the financial fields change.
invoiceSchema.pre('findOneAndUpdate', async function(next) {
  const update = this.getUpdate() || {};
  const fields = ['consultationFee', 'extras', 'discounts'];

  const touchesFinancials = fields.some((key) =>
    update[key] !== undefined || (update.$set && update.$set[key] !== undefined)
  );
  if (!touchesFinancials) return next();

  const current = await this.model.findOne(this.getQuery());
  if (!current) return next();

  const resolve = (key) => {
    if (update[key] !== undefined) return update[key];
    if (update.$set && update.$set[key] !== undefined) return update.$set[key];
    return current[key];
  };

  const total = (resolve('consultationFee') || 0) + (resolve('extras') || 0) - (resolve('discounts') || 0);

  if (update.$set) {
    update.$set.total = total;
  } else {
    update.total = total;
  }

  next();
});

module.exports = mongoose.model('Invoice', invoiceSchema);