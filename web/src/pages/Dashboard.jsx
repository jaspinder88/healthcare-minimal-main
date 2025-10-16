import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { 
  Users, 
  FileText, 
  TrendingUp, 
  Heart,
  Activity,
  Calendar,
  Clock,
  AlertCircle
} from 'lucide-react';
import { analyticsAPI } from '../services/api';

const Dashboard = () => {
  const { user } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await analyticsAPI.getTopDrugs({ limit: 5 });
      setAnalytics(response.data);
    } catch (error) {
      console.error('Failed to fetch analytics:', error);
    } finally {
      setLoading(false);
    }
  };

  const StatCard = ({ icon: Icon, title, value, subtitle, color = "primary" }) => (
    <div className="card">
      <div className="flex items-center">
        <div className={`p-2 rounded-lg bg-${color}-100`}>
          <Icon className={`h-6 w-6 text-${color}-600`} />
        </div>
        <div className="ml-4">
          <p className="text-sm font-medium text-gray-600">{title}</p>
          <p className="text-2xl font-bold text-gray-900">{value}</p>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>
      </div>
    </div>
  );

  const getRoleSpecificContent = () => {
    switch (user?.role) {
      case 'admin':
        return {
          title: 'Administrator Dashboard',
          description: 'Overview of system-wide healthcare metrics and activities',
          stats: [
            { icon: Users, title: 'Total Patients', value: '1,234', subtitle: '+12% from last month' },
            { icon: Heart, title: 'Active Physicians', value: '56', subtitle: 'Currently online' },
            { icon: FileText, title: 'Prescriptions Today', value: '89', subtitle: '+5% from yesterday' },
            { icon: TrendingUp, title: 'System Health', value: '98.5%', subtitle: 'Uptime', color: 'success' },
          ]
        };
      case 'physician':
        return {
          title: 'Physician Dashboard',
          description: 'Your patient care activities and prescription management',
          stats: [
            { icon: Users, title: 'My Patients', value: '45', subtitle: 'Active under care' },
            { icon: FileText, title: 'Prescriptions Today', value: '12', subtitle: 'Written today' },
            { icon: Calendar, title: 'Appointments', value: '8', subtitle: 'Scheduled today' },
            { icon: Clock, title: 'Next Appointment', value: '2:30 PM', subtitle: 'In 30 minutes' },
          ]
        };
      case 'patient':
        return {
          title: 'Patient Portal',
          description: 'Your health information and prescription history',
          stats: [
            { icon: Heart, title: 'Health Score', value: '85%', subtitle: 'Good condition', color: 'success' },
            { icon: FileText, title: 'Active Prescriptions', value: '3', subtitle: 'Current medications' },
            { icon: Calendar, title: 'Next Appointment', value: 'Dec 15', subtitle: 'With Dr. Smith' },
            { icon: AlertCircle, title: 'Reminders', value: '2', subtitle: 'Medication alerts', color: 'warning' },
          ]
        };
      default:
        return {
          title: 'Dashboard',
          description: 'Welcome to the Healthcare Management System',
          stats: []
        };
    }
  };

  const content = getRoleSpecificContent();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">{content.title}</h1>
            <p className="text-gray-600 mt-1">{content.description}</p>
          </div>
          <div className="flex items-center space-x-2">
            <Activity className="h-5 w-5 text-success-500" />
            <span className="text-sm text-success-600 font-medium">System Online</span>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {content.stats.map((stat, index) => (
          <StatCard key={index} {...stat} />
        ))}
      </div>

      {/* Recent Activity & Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Prescribed Drugs */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Top Prescribed Drugs</h3>
          {loading ? (
            <div className="space-y-3">
              {[...Array(5)].map((_, i) => (
                <div key={i} className="animate-pulse">
                  <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              ))}
            </div>
          ) : analytics?.drugs?.length > 0 ? (
            <div className="space-y-3">
              {analytics.drugs.map((drug, index) => (
                <div key={drug.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center">
                    <div className="w-8 h-8 bg-primary-100 text-primary-600 rounded-full flex items-center justify-center text-sm font-semibold">
                      {index + 1}
                    </div>
                    <div className="ml-3">
                      <p className="font-medium text-gray-900">{drug.name}</p>
                      <p className="text-sm text-gray-500">Total prescribed: {drug.total}</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <FileText className="h-12 w-12 mx-auto mb-4 text-gray-300" />
              <p>No prescription data available</p>
            </div>
          )}
        </div>

        {/* Quick Actions */}
        <div className="card">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            {user?.role === 'physician' && (
              <>
                <button className="w-full text-left p-3 bg-primary-50 hover:bg-primary-100 rounded-lg transition-colors duration-200">
                  <div className="flex items-center">
                    <FileText className="h-5 w-5 text-primary-600 mr-3" />
                    <div>
                      <p className="font-medium text-primary-900">New Prescription</p>
                      <p className="text-sm text-primary-600">Create a prescription for a patient</p>
                    </div>
                  </div>
                </button>
                <button className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200">
                  <div className="flex items-center">
                    <Users className="h-5 w-5 text-gray-600 mr-3" />
                    <div>
                      <p className="font-medium text-gray-900">View Patients</p>
                      <p className="text-sm text-gray-600">Manage your patient list</p>
                    </div>
                  </div>
                </button>
              </>
            )}
            
            <button className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200">
              <div className="flex items-center">
                <TrendingUp className="h-5 w-5 text-gray-600 mr-3" />
                <div>
                  <p className="font-medium text-gray-900">View Analytics</p>
                  <p className="text-sm text-gray-600">Check detailed reports and trends</p>
                </div>
              </div>
            </button>

            {user?.role === 'patient' && (
              <button className="w-full text-left p-3 bg-gray-50 hover:bg-gray-100 rounded-lg transition-colors duration-200">
                <div className="flex items-center">
                  <Heart className="h-5 w-5 text-gray-600 mr-3" />
                  <div>
                    <p className="font-medium text-gray-900">Health Records</p>
                    <p className="text-sm text-gray-600">View your medical history</p>
                  </div>
                </div>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Welcome Message for New Users */}
      <div className="bg-gradient-to-r from-primary-50 to-primary-100 rounded-xl p-6">
        <div className="flex items-start">
          <Heart className="h-8 w-8 text-primary-600 mr-4 mt-1" />
          <div>
            <h3 className="text-lg font-semibold text-primary-900 mb-2">
              Welcome to Healthcare Management System
            </h3>
            <p className="text-primary-700 mb-4">
              {user?.role === 'admin' && "You have full administrative access to manage the entire healthcare system."}
              {user?.role === 'physician' && "You can create prescriptions, manage patients, and view analytics for your practice."}
              {user?.role === 'patient' && "You can view your prescriptions, medical history, and upcoming appointments."}
            </p>
            <div className="flex flex-wrap gap-2">
              <span className="badge-success">Secure</span>
              <span className="badge-success">HIPAA Compliant</span>
              <span className="badge-success">24/7 Support</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;