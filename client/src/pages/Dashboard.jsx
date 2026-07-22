import { useState, useEffect } from 'react'
import { 
    UsersIcon, 
    CalendarCheckIcon, 
    CalendarXIcon, 
    DollarSignIcon
} from 'lucide-react'
import { patientAPI, appointmentAPI, cancellationAPI, invoiceAPI } from '../api/api'
import {
    Chart as ChartJS,
    Title,
    Tooltip,
    Legend,
    ArcElement
} from 'chart.js'
import { Doughnut } from 'react-chartjs-2'

// Register ChartJS components
ChartJS.register(
    Title,
    Tooltip,
    Legend,
    ArcElement
)

const usdFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' })

const Dashboard = () => {
    const [stats, setStats] = useState({
        totalPatients: 0,
        todayAppointments: 0,
        pendingCancellations: 0,
        totalRevenue: 0
    })
    const [recentAppointments, setRecentAppointments] = useState([])
    const [allAppointments, setAllAppointments] = useState([]) // New state for all appointments
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchDashboardData()
    }, [])

    const fetchDashboardData = async () => {
        try {
            setLoading(true)
            const [patientsRes, appointmentsRes, cancellationsRes, invoicesRes] = await Promise.all([
                patientAPI.getAll(),
                appointmentAPI.getAll(),
                cancellationAPI.getAll(),
                invoiceAPI.getAll()
            ])

            const patients = patientsRes.data
            const appointments = appointmentsRes.data
            const cancellations = cancellationsRes.data
            const invoices = invoicesRes.data

            // Store all appointments for the chart
            setAllAppointments(appointments)

            // Stats
            const today = new Date().toISOString().split('T')[0]
            const todayAppointments = appointments.filter(apt => 
                apt.appointmentDate?.split('T')[0] === today
            )
            const pendingCancellations = cancellations.filter(cancel => 
                cancel.status === 'PENDING'
            )
            const totalRevenue = invoices.reduce((sum, inv) => sum + (inv.total || 0), 0)

            setStats({
                totalPatients: patients.length,
                todayAppointments: todayAppointments.length,
                pendingCancellations: pendingCancellations.length,
                totalRevenue: totalRevenue
            })

            // Recent appointments (last 5)
            setRecentAppointments(appointments.slice(0, 5))

        } catch (error) {
            console.error('Error fetching dashboard data:', error)
        } finally {
            setLoading(false)
        }
    }

    const getStatusBadge = (status) => {
        switch(status) {
            case 'ATTENDED':
                return 'bg-emerald-100 text-emerald-700'
            case 'COMPLETED':
                return 'bg-emerald-100 text-emerald-700'
            case 'IN_PROGRESS':
                return 'bg-amber-100 text-amber-700'
            case 'SCHEDULED':
                return 'bg-teal-100 text-teal-700'
            default:
                return 'bg-slate-100 text-slate-700'
        }
    }

    // Use allAppointments instead of recentAppointments
    const doughnutChartData = {
        labels: ['Attended', 'In Progress', 'Scheduled', 'Cancelled'],
        datasets: [
            {
                data: [
                    allAppointments.filter(a => a.status === 'ATTENDED' || a.status === 'COMPLETED').length,
                    allAppointments.filter(a => a.status === 'IN_PROGRESS').length,
                    allAppointments.filter(a => a.status === 'SCHEDULED').length,
                    allAppointments.filter(a => a.status === 'CANCELLED' || a.status === 'MISSED').length,
                ],
                backgroundColor: [
                    'rgba(16, 185, 129, 0.8)',
                    'rgba(245, 158, 11, 0.8)',
                    'rgba(20, 184, 166, 0.8)',
                    'rgba(239, 68, 68, 0.8)',
                ],
                borderWidth: 0,
            },
        ],
    }

    const doughnutOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                position: 'bottom',
            },
        },
    }

    const statsCards = [
        { title: "Total Patients", value: stats.totalPatients, icon: UsersIcon, bgColor: "bg-teal-100", textColor: "text-teal-600" },
        { title: "Today's Appointments", value: stats.todayAppointments, icon: CalendarCheckIcon, bgColor: "bg-emerald-100", textColor: "text-emerald-600" },
        { title: "Pending Cancellations", value: stats.pendingCancellations, icon: CalendarXIcon, bgColor: "bg-amber-100", textColor: "text-amber-600" },
    ]

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                    <p className="mt-2 text-slate-500">Loading dashboard...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="animate-fade-in">
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Dashboard</h1>
                <p className="text-slate-500 mt-1">Welcome back. Here's your clinic overview.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-8">
                {statsCards.map((stat, index) => {
                    const Icon = stat.icon
                    return (
                        <div key={index} className="bg-white rounded-xl shadow-sm border border-slate-200 p-5 hover:shadow-md transition-shadow">
                            <div className="flex items-start justify-between">
                                <div>
                                    <p className="text-slate-500 text-sm mb-1">{stat.title}</p>
                                    <p className="text-3xl font-bold text-slate-800">{stat.value}</p>
                                </div>
                                <div className={`${stat.bgColor} p-3 rounded-xl`}>
                                    <Icon size={20} className={stat.textColor} />
                                </div>
                            </div>
                        </div>
                    )
                })}
            </div>

            {/* Revenue Card */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-8">
                <div className="bg-gradient-to-r from-teal-600 to-cyan-600 rounded-xl p-5 text-white shadow-lg">
                    <div className="flex items-center justify-between">
                        <div>
                            <p className="text-teal-100 text-sm font-medium">Total Revenue</p>
                            <p className="text-3xl font-bold mt-1">{usdFormatter.format(stats.totalRevenue)}</p>
                        </div>
                        <div className="bg-white/20 p-3 rounded-xl">
                            <DollarSignIcon size={24} className="text-white" />
                        </div>
                    </div>
                </div>
                <div className="md:col-span-2"></div>
            </div>

            {/* Bottom Section */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Appointments Table */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                    <div className="p-5 border-b border-slate-200 bg-gradient-to-r from-teal-50 to-cyan-50">
                        <h3 className="font-semibold text-teal-800">Recent Appointments</h3>
                    </div>
                    <div className="overflow-x-auto">
                        <table className="w-full">
                            <thead className="bg-slate-50 border-b border-slate-200">
                                <tr>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Patient</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Date</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {recentAppointments.map((appointment) => (
                                    <tr key={appointment._id} className="hover:bg-slate-50 transition-colors">
                                        <td className="px-4 py-3 font-mono text-sm text-slate-600">
                                            {appointment.patientId?.firstName} {appointment.patientId?.lastName}
                                         </td>
                                        <td className="px-4 py-3 text-slate-600">
                                            {new Date(appointment.appointmentDate).toLocaleDateString()}
                                         </td>
                                        <td className="px-4 py-3">
                                            <span className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${getStatusBadge(appointment.status)}`}>
                                                {appointment.status === 'IN_PROGRESS' ? 'In Progress' : appointment.status}
                                            </span>
                                         </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {recentAppointments.length === 0 && (
                            <div className="text-center py-8 text-slate-500">
                                <p className="text-sm">No appointments found</p>
                            </div>
                        )}
                    </div>
                </div>

                {/* Status Distribution Doughnut Chart */}
                <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-5">
                    <h3 className="font-semibold text-slate-800 mb-4">Appointment Status</h3>
                    <div className="h-64">
                        <Doughnut options={doughnutOptions} data={doughnutChartData} />
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Dashboard