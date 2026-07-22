import { Link } from 'react-router-dom'
import { Building2Icon, StethoscopeIcon, UserPlusIcon, UsersIcon } from 'lucide-react'
import { SPECIALTIES } from '../assets/assets'

// Note: this page used to have its own "Register New Patient" form here,
// duplicating the one in PatientManagement.jsx (used on the /patients page)
// almost field-for-field — except this copy never called the API, it just
// did console.log + alert() and threw the data away. Rather than keep two
// forms in sync, Settings now points to the one that actually persists data.
const Settings = () => {
    return (
        <div className="animate-fade-in">
            {/* Page Header */}
            <div className="mb-6">
                <h1 className="text-2xl font-bold text-slate-800">Settings</h1>
                <p className="text-slate-500 mt-1">Clinic configuration and reference info</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Patient registration now lives on the Patients page */}
                <div className="lg:col-span-2 bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                    <div className="flex items-center gap-3 mb-4 pb-4 border-b border-slate-100">
                        <div className="p-2 bg-teal-100 rounded-lg">
                            <UserPlusIcon size={20} className="text-teal-600" />
                        </div>
                        <h2 className="text-lg font-semibold text-slate-800">Register a Patient</h2>
                    </div>
                    <p className="text-slate-600 mb-5">
                        Patient registration is managed from the Patients page, where new
                        records are saved directly to the clinic database.
                    </p>
                    <Link
                        to="/patients"
                        className="inline-flex items-center gap-2 bg-teal-600 hover:bg-teal-700 text-white font-medium px-5 py-2.5 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
                    >
                        <UsersIcon size={18} />
                        Go to Patients
                    </Link>
                </div>

                {/* Clinic Info Panel */}
                <div className="space-y-6">
                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-gradient-to-br from-teal-100 to-cyan-100 rounded-lg">
                                <Building2Icon size={20} className="text-teal-600" />
                            </div>
                            <h2 className="text-lg font-semibold text-slate-800">Clinic Info</h2>
                        </div>
                        <div className="space-y-3 text-sm">
                            <div className="pb-2 border-b border-slate-100">
                                <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">Clinic Name</p>
                                <p className="font-semibold text-slate-800 mt-1">MediCitas Clinic</p>
                            </div>
                            <div className="pb-2 border-b border-slate-100">
                                <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">Total Specialties</p>
                                <p className="font-semibold text-teal-600 text-lg mt-1">{SPECIALTIES.length}</p>
                            </div>
                            <div>
                                <p className="text-slate-500 text-xs font-medium uppercase tracking-wide">System Version</p>
                                <p className="font-semibold text-slate-800 mt-1">v2.0.0</p>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="p-2 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg">
                                <StethoscopeIcon size={20} className="text-amber-600" />
                            </div>
                            <h2 className="text-lg font-semibold text-slate-800">Specialties</h2>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            {SPECIALTIES.map(specialty => (
                                <span key={specialty} className="inline-flex px-2.5 py-1 rounded-lg text-xs font-medium bg-teal-50 text-teal-700 border border-teal-100">
                                    {specialty}
                                </span>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default Settings
