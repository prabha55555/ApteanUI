import {
    Activity,
    AlertTriangle,
    CheckCircle,
    Clock,
    Droplets,
    Heart,
    Thermometer,
    TrendingUp,
    Wind
} from 'lucide-react';
import React, { useState } from 'react';
import {
    CartesianGrid,
    Line,
    LineChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from 'recharts';
import { useAuth } from '../../contexts/AuthContext';

// Mock data for patient view
const mockPatientData = {
  id: 'PAT-001',
  name: 'John Smith',
  lastUpdate: '2 minutes ago',
  status: 'critical',
  vitals: {
    heartRate: 95,
    bloodPressure: '150/95',
    oxygen: 88,
    temperature: 99.2
  },
  aiSummary: {
    overallStatus: 'Needs Attention',
    riskLevel: 'High',
    message: 'Your vitals show some concerning patterns. Please contact your doctor if you experience any discomfort.',
    recommendations: [
      'Rest and avoid strenuous activity',
      'Monitor your symptoms closely',
      'Take prescribed medications as directed'
    ]
  },
  vitalHistory: [
    { time: '00:00', heartRate: 78, oxygen: 95 },
    { time: '02:00', heartRate: 82, oxygen: 94 },
    { time: '04:00', heartRate: 85, oxygen: 93 },
    { time: '06:00', heartRate: 88, oxygen: 92 },
    { time: '08:00', heartRate: 92, oxygen: 90 },
    { time: '10:00', heartRate: 95, oxygen: 88 },
  ],
  recentActivity: [
    { time: '10:00', activity: 'Vital signs recorded', status: 'normal' },
    { time: '08:00', activity: 'Medication taken', status: 'normal' },
    { time: '06:00', activity: 'Vital signs recorded', status: 'warning' },
    { time: '04:00', activity: 'Rest period', status: 'normal' },
  ]
};

const PatientDashboard = () => {
  const { user } = useAuth();
  const [patient, setPatient] = useState(mockPatientData);
  const [selectedTimeframe, setSelectedTimeframe] = useState('24h');

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical': return 'text-red-600 bg-red-100';
      case 'warning': return 'text-yellow-600 bg-yellow-100';
      case 'normal': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'critical': return <AlertTriangle className="h-4 w-4" />;
      case 'warning': return <TrendingUp className="h-4 w-4" />;
      case 'normal': return <CheckCircle className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
    }
  };

  const getVitalStatus = (vital, type) => {
    switch (type) {
      case 'heartRate':
        if (vital < 60) return { status: 'warning', message: 'Low' };
        if (vital > 100) return { status: 'critical', message: 'High' };
        return { status: 'normal', message: 'Normal' };
      case 'oxygen':
        if (vital < 95) return { status: 'critical', message: 'Low' };
        if (vital < 98) return { status: 'warning', message: 'Below optimal' };
        return { status: 'normal', message: 'Normal' };
      case 'temperature':
        if (vital < 97 || vital > 99.5) return { status: 'warning', message: 'Abnormal' };
        return { status: 'normal', message: 'Normal' };
      default:
        return { status: 'normal', message: 'Normal' };
    }
  };

  const heartRateStatus = getVitalStatus(patient.vitals.heartRate, 'heartRate');
  const oxygenStatus = getVitalStatus(patient.vitals.oxygen, 'oxygen');
  const tempStatus = getVitalStatus(patient.vitals.temperature, 'temperature');

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h1 className="text-3xl font-bold text-gray-900">Your Health Dashboard</h1>
        <p className="mt-2 text-sm text-gray-500">
          Welcome back, {user?.firstName}! Here's your current health status.
        </p>
      </div>

      {/* Overall Status */}
      <div className="card text-center">
        <div className="flex items-center justify-center space-x-3 mb-4">
          {getStatusIcon(patient.status)}
          <h2 className="text-xl font-semibold text-gray-900">{patient.aiSummary.overallStatus}</h2>
        </div>
        <p className="text-gray-600 mb-4">{patient.aiSummary.message}</p>
        <div className={`inline-flex px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(patient.aiSummary.riskLevel)}`}>
          {patient.aiSummary.riskLevel} Risk Level
        </div>
      </div>

      {/* Current Vitals */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="vital-card">
          <div className="flex items-center justify-between mb-3">
            <Heart className="h-6 w-6 text-red-500" />
            <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(heartRateStatus.status)}`}>
              {heartRateStatus.message}
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{patient.vitals.heartRate}</p>
            <p className="text-sm text-gray-500">Heart Rate (bpm)</p>
          </div>
        </div>

        <div className="vital-card">
          <div className="flex items-center justify-between mb-3">
            <Droplets className="h-6 w-6 text-blue-500" />
            <span className="text-xs px-2 py-1 rounded-full bg-gray-100 text-gray-600">
              Monitor
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{patient.vitals.bloodPressure}</p>
            <p className="text-sm text-gray-500">Blood Pressure</p>
          </div>
        </div>

        <div className="vital-card">
          <div className="flex items-center justify-between mb-3">
            <Wind className="h-6 w-6 text-green-500" />
            <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(oxygenStatus.status)}`}>
              {oxygenStatus.message}
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{patient.vitals.oxygen}%</p>
            <p className="text-sm text-gray-500">Oxygen Level</p>
          </div>
        </div>

        <div className="vital-card">
          <div className="flex items-center justify-between mb-3">
            <Thermometer className="h-6 w-6 text-orange-500" />
            <span className={`text-xs px-2 py-1 rounded-full ${getStatusColor(tempStatus.status)}`}>
              {tempStatus.message}
            </span>
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{patient.vitals.temperature}°F</p>
            <p className="text-sm text-gray-500">Temperature</p>
          </div>
        </div>
      </div>

      {/* Health Trends */}
      <div className="card">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Your Health Trends</h3>
          <div className="flex space-x-2">
            {['24h', '7d', '30d'].map((timeframe) => (
              <button
                key={timeframe}
                onClick={() => setSelectedTimeframe(timeframe)}
                className={`px-3 py-1 text-sm rounded-md transition-colors ${
                  selectedTimeframe === timeframe
                    ? 'bg-healthcare-blue text-white'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                }`}
              >
                {timeframe}
              </button>
            ))}
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Heart Rate Trend</h4>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={patient.vitalHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="heartRate" stroke="#ef4444" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
          
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Oxygen Level Trend</h4>
            <ResponsiveContainer width="100%" height={200}>
              <LineChart data={patient.vitalHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="oxygen" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Recommendations */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Health Recommendations</h3>
        <div className="space-y-3">
          {patient.aiSummary.recommendations.map((rec, index) => (
            <div key={index} className="flex items-start space-x-3">
              <div className="flex-shrink-0 w-6 h-6 bg-healthcare-blue rounded-full flex items-center justify-center">
                <span className="text-xs font-bold text-white">{index + 1}</span>
              </div>
              <p className="text-sm text-gray-700">{rec}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Recent Activity */}
      <div className="card">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
        <div className="space-y-3">
          {patient.recentActivity.map((activity, index) => (
            <div key={index} className="flex items-center space-x-3">
              <div className="flex-shrink-0">
                {getStatusIcon(activity.status)}
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">{activity.activity}</p>
                <p className="text-xs text-gray-500 flex items-center">
                  <Clock className="h-3 w-3 mr-1" />
                  {activity.time}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Emergency Contact */}
      <div className="card bg-red-50 border-red-200">
        <div className="flex items-center space-x-3">
          <AlertTriangle className="h-6 w-6 text-red-600" />
          <div>
            <h3 className="text-lg font-semibold text-red-900">Emergency Contact</h3>
            <p className="text-sm text-red-700">
              If you experience severe symptoms or feel unwell, contact your doctor immediately or call emergency services.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatientDashboard;
