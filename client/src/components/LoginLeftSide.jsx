import { StethoscopeIcon, CalendarCheckIcon, UsersIcon, ShieldIcon } from 'lucide-react'

const LoginLeftSide = () => {
  const features = [
    { icon: CalendarCheckIcon, text: "Appointment Management" },
    { icon: UsersIcon, text: "Patient Records" },
    { icon: ShieldIcon, text: "Secure & Compliant" },
  ]

  return (
    <div className="hidden md:flex md:w-1/2 bg-gradient-to-br from-teal-900 via-teal-800 to-cyan-800 relative overflow-hidden">
        {/* Background Decorations */}
        <div className="absolute top-20 -left-20 w-72 h-72 bg-teal-500/30 rounded-full blur-3xl animate-pulse">
        </div>
        <div className="absolute bottom-20 -right-20 w-80 h-80 bg-cyan-500/20 rounded-full blur-3xl animate-pulse">
        </div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-teal-400/10 rounded-full blur-3xl">
        </div>
        
        {/* Grid Pattern Overlay - Versión simplificada sin SVG problemático */}
        <div className="absolute inset-0 opacity-50" 
             style={{
               backgroundImage: `radial-gradient(rgba(255,255,255,0.03) 1px, transparent 1px)`,
               backgroundSize: '30px 30px'
             }}>
        </div>

        <div className="relative z-10 flex flex-col items-start justify-center p-12 lg:p-20 w-full h-full">
            {/* Logo/Badge */}
            <div className="flex items-center gap-2 mb-8">
                <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur-sm flex items-center justify-center border border-white/20">
                    <StethoscopeIcon size={20} className="text-teal-300" />
                </div>
                <span className="text-white/80 text-sm font-medium tracking-wide">MediCitas Clinic</span>
            </div>

            {/* Main Title */}
            <h1 className="text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight tracking-tight">
                Medical <br /> 
                <span className="bg-gradient-to-r from-teal-300 to-cyan-300 bg-clip-text text-transparent">
                    Appointment System
                </span>
            </h1>
            
            <p className="text-slate-300 text-lg max-w-md leading-relaxed mb-8">
                Manage appointments, patients, and billing seamlessly and securely.
            </p>

            {/* Features List */}
            <div className="space-y-3">
                {features.map((feature, index) => {
                    const Icon = feature.icon
                    return (
                        <div key={index} className="flex items-center gap-3 text-slate-300 group">
                            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center group-hover:bg-teal-500/20 transition-all duration-300">
                                <Icon size={16} className="text-teal-300 group-hover:text-teal-200" />
                            </div>
                            <span className="text-sm font-medium group-hover:text-white transition-colors duration-300">
                                {feature.text}
                            </span>
                        </div>
                    )
                })}
            </div>

            {/* Stats/Footer */}
            <div className="absolute bottom-8 left-8 lg:bottom-12 lg:left-20">
                <div className="flex items-center gap-6 text-xs">
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-teal-400"></div>
                        <span className="text-slate-400">HIPAA Compliant</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-cyan-400"></div>
                        <span className="text-slate-400">24/7 Support</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-teal-400"></div>
                        <span className="text-slate-400">SSL Secure</span>
                    </div>
                </div>
            </div>
        </div>
    </div>
  )
}

export default LoginLeftSide