import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import LoginLeftSide from "../components/LoginLeftSide";
import { ArrowRightIcon, ShieldIcon, UserIcon, HeartIcon } from "lucide-react"; 
import { Link } from "react-router-dom";
import { useAuth } from '../context/AuthContext'

const LoginLanding = () => {
  const { user } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    if (user) {
      navigate('/dashboard')
    }
  }, [user, navigate])

  const portalOptions = [
    {
      to: "/login/admin",
      title: "Clinic Admin",
      description: "Manage patients, appointments, billing and doctors.",
      icon: ShieldIcon,
      color: "from-teal-500 to-cyan-600",
      bgHover: "hover:border-teal-300 hover:bg-gradient-to-r hover:from-teal-50 hover:to-cyan-50"
    },
    {
      to: "/login/patient",
      title: "Patient Portal",
      description: "View your appointments, medical history and invoices.",
      icon: UserIcon,
      color: "from-emerald-500 to-teal-600",
      bgHover: "hover:border-emerald-300 hover:bg-gradient-to-r hover:from-emerald-50 hover:to-teal-50"
    },
  ];

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      <LoginLeftSide />

      <div
        className="w-full md:w-1/2 flex flex-col items-center
        justify-center p-6 sm:p-12 lg:p-16 relative overflow-y-auto
        min-h-screen bg-gradient-to-br from-white via-teal-50/30 to-cyan-50/30"
      >
        <div className="w-full max-w-md animate-fade-in relative z-10">

          {/* Header */}
          <div className="mb-10 text-center md:text-left">
            <div className="inline-flex items-center gap-2 bg-teal-100 rounded-full px-4 py-1.5 mb-4">
              <HeartIcon size={14} className="text-teal-600" />
              <span className="text-xs font-medium text-teal-700">Secure Portal Access</span>
            </div>
            <h2 className="text-4xl font-bold text-slate-800 tracking-tight mb-3">
              Welcome Back
            </h2>
            <p className="text-slate-500 text-lg">
              Select your portal to securely access the system.
            </p>
          </div>

          {/* Portals List */}
          <div className="space-y-4">
            {portalOptions.map((portal) => {
              const IconComponent = portal.icon
              return (
                <Link
                  key={portal.to}
                  to={portal.to}
                  className={`group block bg-white border-2 border-slate-200 
                    rounded-xl p-5 sm:p-6 transition-all duration-300
                    ${portal.bgHover} hover:shadow-lg hover:-translate-y-0.5`}
                >
                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-4 sm:gap-5">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className={`w-10 h-10 rounded-lg bg-gradient-to-br ${portal.color} flex items-center justify-center shadow-md group-hover:scale-110 transition-transform duration-300`}>
                            <IconComponent size={18} className="text-white" />
                          </div>
                          <h3 className={`text-xl font-semibold text-slate-800 group-hover:text-teal-600 transition-colors duration-300`}>
                            {portal.title}
                          </h3>
                        </div>
                        <p className="text-slate-500 text-sm ml-13">
                          {portal.description}
                        </p>
                      </div>
                      <div className="w-10 h-10 rounded-full bg-slate-100 group-hover:bg-teal-100 flex items-center justify-center transition-all duration-300 group-hover:scale-110">
                        <ArrowRightIcon
                          className="w-5 h-5 text-slate-400 group-hover:text-teal-600 group-hover:translate-x-1 transition-all duration-300"
                        />
                      </div>
                    </div>
                  </div>
                </Link>
              )
            })}
          </div>

          {/* Features Section */}
          <div className="mt-10 grid grid-cols-2 gap-3">
            <div className="bg-white/50 rounded-lg p-3 text-center border border-slate-100">
              <div className="w-8 h-8 bg-teal-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <ShieldIcon size={14} className="text-teal-600" />
              </div>
              <p className="text-xs text-slate-600">Secure Access</p>
            </div>
            <div className="bg-white/50 rounded-lg p-3 text-center border border-slate-100">
              <div className="w-8 h-8 bg-cyan-100 rounded-lg flex items-center justify-center mx-auto mb-2">
                <UserIcon size={14} className="text-cyan-600" />
              </div>
              <p className="text-xs text-slate-600">Role Based</p>
            </div>
          </div>

          {/* Footer */}
          <div className="mt-10 pt-6 border-t border-slate-200 text-center md:text-left">
            <p className="text-xs text-slate-400">
              © {new Date().getFullYear()} MediCitas Clinic. All rights reserved.
            </p>
            <div className="flex justify-center md:justify-start gap-4 mt-3">
              <span className="text-xs text-teal-500 hover:text-teal-600 cursor-pointer">Privacy Policy</span>
              <span className="text-xs text-slate-300">|</span>
              <span className="text-xs text-teal-500 hover:text-teal-600 cursor-pointer">Terms of Service</span>
              <span className="text-xs text-slate-300">|</span>
              <span className="text-xs text-teal-500 hover:text-teal-600 cursor-pointer">Contact</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginLanding;