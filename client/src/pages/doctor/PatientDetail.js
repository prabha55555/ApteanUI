import {
    Activity,
    AlertTriangle,
    ArrowLeft,
    Clock,
    Droplets,
    Heart,
    Thermometer,
    TrendingUp,
    Wind
} from 'lucide-react';
import axios from 'axios';
import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { Link, useParams } from 'react-router-dom';
import {
    CartesianGrid,
    Cell,
    Line,
    LineChart,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from 'recharts';

// Mock data for demonstration
const mockPatientData = {
  id: 'PAT-001',
  name: 'John Smith',
  age: 65,
  condition: 'Hypertension',
  admissionDate: '2024-01-15',
  lastUpdate: '2 minutes ago',
  status: 'critical',
  vitals: {
    heartRate: 95,
    bloodPressure: '150/95',
    oxygen: 88,
    temperature: 99.2
  },
  aiAnalysis: {
    cardiacRisk: 0.85,
    deteriorationRisk: 0.72,
    overallRisk: 'High',
    predictions: {
      next24h: 'High risk of cardiac event',
      nextWeek: 'Monitor closely for deterioration',
      recommendations: [
        'Increase monitoring frequency',
        'Consider medication adjustment',
        'Prepare for potential intervention'
      ]
    }
  },
  alerts: [
    {
      id: 1,
      type: 'critical',
      message: 'Heart rate elevated above normal range',
      timestamp: '2 minutes ago',
      acknowledged: false
    },
    {
      id: 2,
      type: 'warning',
      message: 'Blood pressure trending upward',
      timestamp: '15 minutes ago',
      acknowledged: true
    }
  ],
  vitalHistory: [
    { time: '00:00', heartRate: 78, bloodPressure: 120, oxygen: 95, temperature: 98.6 },
    { time: '02:00', heartRate: 82, bloodPressure: 125, oxygen: 94, temperature: 98.7 },
    { time: '04:00', heartRate: 85, bloodPressure: 130, oxygen: 93, temperature: 98.8 },
    { time: '06:00', heartRate: 88, bloodPressure: 135, oxygen: 92, temperature: 99.0 },
    { time: '08:00', heartRate: 92, bloodPressure: 140, oxygen: 90, temperature: 99.1 },
    { time: '10:00', heartRate: 95, bloodPressure: 145, oxygen: 88, temperature: 99.2 },
  ]
};

const PatientDetail = () => {
  const { patientId } = useParams();
  const [patient, setPatient] = useState(mockPatientData);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('overview');
  
  // Fetch patient data from API
  useEffect(() => {
    const fetchPatientData = async () => {
      try {
        console.log('Fetching patient data for:', patientId);
        const response = await axios.get(`/api/patients/${patientId}`);
        
        if (response.data.success && response.data.data) {
          console.log('Patient data received:', response.data.data);
          setPatient(response.data.data);
        } else {
          console.error('Invalid response format:', response.data);
          toast.error('Could not retrieve patient data');
        }
      } catch (error) {
        console.error('Error fetching patient data:', error);
        toast.error('Failed to load patient data');
      } finally {
        setLoading(false);
      }
    };
    
    if (patientId) {
      fetchPatientData();
    }
  }, [patientId]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical': return 'status-critical';
      case 'warning': return 'status-warning';
      case 'normal': return 'status-normal';
      default: return 'status-normal';
    }
  };

  const getRiskColor = (risk) => {
    switch (risk) {
      case 'High': return 'text-red-600 bg-red-100';
      case 'Medium': return 'text-yellow-600 bg-yellow-100';
      case 'Low': return 'text-green-600 bg-green-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getAlertColor = (type) => {
    switch (type) {
      case 'critical': return 'alert-critical';
      case 'warning': return 'alert-warning';
      case 'info': return 'alert-info';
      default: return 'alert-info';
    }
  };

  const riskData = [
    { name: 'Cardiac Risk', value: patient.aiAnalysis.cardiacRisk * 100, color: '#ef4444' },
    { name: 'Deterioration Risk', value: patient.aiAnalysis.deteriorationRisk * 100, color: '#f59e0b' },
    { name: 'Stable', value: (1 - Math.max(patient.aiAnalysis.cardiacRisk, patient.aiAnalysis.deteriorationRisk)) * 100, color: '#10b981' }
  ];

  const acknowledgeAlert = (alertId) => {
    setPatient(prev => ({
      ...prev,
      alerts: prev.alerts.map(alert => 
        alert.id === alertId ? { ...alert, acknowledged: true } : alert
      )
    }));
    toast.success('Alert acknowledged');
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: Activity },
    { id: 'vitals', label: 'Vitals', icon: Heart },
    { id: 'ai-analysis', label: 'AI Analysis', icon: TrendingUp },
    { id: 'alerts', label: 'Alerts', icon: AlertTriangle }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Link
            to="/doctor"
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="h-5 w-5 text-gray-600" />
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">{patient.name}</h1>
            <p className="text-sm text-gray-500">
              Patient ID: {patient.id} • Age: {patient.age} • {patient.condition}
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(patient.status)}`}>
            <span className="capitalize">{patient.status}</span>
          </span>
          <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(patient.aiAnalysis.overallRisk)}`}>
            {patient.aiAnalysis.overallRisk} Risk
          </span>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="vital-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Heart Rate</p>
              <p className="text-2xl font-bold text-gray-900">{patient.vitals.heartRate}</p>
              <p className="text-xs text-gray-500">bpm</p>
            </div>
            <Heart className="h-8 w-8 text-red-500" />
          </div>
        </div>

        <div className="vital-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Blood Pressure</p>
              <p className="text-2xl font-bold text-gray-900">{patient.vitals.bloodPressure}</p>
              <p className="text-xs text-gray-500">mmHg</p>
            </div>
            <Droplets className="h-8 w-8 text-blue-500" />
          </div>
        </div>

        <div className="vital-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Oxygen</p>
              <p className="text-2xl font-bold text-gray-900">{patient.vitals.oxygen}</p>
              <p className="text-xs text-gray-500">%</p>
            </div>
            <Wind className="h-8 w-8 text-green-500" />
          </div>
        </div>

        <div className="vital-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Temperature</p>
              <p className="text-2xl font-bold text-gray-900">{patient.vitals.temperature}</p>
              <p className="text-xs text-gray-500">°F</p>
            </div>
            <Thermometer className="h-8 w-8 text-orange-500" />
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? 'border-healthcare-blue text-healthcare-blue'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              <tab.icon className="h-4 w-4 mr-2" />
              {tab.label}
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Vital Trends */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Vital Trends (Last 12 Hours)</h3>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={patient.vitalHistory}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="time" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="heartRate" stroke="#ef4444" strokeWidth={2} />
                <Line type="monotone" dataKey="oxygen" stroke="#10b981" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* AI Risk Assessment */}
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Risk Assessment</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Cardiac Risk</span>
                <span className="text-sm font-bold text-red-600">
                  {(patient.aiAnalysis.cardiacRisk * 100).toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-red-500 h-2 rounded-full" 
                  style={{ width: `${patient.aiAnalysis.cardiacRisk * 100}%` }}
                ></div>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">Deterioration Risk</span>
                <span className="text-sm font-bold text-yellow-600">
                  {(patient.aiAnalysis.deteriorationRisk * 100).toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-yellow-500 h-2 rounded-full" 
                  style={{ width: `${patient.aiAnalysis.deteriorationRisk * 100}%` }}
                ></div>
              </div>

              <div className="mt-6">
                <h4 className="text-sm font-medium text-gray-900 mb-2">Predictions</h4>
                <div className="space-y-2 text-sm text-gray-600">
                  <p><strong>Next 24h:</strong> {patient.aiAnalysis.predictions.next24h}</p>
                  <p><strong>Next Week:</strong> {patient.aiAnalysis.predictions.nextWeek}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'vitals' && (
        <div className="space-y-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Detailed Vital Charts</h3>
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
                <h4 className="text-sm font-medium text-gray-700 mb-2">Oxygen Saturation</h4>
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
        </div>
      )}

      {activeTab === 'ai-analysis' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Risk Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={riskData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {riskData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `${value.toFixed(1)}%`} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Recommendations</h3>
            <div className="space-y-4">
              {patient.aiAnalysis.predictions.recommendations.map((rec, index) => (
                <div key={index} className="flex items-start space-x-3">
                  <div className="flex-shrink-0 w-6 h-6 bg-healthcare-blue rounded-full flex items-center justify-center">
                    <span className="text-xs font-bold text-white">{index + 1}</span>
                  </div>
                  <p className="text-sm text-gray-700">{rec}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeTab === 'alerts' && (
        <div className="space-y-4">
          {patient.alerts.map((alert) => (
            <div key={alert.id} className={`${getAlertColor(alert.type)} rounded-lg`}>
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-2">
                    <AlertTriangle className="h-5 w-5 text-red-500" />
                    <p className="text-sm font-medium text-gray-900">{alert.message}</p>
                  </div>
                  <p className="text-xs text-gray-500 mt-1 flex items-center">
                    <Clock className="h-3 w-3 mr-1" />
                    {alert.timestamp}
                  </p>
                </div>
                {!alert.acknowledged && (
                  <button
                    onClick={() => acknowledgeAlert(alert.id)}
                    className="ml-4 px-3 py-1 bg-healthcare-blue text-white text-xs rounded-md hover:bg-healthcare-darkBlue transition-colors"
                  >
                    Acknowledge
                  </button>
                )}
                {alert.acknowledged && (
                  <span className="ml-4 px-3 py-1 bg-green-100 text-green-800 text-xs rounded-md">
                    Acknowledged
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default PatientDetail;
