import { useState, useEffect } from 'react'
import { SearchIcon, PlusIcon, CalendarIcon, ClockIcon, UserIcon, StethoscopeIcon, EditIcon, Trash2Icon, XIcon } from 'lucide-react'
import { appointmentAPI, patientAPI } from '../api/api'
import { getPatientName, getPatientDoctor } from '../utils/patientDisplay'

const Appointments = () => {
    const [appointments, setAppointments] = useState([])
    const [patients, setPatients] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('')
    const [showModal, setShowModal] = useState(false)
    const [editingAppointment, setEditingAppointment] = useState(null)
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        patientId: '',
        appointmentDate: '',
        checkIn: '',
        checkOut: '',
        status: 'SCHEDULED',
        dayType: 'Morning'
    })

    useEffect(() => {
        fetchAppointments()
        fetchPatients()
    }, [])

    const fetchAppointments = async () => {
        try {
            setLoading(true)
            const response = await appointmentAPI.getAll()
            setAppointments(response.data)
        } catch (error) {
            console.error('Error fetching appointments:', error)
        } finally {
            setLoading(false)
        }
    }

    const fetchPatients = async () => {
        try {
            const response = await patientAPI.getAll()
            setPatients(response.data)
        } catch (error) {
            console.error('Error fetching patients:', error)
        }
    }

    // Calculate duration between check-in and check-out
    const getDuration = (checkIn, checkOut) => {
        if (!checkIn || !checkOut) return '—'
        const start = new Date(checkIn)
        const end = new Date(checkOut)
        const diffMs = end - start
        const diffMins = Math.round(diffMs / (1000 * 60))
        const hours = Math.floor(diffMins / 60)
        const minutes = diffMins % 60
        if (hours > 0) {
            return `${hours}h ${minutes}m`
        }
        return `${minutes}m`
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        try {
            setLoading(true)
            
            const appointmentData = {
                patientId: formData.patientId,
                appointmentDate: new Date(formData.appointmentDate),
                checkIn: formData.checkIn ? new Date(`${formData.appointmentDate}T${formData.checkIn}:00`) : null,
                checkOut: formData.checkOut ? new Date(`${formData.appointmentDate}T${formData.checkOut}:00`) : null,
                status: formData.status,
                dayType: formData.dayType
            }
            
            if (editingAppointment) {
                await appointmentAPI.update(editingAppointment._id, appointmentData)
            } else {
                await appointmentAPI.create(appointmentData)
            }
            fetchAppointments()
            resetForm()
            setShowModal(false)
        } catch (error) {
            console.error('Error saving appointment:', error)
            alert('Error saving appointment')
        } finally {
            setLoading(false)
        }
    }

    const handleEdit = (appointment) => {
        setEditingAppointment(appointment)
        
        const appointmentDate = appointment.appointmentDate?.split('T')[0] || ''
        let checkIn = ''
        let checkOut = ''
        
        if (appointment.checkIn) {
            checkIn = new Date(appointment.checkIn).toTimeString().slice(0, 5)
        }
        if (appointment.checkOut) {
            checkOut = new Date(appointment.checkOut).toTimeString().slice(0, 5)
        }
        
        setFormData({
            patientId: appointment.patientId?._id || appointment.patientId,
            appointmentDate: appointmentDate,
            checkIn: checkIn,
            checkOut: checkOut,
            status: appointment.status,
            dayType: appointment.dayType || 'Morning'
        })
        setShowModal(true)
    }

    const handleDelete = async (id) => {
        if (window.confirm('Are you sure you want to delete this appointment?')) {
            try {
                await appointmentAPI.delete(id)
                fetchAppointments()
            } catch (error) {
                console.error('Error deleting appointment:', error)
                alert('Error deleting appointment')
            }
        }
    }

    const resetForm = () => {
        setEditingAppointment(null)
        setFormData({
            patientId: '',
            appointmentDate: '',
            checkIn: '',
            checkOut: '',
            status: 'SCHEDULED',
            dayType: 'Morning'
        })
    }

    const filteredAppointments = appointments.filter(apt => {
        const patientName = getPatientName(apt.patientId, patients).toLowerCase()
        const matchesSearch = patientName.includes(searchTerm.toLowerCase())
        const matchesStatus = !statusFilter || apt.status === statusFilter
        return matchesSearch && matchesStatus
    })

    const statusColors = {
        ATTENDED: 'bg-emerald-100 text-emerald-700',
        COMPLETED: 'bg-emerald-100 text-emerald-700',
        MISSED: 'bg-rose-100 text-rose-700',
        IN_PROGRESS: 'bg-amber-100 text-amber-700',
        SCHEDULED: 'bg-sky-100 text-sky-700',
        CANCELLED: 'bg-gray-100 text-gray-700'
    }

    if (loading && appointments.length === 0) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                    <p className="mt-2 text-slate-500">Loading appointments...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="animate-fade-in">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Appointments</h1>
                    <p className="text-slate-500 mt-1">Track and manage patient appointments</p>
                </div>
                <button 
                    onClick={() => setShowModal(true)}
                    className="bg-teal-600 hover:bg-teal-700 text-white font-medium px-5 py-2.5 rounded-lg transition-all flex items-center gap-2"
                >
                    <PlusIcon size={18} />
                    Schedule Appointment
                </button>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-6 flex flex-wrap gap-3">
                <div className="flex-1 min-w-[200px]">
                    <div className="relative">
                        <SearchIcon size={18} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Search by patient name..."
                            className="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500"
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                        />
                    </div>
                </div>
                <select 
                    className="px-4 py-2.5 border border-slate-200 rounded-lg bg-white"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                >
                    <option value="">All Status</option>
                    <option value="SCHEDULED">Scheduled</option>
                    <option value="IN_PROGRESS">In Progress</option>
                    <option value="ATTENDED">Attended</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="MISSED">Missed</option>
                    <option value="CANCELLED">Cancelled</option>
                </select>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[900px]">
                        <thead className="bg-gradient-to-r from-teal-50 to-cyan-50 border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Patient</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Doctor</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Date</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Check In</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Check Out</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Duration</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Status</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredAppointments.map((appointment) => (
                                <tr key={appointment._id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <div className="bg-teal-100 rounded-full p-1.5">
                                                <UserIcon size={14} className="text-teal-600" />
                                            </div>
                                            <span className="font-medium text-slate-700">
                                                {getPatientName(appointment.patientId, patients)}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <div className="bg-cyan-100 rounded-full p-1.5">
                                                <StethoscopeIcon size={14} className="text-cyan-600" />
                                            </div>
                                            <span className="text-slate-600">{getPatientDoctor(appointment.patientId, patients)}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <CalendarIcon size={14} className="text-teal-500" />
                                            <span>{new Date(appointment.appointmentDate).toLocaleDateString()}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-1">
                                            <ClockIcon size={14} className="text-slate-400" />
                                            <span>{appointment.checkIn ? new Date(appointment.checkIn).toLocaleTimeString() : '—'}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-1">
                                            <ClockIcon size={14} className="text-slate-400" />
                                            <span>{appointment.checkOut ? new Date(appointment.checkOut).toLocaleTimeString() : '—'}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className="font-mono">
                                            {/* Only show duration if check-out exists */}
                                            {appointment.checkOut ? getDuration(appointment.checkIn, appointment.checkOut) : '—'}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[appointment.status] || 'bg-slate-100'}`}>
                                            {appointment.status === 'IN_PROGRESS' ? 'In Progress' : appointment.status}
                                        </span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <button
                                                onClick={() => handleEdit(appointment)}
                                                className="p-1.5 hover:bg-amber-50 rounded-md transition-colors group"
                                                title="Edit"
                                            >
                                                <EditIcon size={16} className="text-slate-500 group-hover:text-amber-600" />
                                            </button>
                                            <button
                                                onClick={() => handleDelete(appointment._id)}
                                                className="p-1.5 hover:bg-rose-50 rounded-md transition-colors group"
                                                title="Delete"
                                            >
                                                <Trash2Icon size={16} className="text-slate-500 group-hover:text-rose-600" />
                                            </button>
                                        </div>
                                     </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredAppointments.length === 0 && (
                        <div className="text-center py-12 text-slate-500">
                            <div className="text-4xl mb-2">📅</div>
                            <p className="text-lg font-medium">No appointments found</p>
                            <p className="text-sm mt-1">Click "Schedule Appointment" to create one</p>
                        </div>
                    )}
                </div>
            </div>

            {/* Modal Form */}
            {showModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-xl shadow-xl max-w-md w-full">
                        <div className="p-6 border-b border-slate-200 flex justify-between items-center">
                            <h2 className="text-xl font-semibold">
                                {editingAppointment ? 'Edit Appointment' : 'New Appointment'}
                            </h2>
                            <button onClick={() => { setShowModal(false); resetForm(); }} className="p-1 hover:bg-slate-100 rounded-lg">
                                <XIcon size={20} />
                            </button>
                        </div>
                        <form onSubmit={handleSubmit} className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium mb-2">Patient *</label>
                                <select
                                    value={formData.patientId}
                                    onChange={(e) => setFormData({...formData, patientId: e.target.value})}
                                    className="w-full px-4 py-2.5 border rounded-lg"
                                    required
                                >
                                    <option value="">Select Patient</option>
                                    {patients.map(patient => (
                                        <option key={patient._id} value={patient._id}>
                                            {patient.firstName} {patient.lastName}
                                        </option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">Appointment Date *</label>
                                <input
                                    type="date"
                                    value={formData.appointmentDate}
                                    onChange={(e) => setFormData({...formData, appointmentDate: e.target.value})}
                                    className="w-full px-4 py-2.5 border rounded-lg"
                                    required
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Check In Time</label>
                                    <input
                                        type="time"
                                        value={formData.checkIn}
                                        onChange={(e) => setFormData({...formData, checkIn: e.target.value})}
                                        className="w-full px-4 py-2.5 border rounded-lg"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Check Out Time</label>
                                    <input
                                        type="time"
                                        value={formData.checkOut}
                                        onChange={(e) => setFormData({...formData, checkOut: e.target.value})}
                                        className="w-full px-4 py-2.5 border rounded-lg"
                                    />
                                </div>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">Status</label>
                                <select
                                    value={formData.status}
                                    onChange={(e) => setFormData({...formData, status: e.target.value})}
                                    className="w-full px-4 py-2.5 border rounded-lg"
                                >
                                    <option value="SCHEDULED">Scheduled</option>
                                    <option value="IN_PROGRESS">In Progress</option>
                                    <option value="ATTENDED">Attended</option>
                                    <option value="COMPLETED">Completed</option>
                                    <option value="MISSED">Missed</option>
                                    <option value="CANCELLED">Cancelled</option>
                                </select>
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-2">Day Type</label>
                                <select
                                    value={formData.dayType}
                                    onChange={(e) => setFormData({...formData, dayType: e.target.value})}
                                    className="w-full px-4 py-2.5 border rounded-lg"
                                >
                                    <option value="Morning">Morning</option>
                                    <option value="Afternoon">Afternoon</option>
                                    <option value="Evening">Evening</option>
                                    <option value="Full Day">Full Day</option>
                                </select>
                            </div>
                            <div className="flex gap-3 pt-4">
                                <button type="submit" disabled={loading} className="flex-1 bg-teal-600 hover:bg-teal-700 text-white py-2.5 rounded-lg disabled:opacity-50">
                                    {editingAppointment ? 'Update' : 'Create'} Appointment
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
    )
}

export default Appointments
