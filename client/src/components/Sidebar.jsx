import React, { useState } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { 
    MenuIcon, 
    XIcon, 
    LayoutDashboardIcon, 
    UsersIcon, 
    CalendarCheckIcon, 
    CalendarXIcon, 
    FileTextIcon, 
    SettingsIcon,
    LogOutIcon,
    UserIcon,
    StethoscopeIcon
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'

const Sidebar = () => {
    const { pathname } = useLocation()
    const { user, logout } = useAuth()
    const [mobileOpen, setMobileOpen] = useState(false)

    // roles: omit to show the item to any authenticated user
    const navItems = [
        { path: "/dashboard", label: "Dashboard", icon: LayoutDashboardIcon },
        { path: "/patients", label: "Patients", icon: UsersIcon, roles: ['ADMIN'] },
        { path: "/appointments", label: "Appointments", icon: CalendarCheckIcon },
        { path: "/cancellations", label: "Cancellations", icon: CalendarXIcon },
        { path: "/invoices", label: "Invoices", icon: FileTextIcon },
        { path: "/settings", label: "Settings", icon: SettingsIcon, roles: ['ADMIN'] },
    ]

    const visibleNavItems = navItems.filter(item => !item.roles || item.roles.includes(user?.role))

    const handleLogout = () => {
        logout()
    }

    const getUserName = () => {
        if (!user) return 'Guest User'
        return `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.email || 'User'
    }

    const getUserRole = () => {
        if (!user) return 'Guest'
        return user.role === 'ADMIN' ? 'Administrator' : 'Patient Portal'
    }

    const sidebarContent = (
        <>
            {/* Brand header */}
            <div className='px-5 pt-6 pb-5 border-b border-white/10'>
                <div className='flex items-center justify-between'>
                    <div className='flex items-center gap-3'>
                        <div className='w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-lg'>
                            <StethoscopeIcon className='text-white size-5'/>
                        </div>
                        <div>
                            <p className='font-semibold text-[13px] text-white tracking-wide'>MediCitas</p>
                            <p className='text-[10px] text-teal-300 font-medium'>Clinic System</p>
                        </div>
                    </div>
                    <button onClick={()=>setMobileOpen(false)} 
                    className='lg:hidden text-slate-400 hover:text-white p-1 transition-colors'>
                        <XIcon size={20}/>
                    </button>
                </div>
            </div>
            
            {/* User profile card */}
            <div className='mx-4 mt-6 p-3 bg-gradient-to-br from-teal-500/10 to-cyan-500/10 rounded-lg border border-teal-500/20 backdrop-blur-sm'>
                <div className='flex items-center gap-3'>
                    <div className='w-8 h-8 rounded-full bg-gradient-to-br from-teal-500 to-cyan-600 flex items-center justify-center shadow-md'>
                        <UserIcon size={14} className='text-white'/>
                    </div>
                    <div className='flex-1 min-w-0'>
                        <p className='text-sm font-medium text-white truncate'>{getUserName()}</p>
                        <p className='text-xs text-teal-300'>{getUserRole()}</p>
                    </div>
                </div>
            </div>

            {/* Section label */}
            <div className='px-5 mt-6 mb-3'>
                <p className='text-[10px] font-semibold text-teal-400/70 uppercase tracking-wider'>Main Menu</p>
            </div>

            {/* Navigation List */}
            <nav className='flex-1 px-3 space-y-1'>
                {visibleNavItems.map((item) => {
                    const isActive = pathname === item.path
                    const Icon = item.icon
                    return (
                        <Link
                            key={item.path}
                            to={item.path}
                            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 group
                            ${isActive 
                                ? 'bg-gradient-to-r from-teal-600 to-cyan-600 text-white shadow-lg shadow-teal-600/30' 
                                : 'text-slate-400 hover:text-white hover:bg-white/5'}`}
                        >
                            <Icon size={18} className={isActive ? 'text-white' : 'text-slate-400 group-hover:text-teal-300 transition-colors'} />
                            {item.label}
                            {isActive && (
                                <div className="ml-auto w-1 h-6 rounded-full bg-white/50"></div>
                            )}
                        </Link>
                    )
                })}
            </nav>

            {/* Logout */}
            <div className='p-4 border-t border-white/10 mt-auto'>
                <button 
                    onClick={handleLogout}
                    className='w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-gradient-to-r hover:from-rose-600/20 hover:to-rose-600/10 transition-all duration-200 group'
                >
                    <LogOutIcon size={18} className="group-hover:text-rose-400 transition-colors" />
                    <span className="group-hover:text-white">Logout</span>
                </button>
            </div>
        </>
    )

    return (
        <>
            {/* Mobile hamburger button */}
            <button onClick={()=>setMobileOpen(true)} 
            className='lg:hidden fixed top-4 left-4 z-50 p-2 bg-gradient-to-r from-teal-600 to-cyan-600 
            text-white rounded-lg shadow-lg border border-teal-500/30'>
                <MenuIcon size={20} />
            </button>

            {/* Mobile overlay */}
            {mobileOpen && <div className='lg:hidden fixed inset-0 bg-black/60
            backdrop-blur-sm z-40' onClick={()=>setMobileOpen(false)}/>}

            {/* Sidebar - desktop */}
            <aside className='hidden lg:flex flex-col h-full w-[280px]
            bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white
            shrink-0 border-r border-white/5'>
                {sidebarContent}
            </aside>

            {/* Sidebar - mobile */}
            <aside className={`lg:hidden fixed inset-y-0 left-0 w-72
            bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 text-white
            z-50 flex flex-col transform transition-transform duration-300 ease-out ${mobileOpen ? "translate-x-0" : "-translate-x-full"}`}>
                {sidebarContent}
            </aside>
        </>
    )
}

export default Sidebar
