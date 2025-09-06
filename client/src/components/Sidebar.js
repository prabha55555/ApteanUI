import {
    Activity,
    AlertTriangle,
    BarChart3,
    FileText,
    Heart,
    Home,
    UserPlus,
    Users,
    X
} from 'lucide-react';
import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Sidebar = ({ onClose }) => {
  const { user, isDoctor, isPatient } = useAuth();
  const navigate = useNavigate();

  const doctorNavItems = [
    { path: '/doctor', icon: Home, label: 'Dashboard', exact: true },
    { path: '/doctor/patients', icon: Users, label: 'All Patients' },
    { path: '/doctor/add-patient', icon: UserPlus, label: 'Add Patient' },
    { path: '/doctor/alerts', icon: AlertTriangle, label: 'Alerts' },
    { path: '/doctor/analytics', icon: BarChart3, label: 'Analytics' },
  ];

  const patientNavItems = [
    { path: '/patient', icon: Home, label: 'Dashboard', exact: true },
    { path: '/patient/vitals', icon: Activity, label: 'My Vitals' },
    { path: '/patient/reports', icon: FileText, label: 'Reports' },
  ];

  const navItems = isDoctor ? doctorNavItems : patientNavItems;

  return (
    <div className="h-full flex flex-col">
      {/* Close button for mobile */}
      <div className="lg:hidden flex justify-end p-4">
        <button
          onClick={onClose}
          className="p-2 rounded-md text-gray-400 hover:text-gray-500 hover:bg-gray-100"
        >
          <X className="h-6 w-6" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-4 pb-4">
        <ul className="space-y-2">
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink
                to={item.path}
                end={item.exact}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center px-3 py-2 rounded-lg text-sm font-medium transition-colors duration-200 ${
                    isActive
                      ? 'bg-healthcare-blue text-white'
                      : 'text-gray-700 hover:bg-gray-100 hover:text-gray-900'
                  }`
                }
              >
                <item.icon className="mr-3 h-5 w-5" />
                {item.label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* User info */}
      <div className="p-4 border-t border-gray-200">
        <div className="flex items-center space-x-3">
          <div className="h-10 w-10 bg-healthcare-blue rounded-full flex items-center justify-center">
            <Heart className="h-6 w-6 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-gray-900 truncate">
              {user?.firstName} {user?.lastName}
            </p>
            <p className="text-xs text-gray-500 truncate">
              {isDoctor ? 'Doctor' : 'Patient'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Sidebar;
