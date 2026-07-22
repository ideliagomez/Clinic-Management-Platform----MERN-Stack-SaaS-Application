// Keep this list in sync with the `specialty` enum in
// server/models/Patient.js — they're two independent copies of the same
// enum (no shared package between client/server). If you add a specialty
// on one side only, patient registration will let a user pick a value the
// backend then rejects (or vice versa).
// TODO: consider fetching this from a small GET endpoint backed by
// Patient.js instead of hardcoding a second copy here.
export const SPECIALTIES = ["Cardiology", "Pediatrics", "Gynecology", "Dermatology", "Neurology", "Orthopedics", "Ophthalmology", "Psychiatry", "Radiology", "General Medicine"];

export const getDurationDisplay = (record) => {
  if (record.durationMinutes != null) {
    const hrs = Math.floor(record.durationMinutes / 60);
    const mins = record.durationMinutes % 60;
    return `${hrs}h ${mins}m`;
  }
  if (record.checkIn && !record.checkOut) {
    const diffMs = Date.now() - new Date(record.checkIn).getTime();
    const diffHours = diffMs / (1000 * 60 * 60);
    const hrs = Math.floor(diffHours);
    const mins = Math.round((diffHours - hrs) * 60);
    return `${hrs}h ${mins}m (ongoing)`;
  }
  return "—";
};

export const getDayTypeDisplay = (record) => {
  if (record.dayType) {
    const map = {
      "Full Day": "badge-success",
      "Morning": "bg-blue-100 text-blue-700",
      "Afternoon": "badge-warning",
      "Evening": "badge-danger",
    };
    return {
      label: record.dayType,
      className: map[record.dayType] || "bg-slate-100 text-slate-600",
    };
  }
  if (record.checkIn && !record.checkOut) {
    return { label: "In Progress", className: "bg-indigo-100 text-indigo-700" };
  }
  return { label: "—", className: "" };
};
