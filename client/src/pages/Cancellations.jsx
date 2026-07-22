import { useState, useEffect } from 'react'
import { SearchIcon, CalendarXIcon, UserIcon, FileTextIcon, CheckCircleIcon, XCircleIcon } from 'lucide-react'
import { cancellationAPI } from '../api/api'
import { getPatientName } from '../utils/patientDisplay'

const Cancellations = () => {
    const [cancellations, setCancellations] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [statusFilter, setStatusFilter] = useState('')
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        fetchCancellations()
    }, [])

    const fetchCancellations = async () => {
        try {
            setLoading(true)
            const response = await cancellationAPI.getAll()
            setCancellations(response.data)
        } catch (error) {
            console.error('Error fetching cancellations:', error)
        } finally {
            setLoading(false)
        }
    }

    const handleStatusUpdate = async (id, newStatus) => {
        try {
            await cancellationAPI.update(id, { status: newStatus })
            fetchCancellations()
        } catch (error) {
            console.error('Error updating cancellation:', error)
            alert('Error updating cancellation status')
        }
    }

    const filteredCancellations = cancellations.filter(cancellation => {
        const patientName = getPatientName(cancellation.patientId).toLowerCase()
        const matchesSearch = patientName.includes(searchTerm.toLowerCase())
        const matchesStatus = !statusFilter || cancellation.status === statusFilter
        return matchesSearch && matchesStatus
    })

    const statusColors = {
        PENDING: 'bg-amber-100 text-amber-700',
        CONFIRMED: 'bg-emerald-100 text-emerald-700',
        REJECTED: 'bg-rose-100 text-rose-700'
    }

    const reasonLabels = {
        SICK: 'Sick Leave',
        EMERGENCY: 'Emergency',
        ILLNESS: 'Illness',
        OTHER: 'Other'
    }

    const getStatusIcon = (status) => {
        switch(status) {
            case 'PENDING':
                return <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse"></div>
            case 'CONFIRMED':
                return <CheckCircleIcon size={14} className="text-emerald-600" />
            case 'REJECTED':
                return <XCircleIcon size={14} className="text-rose-600" />
            default:
                return null
        }
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                    <p className="mt-2 text-slate-500">Loading cancellations...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="animate-fade-in">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Cancellations</h1>
                <p className="text-slate-500 mt-1">Manage appointment cancellation requests</p>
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
                    <option value="PENDING">Pending</option>
                    <option value="CONFIRMED">Confirmed</option>
                    <option value="REJECTED">Rejected</option>
                </select>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {filteredCancellations.map((cancellation) => (
                    <div key={cancellation._id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow">
                        <div className="flex items-start justify-between mb-4">
                            <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-rose-100 to-rose-200 flex items-center justify-center">
                                    <CalendarXIcon size={20} className="text-rose-600" />
                                </div>
                                <div>
                                    <div className="flex items-center gap-2">
                                        <h3 className="font-semibold text-slate-800">{getPatientName(cancellation.patientId)}</h3>
                                        {getStatusIcon(cancellation.status)}
                                    </div>
                                    <p className="text-sm text-teal-600 font-medium mt-0.5">
                                        {reasonLabels[cancellation.reason] || cancellation.reason}
                                    </p>
                                </div>
                            </div>
                            <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${statusColors[cancellation.status]}`}>
                                {cancellation.status}
                            </span>
                        </div>

                        <div className="space-y-2 mb-4">
                            <div className="flex items-center gap-2 text-sm bg-slate-50 p-2 rounded-lg">
                                <CalendarXIcon size={14} className="text-teal-500" />
                                <span className="text-slate-600">
                                    <span className="font-medium">Original Date:</span> {new Date(cancellation.appointmentDate).toLocaleDateString()}
                                </span>
                            </div>
                            <div className="flex items-start gap-2 text-sm bg-slate-50 p-2 rounded-lg">
                                <FileTextIcon size={14} className="text-teal-500 mt-0.5" />
                                <span className="text-slate-600">{cancellation.notes || 'No notes provided'}</span>
                            </div>
                        </div>

                        <div className="flex gap-2 pt-3 border-t border-slate-100">
                            {cancellation.status === 'PENDING' && (
                                <>
                                    <button 
                                        onClick={() => handleStatusUpdate(cancellation._id, 'CONFIRMED')}
                                        className="flex-1 bg-emerald-600 hover:bg-emerald-700 text-white py-2 px-3 rounded-lg text-sm flex items-center justify-center gap-2"
                                    >
                                        <CheckCircleIcon size={16} />
                                        Approve
                                    </button>
                                    <button 
                                        onClick={() => handleStatusUpdate(cancellation._id, 'REJECTED')}
                                        className="flex-1 bg-rose-600 hover:bg-rose-700 text-white py-2 px-3 rounded-lg text-sm flex items-center justify-center gap-2"
                                    >
                                        <XCircleIcon size={16} />
                                        Reject
                                    </button>
                                </>
                            )}
                            {cancellation.status !== 'PENDING' && (
                                <button className="flex-1 bg-teal-600 hover:bg-teal-700 text-white py-2 px-3 rounded-lg text-sm flex items-center justify-center gap-2">
                                    <FileTextIcon size={16} />
                                    View Details
                                </button>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {filteredCancellations.length === 0 && (
                <div className="text-center py-12 bg-white rounded-xl shadow-sm border border-slate-200">
                    <CalendarXIcon size={48} className="text-slate-400 mx-auto mb-4" />
                    <p className="text-lg font-medium text-slate-700">No cancellation requests found</p>
                    <p className="text-slate-500 mt-1">Try adjusting your search or filter</p>
                </div>
            )}
        </div>
    )
}

export default Cancellations
