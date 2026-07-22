import { useState, useEffect } from 'react'
import { SearchIcon, DownloadIcon, EyeIcon, DollarSignIcon, CalendarIcon, UserIcon } from 'lucide-react'
import { invoiceAPI } from '../api/api'
import { Link } from 'react-router-dom'
import { getPatientName, getPatientDoctor } from '../utils/patientDisplay'

const Invoices = () => {
    const [invoices, setInvoices] = useState([])
    const [searchTerm, setSearchTerm] = useState('')
    const [selectedYear, setSelectedYear] = useState(new Date().getFullYear().toString())
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        fetchInvoices()
    }, [])

    const fetchInvoices = async () => {
        try {
            setLoading(true)
            const response = await invoiceAPI.getAll()
            setInvoices(response.data)
        } catch (error) {
            console.error('Error fetching invoices:', error)
        } finally {
            setLoading(false)
        }
    }

    const filteredInvoices = invoices.filter(invoice => {
        const patientName = getPatientName(invoice.patientId).toLowerCase()
        const matchesSearch = patientName.includes(searchTerm.toLowerCase())
        const matchesYear = invoice.year.toString() === selectedYear
        return matchesSearch && matchesYear
    })

    const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
    const totalRevenue = filteredInvoices.reduce((sum, inv) => sum + (inv.total || 0), 0)

    const handleDownload = (invoice) => {
        const patientName = getPatientName(invoice.patientId)
        const content = `INVOICE #${invoice._id?.slice(-8)}
Patient: ${patientName}
Month: ${monthNames[invoice.month - 1]} ${invoice.year}
Consultation Fee: $${invoice.consultationFee || 0}
Extras: $${invoice.extras || 0}
Discounts: -$${invoice.discounts || 0}
Total: $${invoice.total || 0}
Date: ${new Date(invoice.createdAt).toLocaleDateString()}`
        
        const blob = new Blob([content], { type: 'text/plain' })
        const url = URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = `invoice_${invoice._id?.slice(-6)}.txt`
        document.body.appendChild(a)
        a.click()
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
    }

    if (loading) {
        return (
            <div className="flex items-center justify-center h-96">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                    <p className="mt-2 text-slate-500">Loading invoices...</p>
                </div>
            </div>
        )
    }

    return (
        <div className="animate-fade-in">
            <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                <div>
                    <h1 className="text-2xl font-bold text-slate-800">Invoices</h1>
                    <p className="text-slate-500 mt-1">Manage patient invoices and payments</p>
                </div>
                <div className="bg-gradient-to-br from-teal-50 to-emerald-50 rounded-xl p-4 border border-teal-100">
                    <div className="flex items-center gap-3">
                        <div className="bg-teal-600 rounded-lg p-2">
                            <DollarSignIcon size={20} className="text-white" />
                        </div>
                        <div>
                            <p className="text-xs text-teal-600 font-medium">Total Revenue</p>
                            <p className="text-2xl font-bold text-teal-700">${totalRevenue.toLocaleString()}</p>
                        </div>
                    </div>
                </div>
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
                    value={selectedYear}
                    onChange={(e) => setSelectedYear(e.target.value)}
                >
                    <option value="2026">2026</option>
                    <option value="2025">2025</option>
                    <option value="2024">2024</option>
                </select>
            </div>

            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-[1000px]">
                        <thead className="bg-gradient-to-r from-teal-50 to-cyan-50 border-b border-slate-200">
                            <tr>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Invoice ID</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Patient</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Doctor</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Month</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Consultation Fee</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Extras</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Discounts</th>
                                <th className="px-4 py-3 text-left text-sm font-semibold text-teal-800">Total</th>
                                <th className="px-4 py-3 text-right text-sm font-semibold text-teal-800">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredInvoices.map((invoice) => (
                                <tr key={invoice._id} className="hover:bg-slate-50 transition-colors">
                                    <td className="px-4 py-3">
                                        <span className="font-mono text-sm font-semibold text-teal-600">#{invoice._id?.slice(-6)}</span>
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <div className="bg-teal-100 rounded-full p-1.5">
                                                <UserIcon size={14} className="text-teal-600" />
                                            </div>
                                            <span className="font-medium text-slate-700">
                                                {getPatientName(invoice.patientId)}
                                            </span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3 text-slate-600">
                                        {getPatientDoctor(invoice.patientId)}
                                    </td>
                                    <td className="px-4 py-3">
                                        <div className="flex items-center gap-2">
                                            <CalendarIcon size={14} className="text-cyan-600" />
                                            <span>{monthNames[invoice.month - 1]} {invoice.year}</span>
                                        </div>
                                    </td>
                                    <td className="px-4 py-3">${invoice.consultationFee || 0}</td>
                                    <td className="px-4 py-3">${invoice.extras || 0}</td>
                                    <td className="px-4 py-3 text-rose-600">-${invoice.discounts || 0}</td>
                                    <td className="px-4 py-3 font-semibold text-teal-700">${invoice.total || 0}</td>
                                    <td className="px-4 py-3 text-right">
                                        <div className="flex items-center justify-end gap-2">
                                            <Link to={`/print/payslips/${invoice._id}`} className="p-1.5 hover:bg-teal-50 rounded-md">
                                                <EyeIcon size={16} className="text-slate-500 hover:text-teal-600" />
                                            </Link>
                                            <button onClick={() => handleDownload(invoice)} className="p-1.5 hover:bg-teal-50 rounded-md">
                                                <DownloadIcon size={16} className="text-slate-500 hover:text-teal-600" />
                                            </button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredInvoices.length === 0 && (
                        <div className="text-center py-12 text-slate-500">
                            <div className="text-4xl mb-2">📄</div>
                            <p className="text-lg font-medium">No invoices found</p>
                            <p className="text-sm mt-1">Try adjusting your search or filter</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}

export default Invoices
