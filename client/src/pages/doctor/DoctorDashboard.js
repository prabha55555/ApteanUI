import {
    Activity,
    AlertTriangle,
    Droplets,
    Filter,
    Heart,
    Plus,
    RefreshCw,
    Search,
    Thermometer,
    TrendingUp,
    Users,
    Wind
} from 'lucide-react';
import axios from 'axios';
import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Link } from 'react-router-dom';

// Mock data for demonstration
const mockPatients = [
  {
    id: 'PAT-001',
    name: 'John Smith',
    age: 65,
    condition: 'Hypertension',
    lastUpdate: '2 minutes ago',
    status: 'critical',
    vitals: {
      heartRate: 95,
      bloodPressure: '150/95',
      oxygen: 88,
      temperature: 99.2
    },
    aiRisk: {
      cardiacRisk: 0.85,
      deteriorationRisk: 0.72,
      overallRisk: 'High'
    }
  },
  {
    id: 'PAT-002',
    name: 'Sarah Johnson',
    age: 42,
    condition: 'Diabetes Type 2',
    lastUpdate: '5 minutes ago',
    status: 'warning',
    vitals: {
      heartRate: 78,
      bloodPressure: '130/85',
      oxygen: 96,
      temperature: 98.6
    },
    aiRisk: {
      cardiacRisk: 0.35,
      deteriorationRisk: 0.28,
      overallRisk: 'Medium'
    }
  },
  {
    id: 'PAT-003',
    name: 'Michael Brown',
    age: 58,
    condition: 'Post-surgery Recovery',
    lastUpdate: '1 minute ago',
    status: 'normal',
    vitals: {
      heartRate: 72,
      bloodPressure: '120/80',
      oxygen: 98,
      temperature: 98.4
    },
    aiRisk: {
      cardiacRisk: 0.15,
      deteriorationRisk: 0.12,
      overallRisk: 'Low'
    }
  },
  {
    id: 'PAT-004',
    name: 'Emily Davis',
    age: 34,
    condition: 'Pneumonia',
    lastUpdate: '3 minutes ago',
    status: 'critical',
    vitals: {
      heartRate: 110,
      bloodPressure: '140/90',
      oxygen: 82,
      temperature: 101.5
    },
    aiRisk: {
      cardiacRisk: 0.78,
      deteriorationRisk: 0.85,
      overallRisk: 'High'
    }
  }
];

const DoctorDashboard = () => {
  const [patients, setPatients] = useState(mockPatients);
  
  // Fetch patients from the API
  useEffect(() => {
    const fetchPatients = async () => {
      try {
        const response = await axios.get('/api/patients');
        if (response.data.success && response.data.data) {
          setPatients(response.data.data);
        }
      } catch (error) {
        console.error('Error fetching patients:', error);
        toast.error('Failed to load patients');
      }
    };
    
    fetchPatients();
  }, []);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [refreshing, setRefreshing] = useState(false);

  // Calculate dashboard stats
  const stats = {
    totalPatients: patients.length,
    criticalPatients: patients.filter(p => p.status === 'critical').length,
    warningPatients: patients.filter(p => p.status === 'warning').length,
    normalPatients: patients.filter(p => p.status === 'normal').length,
    highRiskPatients: patients.filter(p => p.aiRisk.overallRisk === 'High').length
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'critical': return 'status-critical';
      case 'warning': return 'status-warning';
      case 'normal': return 'status-normal';
      default: return 'status-normal';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'critical': return <AlertTriangle className="h-4 w-4" />;
      case 'warning': return <TrendingUp className="h-4 w-4" />;
      case 'normal': return <Activity className="h-4 w-4" />;
      default: return <Activity className="h-4 w-4" />;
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

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         patient.id.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || patient.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const refreshData = async () => {
    setRefreshing(true);
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      toast.success('Data refreshed successfully');
    } catch (error) {
      toast.error('Failed to refresh data');
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Patient Dashboard</h1>
          <p className="mt-1 text-sm text-gray-500">
            Monitor patient vitals and AI-powered health insights
          </p>
        </div>
        <div className="mt-4 sm:mt-0 flex space-x-3">
          <button
            onClick={refreshData}
            disabled={refreshing}
            className="btn-secondary flex items-center"
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </button>
          <Link to="/doctor/add-patient" className="btn-primary flex items-center">
            <Plus className="h-4 w-4 mr-2" />
            Add Patient
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Users className="h-6 w-6 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Patients</p>
              <p className="text-2xl font-bold text-gray-900">{stats.totalPatients}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-red-100 rounded-lg">
              <AlertTriangle className="h-6 w-6 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Critical</p>
              <p className="text-2xl font-bold text-red-600">{stats.criticalPatients}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-yellow-100 rounded-lg">
              <TrendingUp className="h-6 w-6 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Warning</p>
              <p className="text-2xl font-bold text-yellow-600">{stats.warningPatients}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-green-100 rounded-lg">
              <Activity className="h-6 w-6 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Normal</p>
              <p className="text-2xl font-bold text-green-600">{stats.normalPatients}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="flex items-center">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Heart className="h-6 w-6 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">High Risk</p>
              <p className="text-2xl font-bold text-purple-600">{stats.highRiskPatients}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
          <div className="flex-1 max-w-lg">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search patients..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="input-field pl-10"
              />
            </div>
          </div>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <Filter className="h-5 w-5 text-gray-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="input-field"
              >
                <option value="all">All Status</option>
                <option value="critical">Critical</option>
                <option value="warning">Warning</option>
                <option value="normal">Normal</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Patients List */}
      <div className="card">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Patient List</h2>
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Patient
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Vitals
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  AI Risk
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Last Update
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPatients.map((patient) => (
                <tr key={patient.id} className="hover:bg-gray-50">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{patient.name}</div>
                      <div className="text-sm text-gray-500">ID: {patient.id}</div>
                      <div className="text-sm text-gray-500">Age: {patient.age} • {patient.condition}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusColor(patient.status)}`}>
                      {getStatusIcon(patient.status)}
                      <span className="ml-1 capitalize">{patient.status}</span>
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center">
                        <Heart className="h-3 w-3 text-red-500 mr-1" />
                        {patient.vitals.heartRate} bpm
                      </div>
                      <div className="flex items-center">
                        <Droplets className="h-3 w-3 text-blue-500 mr-1" />
                        {patient.vitals.bloodPressure}
                      </div>
                      <div className="flex items-center">
                        <Wind className="h-3 w-3 text-green-500 mr-1" />
                        {patient.vitals.oxygen}%
                      </div>
                      <div className="flex items-center">
                        <Thermometer className="h-3 w-3 text-orange-500 mr-1" />
                        {patient.vitals.temperature}°F
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm">
                      <div className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${getRiskColor(patient.aiRisk.overallRisk)}`}>
                        {patient.aiRisk.overallRisk} Risk
                      </div>
                      <div className="text-xs text-gray-500 mt-1">
                        Cardiac: {(patient.aiRisk.cardiacRisk * 100).toFixed(0)}%
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {patient.lastUpdate}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    <Link
                      to={`/doctor/patients/${patient.id}`}
                      className="text-healthcare-blue hover:text-healthcare-darkBlue"
                    >
                      View Details
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default DoctorDashboard;
