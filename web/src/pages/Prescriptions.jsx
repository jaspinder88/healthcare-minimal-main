import React, { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Plus, Search, Filter, FileText, Calendar, User, Pill } from 'lucide-react';

const Prescriptions = () => {
  const { user } = useAuth();
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [formData, setFormData] = useState({
    patient_id: '',
    physician_id: user?.role_id || '',
    drug_id: '',
    quantity: '',
    sig: ''
  });

  const canCreatePrescriptions = user?.role === 'admin' || user?.role === 'physician';

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Implementation would go here
    console.log('Creating prescription:', formData);
    setShowCreateForm(false);
  };

  const mockPrescriptions = [
    {
      id: 1,
      patient: 'John Doe',
      physician: 'Dr. Smith',
      drug: 'Ibuprofen',
      quantity: 30,
      sig: 'Take twice daily with food',
      created_at: '2024-01-15T10:30:00Z',
      status: 'Active'
    },
    {
      id: 2,
      patient: 'Jane Smith',
      physician: 'Dr. Johnson',
      drug: 'Acetaminophen',
      quantity: 20,
      sig: 'Take as needed for pain',
      created_at: '2024-01-14T14:20:00Z',
      status: 'Completed'
    }
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Prescriptions</h1>
          <p className="text-gray-600 mt-1">
            {canCreatePrescriptions ? 'Manage and create prescriptions' : 'View your prescription history'}
          </p>
        </div>
        
        {canCreatePrescriptions && (
          <button
            onClick={() => setShowCreateForm(true)}
            className="btn-primary flex items-center"
          >
            <Plus className="h-5 w-5 mr-2" />
            New Prescription
          </button>
        )}
      </div>

      {/* Search and Filters */}
      <div className="card">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
            <input
              type="text"
              placeholder="Search prescriptions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="input-field pl-10"
            />
          </div>
          <button className="btn-secondary flex items-center">
            <Filter className="h-5 w-5 mr-2" />
            Filter
          </button>
        </div>
      </div>

      {/* Prescriptions List */}
      <div className="card">
        <div className="space-y-4">
          {mockPrescriptions.map((prescription) => (
            <div key={prescription.id} className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50 transition-colors duration-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4 mb-3">
                    <div className="flex items-center text-sm text-gray-600">
                      <User className="h-4 w-4 mr-1" />
                      {prescription.patient}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <FileText className="h-4 w-4 mr-1" />
                      {prescription.physician}
                    </div>
                    <div className="flex items-center text-sm text-gray-600">
                      <Calendar className="h-4 w-4 mr-1" />
                      {new Date(prescription.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  
                  <div className="flex items-center mb-2">
                    <Pill className="h-5 w-5 text-primary-600 mr-2" />
                    <h3 className="font-semibold text-gray-900">{prescription.drug}</h3>
                    <span className="mx-2 text-gray-400">•</span>
                    <span className="text-gray-600">Quantity: {prescription.quantity}</span>
                  </div>
                  
                  <p className="text-gray-700 mb-2">
                    <strong>Instructions:</strong> {prescription.sig}
                  </p>
                </div>
                
                <div className="ml-4">
                  <span className={`badge ${
                    prescription.status === 'Active' ? 'badge-success' : 'bg-gray-100 text-gray-600'
                  }`}>
                    {prescription.status}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Create Prescription Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-lg max-w-md w-full mx-4">
            <div className="p-6">
              <h2 className="text-xl font-bold text-gray-900 mb-4">New Prescription</h2>
              
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Patient ID</label>
                  <input
                    type="number"
                    required
                    value={formData.patient_id}
                    onChange={(e) => setFormData({...formData, patient_id: e.target.value})}
                    className="input-field"
                    placeholder="Enter patient ID"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Drug ID</label>
                  <input
                    type="number"
                    required
                    value={formData.drug_id}
                    onChange={(e) => setFormData({...formData, drug_id: e.target.value})}
                    className="input-field"
                    placeholder="Enter drug ID"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Quantity</label>
                  <input
                    type="number"
                    required
                    min="1"
                    value={formData.quantity}
                    onChange={(e) => setFormData({...formData, quantity: e.target.value})}
                    className="input-field"
                    placeholder="Enter quantity"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Instructions</label>
                  <textarea
                    required
                    value={formData.sig}
                    onChange={(e) => setFormData({...formData, sig: e.target.value})}
                    className="input-field"
                    rows="3"
                    placeholder="Enter prescription instructions"
                  />
                </div>
                
                <div className="flex space-x-3 pt-4">
                  <button
                    type="submit"
                    className="btn-primary flex-1"
                  >
                    Create Prescription
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowCreateForm(false)}
                    className="btn-secondary flex-1"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Prescriptions;