import React, { useState, useEffect } from 'react';
import { patientAPI } from '../api/api';
import { SPECIALTIES } from '../assets/assets';
import { PlusIcon, EditIcon, Trash2Icon, XIcon, SearchIcon } from 'lucide-react';

const PatientManagement = () => {
  const [patients, setPatients] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [editingPatient, setEditingPatient] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [deletingId, setDeletingId] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    specialty: '',
    assignedDoctor: '',
    consultationFee: 0,
    extras: 0,
    discounts: 0,
    medicalHistory: '',
    status: 'ACTIVE'
  });

  useEffect(() => {
    fetchPatients();
  }, []);

  const fetchPatients = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await patientAPI.getAll();
      setPatients(response.data);
    } catch (error) {
      console.error('Error fetching patients:', error);
      setError(error.response?.data?.message || 'Failed to load patients');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    
    try {
      let response;
      if (editingPatient) {
        response = await patientAPI.update(editingPatient._id, formData);
      } else {
        response = await patientAPI.create(formData);
      }
      
      // Refresh the list after successful operation
      await fetchPatients();
      resetForm();
      setShowModal(false);
    } catch (error) {
      console.error('Error saving patient:', error);
      const errorMsg = error.response?.data?.message || 'Error saving patient';
      setError(errorMsg);
      alert(`Error: ${errorMsg}`);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (patient) => {
    setEditingPatient(patient);
    setFormData({
      firstName: patient.firstName,
      lastName: patient.lastName,
      email: patient.email,
      phone: patient.phone,
      specialty: patient.specialty,
      assignedDoctor: patient.assignedDoctor,
      consultationFee: patient.consultationFee,
      extras: patient.extras || 0,
      discounts: patient.discounts || 0,
      medicalHistory: patient.medicalHistory || '',
      status: patient.status
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to permanently delete this patient? This action cannot be undone.')) {
      try {
        setDeletingId(id);
        setError(null);
        
        // Wait for backend to confirm deletion
        await patientAPI.delete(id);
        
        // Only remove from UI after backend confirms
        await fetchPatients();
        
        console.log('Patient deleted successfully');
      } catch (error) {
        console.error('Error deleting patient:', error);
        const errorMsg = error.response?.data?.message || 'Error deleting patient';
        setError(errorMsg);
        alert(`Error: ${errorMsg}`);
        
        // Refresh to ensure UI matches database
        await fetchPatients();
      } finally {
        setDeletingId(null);
      }
    }
  };

  const resetForm = () => {
    setEditingPatient(null);
    setFormData({
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
      specialty: '',
      assignedDoctor: '',
      consultationFee: 0,
      extras: 0,
      discounts: 0,
      medicalHistory: '',
      status: 'ACTIVE'
    });
    setError(null);
  };

  const filteredPatients = patients.filter((patient) => {
    const term = searchTerm.toLowerCase();
    const fullName = `${patient.firstName || ''} ${patient.lastName || ''}`.toLowerCase();
    return (
      fullName.includes(term) ||
      (patient.email || '').toLowerCase().includes(term) ||
      (patient.phone || '').toLowerCase().includes(term)
    );
  });

  if (loading && patients.length === 0) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
          <p className="mt-2 text-slate-500">Loading patients...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="animate-fade-in">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-800">Patients</h1>
          <p className="text-slate-500 mt-1">Manage all registered patients in the clinic</p>
        </div>
        <button 
          onClick={() => setShowModal(true)}
          className="bg-teal-600 hover:bg-teal-700 text-white font-medium px-5 py-2.5 rounded-lg transition-all flex items-center gap-2"
        >
          <PlusIcon size={18} />
          Add New Patient
        </button>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-rose-50 border border-rose-200 rounded-lg text-rose-700">
          <p className="font-medium">Error:</p>
          <p className="text-sm">{error}</p>
        </div>
      )}

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6 flex flex-wrap gap-3">
        <div className="flex-1 min-w-[200px]">
          <div className="relative">
            <SearchIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, email or phone..."
              className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1000px]">
            <thead className="bg-gradient-to-r from-teal-50 to-cyan-50 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Name</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Email</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Phone</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Specialty</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Doctor</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Fee</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Status</th>
                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredPatients.map((patient) => (
                <tr key={patient._id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-teal-400 to-cyan-500 flex items-center justify-center">
                        <span className="text-white text-sm font-medium">
                          {patient.firstName?.[0]}{patient.lastName?.[0]}
                        </span>
                      </div>
                      <span className="font-medium text-slate-700">
                        {patient.firstName} {patient.lastName}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{patient.email}</td>
                  <td className="px-4 py-3 text-slate-600">{patient.phone}</td>
                  <td className="px-4 py-3">
                    <span className="inline-flex px-2.5 py-1 rounded-full text-xs font-medium bg-teal-50 text-teal-700">
                      {patient.specialty}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">{patient.assignedDoctor}</td>
                  <td className="px-4 py-3 font-semibold text-teal-600">${patient.consultationFee}</td>
                  <td className="px-4 py-3">
                    <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${
                      patient.status === 'ACTIVE' ? 'bg-emerald-100 text-emerald-700' : 'bg-rose-100 text-rose-700'
                    }`}>
                      {patient.status}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleEdit(patient)}
                        disabled={deletingId === patient._id}
                        className="p-1.5 hover:bg-amber-50 rounded-md transition-colors disabled:opacity-50"
                      >
                        <EditIcon size={16} className="text-slate-500 hover:text-amber-600" />
                      </button>
                      <button
                        onClick={() => handleDelete(patient._id)}
                        disabled={deletingId === patient._id}
                        className="p-1.5 hover:bg-rose-50 rounded-md transition-colors disabled:opacity-50"
                      >
                        {deletingId === patient._id ? (
                          <div className="w-4 h-4 border-2 border-rose-600 border-t-transparent rounded-full animate-spin"></div>
                        ) : (
                          <Trash2Icon size={16} className="text-slate-500 hover:text-rose-600" />
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {filteredPatients.length === 0 && (
            <div className="text-center py-12 text-slate-500">
              <div className="text-4xl mb-2">👥</div>
              <p className="text-lg font-medium">No patients found</p>
              <p className="text-sm mt-1">
                {patients.length === 0 ? 'Click "Add New Patient" to create one' : 'Try adjusting your search'}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Modal Form - same as before */}
      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200 flex justify-between items-center">
              <h2 className="text-xl font-semibold text-slate-800">
                {editingPatient ? 'Edit Patient' : 'Add New Patient'}
              </h2>
              <button onClick={() => { setShowModal(false); resetForm(); }} className="p-1 hover:bg-slate-100 rounded-lg">
                <XIcon size={20} />
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">First Name *</label>
                  <input
                    type="text"
                    value={formData.firstName}
                    onChange={(e) => setFormData({...formData, firstName: e.target.value})}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-teal-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Last Name *</label>
                  <input
                    type="text"
                    value={formData.lastName}
                    onChange={(e) => setFormData({...formData, lastName: e.target.value})}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-teal-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Email *</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-teal-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Phone *</label>
                  <input
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => setFormData({...formData, phone: e.target.value})}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-teal-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Specialty *</label>
                  <select
                    value={formData.specialty}
                    onChange={(e) => setFormData({...formData, specialty: e.target.value})}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-teal-500"
                    required
                  >
                    <option value="">Select Specialty</option>
                    {SPECIALTIES.map(specialty => (
                      <option key={specialty} value={specialty}>{specialty}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Assigned Doctor *</label>
                  <input
                    type="text"
                    value={formData.assignedDoctor}
                    onChange={(e) => setFormData({...formData, assignedDoctor: e.target.value})}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-teal-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Consultation Fee *</label>
                  <input
                    type="number"
                    value={formData.consultationFee}
                    onChange={(e) => setFormData({...formData, consultationFee: parseFloat(e.target.value)})}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-teal-500"
                    required
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                    className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-teal-500"
                  >
                    <option value="ACTIVE">Active</option>
                    <option value="INACTIVE">Inactive</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Medical History</label>
                <textarea
                  value={formData.medicalHistory}
                  onChange={(e) => setFormData({...formData, medicalHistory: e.target.value})}
                  rows="3"
                  className="w-full px-4 py-2.5 border rounded-lg focus:ring-2 focus:ring-teal-500"
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="submit" disabled={loading} className="flex-1 bg-teal-600 hover:bg-teal-700 text-white py-2.5 rounded-lg disabled:opacity-50">
                  {loading ? 'Saving...' : (editingPatient ? 'Update' : 'Create') + ' Patient'}
                </button>
                <button type="button" onClick={() => { setShowModal(false); resetForm(); }} className="flex-1 bg-slate-200 hover:bg-slate-300 rounded-lg">
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default PatientManagement;