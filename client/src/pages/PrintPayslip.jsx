import { useState, useEffect } from 'react'
import { useParams } from 'react-router-dom'
import { PrinterIcon, CalendarIcon, UserIcon, MailIcon, PhoneIcon, FileTextIcon } from 'lucide-react'
import { invoiceAPI, patientAPI } from '../api/api'

const PrintPayslip = () => {
    const { id } = useParams()
    const [invoice, setInvoice] = useState(null)
    const [patient, setPatient] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)

    useEffect(() => {
        fetchInvoiceData()
    }, [id])

    const fetchInvoiceData = async () => {
        try {
            const invoiceRes = await invoiceAPI.getById(id)
            const invoiceData = invoiceRes.data
            setInvoice(invoiceData)
            
            const patientRes = await patientAPI.getById(invoiceData.patientId)
            setPatient(patientRes.data)
        } catch (error) {
            console.error('Error fetching invoice:', error)
            setError(true)
        } finally {
            setLoading(false)
        }
    }

    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-teal-600"></div>
                    <p className="mt-2 text-slate-500">Loading invoice...</p>
                </div>
            </div>
        )
    }

    if (error || !invoice || !patient) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-teal-50 to-cyan-50 flex items-center justify-center p-8">
                <div className="bg-white rounded-xl shadow-lg p-8 text-center max-w-md">
                    <FileTextIcon size={48} className="text-rose-500 mx-auto mb-4" />
                    <h2 className="text-2xl font-bold text-slate-800 mb-2">Invoice Not Found</h2>
                    <p className="text-slate-500 mb-4">The invoice you're looking for doesn't exist.</p>
                    <button onClick={() => window.history.back()} className="bg-teal-600 hover:bg-teal-700 text-white px-6 py-2.5 rounded-lg">
                        Go Back
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-teal-50 via-cyan-50 to-teal-50 p-8">
            <div className="max-w-4xl mx-auto">
                <div className="bg-white rounded-xl shadow-lg overflow-hidden print:shadow-none print:rounded-none">
                    <div className="bg-gradient-to-r from-teal-600 to-cyan-600 text-white px-8 py-6 print:bg-white print:text-slate-800 print:border-b">
                        <div className="text-center">
                            <h1 className="text-3xl font-bold mb-2">MediCitas Clinic</h1>
                            <p className="text-teal-100 print:text-slate-500">123 Medical Street, Health City</p>
                            <p className="text-teal-100 print:text-slate-500">Tel: (555) 123-4567 | Email: info@medicitas.com</p>
                        </div>
                    </div>

                    <div className="p-8 print:p-0">
                        <div className="flex justify-between items-center mb-8 pb-4 border-b border-slate-200">
                            <div>
                                <h2 className="text-2xl font-bold text-teal-700">Medical Invoice</h2>
                                <div className="flex items-center gap-2 mt-1">
                                    <FileTextIcon size={14} className="text-teal-500" />
                                    <p className="text-slate-500">Invoice #{invoice._id?.slice(-8)}</p>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="flex items-center gap-2 justify-end mb-1">
                                    <CalendarIcon size={14} className="text-teal-500" />
                                    <p className="text-sm text-slate-500">Issue Date</p>
                                </div>
                                <p className="font-semibold text-slate-700">{new Date(invoice.createdAt).toLocaleDateString()}</p>
                            </div>
                        </div>

                        <div className="bg-gradient-to-r from-teal-50 to-cyan-50 rounded-xl p-5 mb-8 border border-teal-100">
                            <div className="flex items-center gap-2 mb-4">
                                <UserIcon size={16} className="text-teal-600" />
                                <h3 className="font-semibold text-teal-800">Patient Information</h3>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="flex items-start gap-2">
                                    <UserIcon size={14} className="text-teal-500 mt-0.5" />
                                    <div>
                                        <p className="text-xs text-teal-600 font-medium">Full Name</p>
                                        <p className="font-semibold text-slate-800">{patient.firstName} {patient.lastName}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <MailIcon size={14} className="text-teal-500 mt-0.5" />
                                    <div>
                                        <p className="text-xs text-teal-600 font-medium">Email</p>
                                        <p className="text-slate-700">{patient.email}</p>
                                    </div>
                                </div>
                                <div className="flex items-start gap-2">
                                    <PhoneIcon size={14} className="text-teal-500 mt-0.5" />
                                    <div>
                                        <p className="text-xs text-teal-600 font-medium">Phone</p>
                                        <p className="text-slate-700">{patient.phone}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="mb-8">
                            <h3 className="font-semibold text-teal-800 mb-4">Invoice Details</h3>
                            <div className="border border-slate-200 rounded-xl overflow-hidden">
                                <table className="w-full">
                                    <thead className="bg-gradient-to-r from-teal-50 to-cyan-50 border-b border-slate-200">
                                        <tr>
                                            <th className="text-left px-5 py-3">Description</th>
                                            <th className="text-right px-5 py-3">Amount</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        <tr>
                                            <td className="px-5 py-3">Consultation Fee ({monthNames[invoice.month - 1]} {invoice.year})</td>
                                            <td className="text-right px-5 py-3">${invoice.consultationFee}</td>
                                        </tr>
                                        {invoice.extras > 0 && (
                                            <tr>
                                                <td className="px-5 py-3">Extras (Medications/Tests)</td>
                                                <td className="text-right px-5 py-3">${invoice.extras}</td>
                                            </tr>
                                        )}
                                        {invoice.discounts > 0 && (
                                            <tr>
                                                <td className="px-5 py-3">Discounts</td>
                                                <td className="text-right px-5 py-3 text-rose-600">-${invoice.discounts}</td>
                                            </tr>
                                        )}
                                    </tbody>
                                    <tfoot className="border-t-2 border-teal-200 bg-gradient-to-r from-teal-50 to-cyan-50">
                                        <tr>
                                            <th className="text-right px-5 py-4 text-base">Total Amount</th>
                                            <th className="text-right px-5 py-4 text-2xl font-bold text-teal-700">${invoice.total}</th>
                                        </tr>
                                    </tfoot>
                                </table>
                            </div>
                        </div>

                        <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                            <p className="text-sm font-medium text-amber-800">Payment is due within 30 days</p>
                        </div>

                        <div className="text-center pt-6 border-t border-slate-200">
                            <p className="text-sm text-slate-500">Thank you for choosing MediCitas Clinic.</p>
                        </div>
                    </div>
                </div>

                <div className="text-center mt-6 print:hidden">
                    <button onClick={() => window.print()} className="bg-teal-600 hover:bg-teal-700 text-white px-8 py-3 rounded-lg flex items-center gap-2 mx-auto">
                        <PrinterIcon size={18} />
                        Print / Save as PDF
                    </button>
                </div>
            </div>
        </div>
    )
}

export default PrintPayslip