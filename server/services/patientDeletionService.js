const Appointment = require('../models/Appointment');
const Invoice = require('../models/Invoice');
const Cancellation = require('../models/Cancellation');
const Patient = require('../models/Patient');
const User = require('../models/User');

// Single source of truth for "delete a patient and everything tied to them".
// Previously this rule was implemented twice — once in
// server/middleware/cascadeDelete.js (didn't delete the User) and once
// inline in patientController.deletePatient (did delete the User) — so the
// outcome depended on which endpoint you hit. Both controllers now call
// this instead.
//
// Note: this does NOT run inside a MongoDB transaction. Multi-document
// transactions require a replica set, which this project isn't configured
// for. If a step fails partway through, earlier deletes are not rolled
// back. If you move to a replica set, wrap these calls in a mongoose
// session (mongoose.startSession() + session.withTransaction()).
async function deletePatientCascade({ patientId, userId }) {
  const deletedAppointments = await Appointment.deleteMany({ patientId });
  const deletedInvoices = await Invoice.deleteMany({ patientId });
  const deletedCancellations = await Cancellation.deleteMany({ patientId });

  await Patient.findByIdAndDelete(patientId);

  let deletedUser = false;
  if (userId) {
    await User.findByIdAndDelete(userId);
    deletedUser = true;
  }

  return {
    appointments: deletedAppointments.deletedCount,
    invoices: deletedInvoices.deletedCount,
    cancellations: deletedCancellations.deletedCount,
    patientDeleted: true,
    userDeleted: deletedUser
  };
}

// Convenience wrapper for the "delete by userId" entry point (userController).
// Looks up the associated patient (if any) and delegates to the same
// cascade used by the "delete by patientId" entry point (patientController),
// so both paths always do exactly the same cleanup.
async function deletePatientCascadeByUserId(userId) {
  const patient = await Patient.findOne({ userId });

  if (!patient) {
    // No patient record tied to this user (e.g. the user is an ADMIN) —
    // just delete the user.
    await User.findByIdAndDelete(userId);
    return { appointments: 0, invoices: 0, cancellations: 0, patientDeleted: false, userDeleted: true };
  }

  return deletePatientCascade({ patientId: patient._id, userId });
}

module.exports = {
  deletePatientCascade,
  deletePatientCascadeByUserId
};