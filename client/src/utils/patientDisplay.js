// Shared display helpers for records that reference a patient
// (appointments, invoices, cancellations). Previously each page
// (Appointments.jsx, Invoices.jsx, Cancellations.jsx) had its own
// near-identical copy of these two functions.
//
// `patientRef` is normally the populated patientId object the API returns
// (e.g. appointment.patientId, invoice.patientId). `patientsList` is an
// optional fallback list to look up against when patientRef is just a raw
// ID string instead of a populated object — kept for defensiveness, since
// in practice the backend always populates patientId on these endpoints.

export function getPatientName(patientRef, patientsList = []) {
  if (!patientRef) return 'Unknown';

  if (typeof patientRef === 'object') {
    const firstName = patientRef.firstName || '';
    const lastName = patientRef.lastName || '';
    return `${firstName} ${lastName}`.trim() || 'Unknown';
  }

  const patient = patientsList.find((p) => p._id === patientRef);
  return patient ? `${patient.firstName} ${patient.lastName}`.trim() || 'Unknown' : 'Unknown';
}

export function getPatientDoctor(patientRef, patientsList = []) {
  if (!patientRef) return 'Unknown';

  if (typeof patientRef === 'object') {
    return patientRef.assignedDoctor || 'Unknown';
  }

  const patient = patientsList.find((p) => p._id === patientRef);
  return patient ? patient.assignedDoctor || 'Unknown' : 'Unknown';
}