import React, { useEffect, useState } from 'react';
import axiosInstance from '../../../../Service/api/axios';
import CommonSelect from '../../CommonSelect';
import CommonTable from '../../Table/CommonTable';
import ContractForm from './ContractForm';

// Simple trash icon for delete button
const TrashIcon = () => <span role="img" aria-label="Delete" className="text-red-500 hover:text-red-700 cursor-pointer text-lg">🗑️</span>;

const Contracts = ({ onContractClick }) => {
  const [contracts, setContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showContractForm, setShowContractForm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState(null);

  // Listen for navbar button clicks
  useEffect(() => {
    const handleNavbarAction = (event) => {
      console.log('Navbar action received:', event.detail.action);
      if (event.detail.action === 'addContract') {
        console.log('Opening contract form...');
        setShowContractForm(true);
      }
    };

    window.addEventListener('navbarAction', handleNavbarAction);
    return () => {
      window.removeEventListener('navbarAction', handleNavbarAction);
    };
  }, []);

  // Extracted contract fetching logic
  const fetchContracts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.post('/web/dataset/call_kw', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.contract',
          method: 'search_read',
          args: [],
          kwargs: {
            fields: [
              'id',
              'name',
              'employee_id',
              'state',
              'date_start',
              'date_end',
              'wage',
              'department_id',
              'job_id',
              'contract_type_id',
              'schedule_pay',
            ],
          },
        },
      });
      if (response.data.error) {
        throw new Error(response.data.error.message);
      }
      setContracts(response.data.result);
    } catch (err) {
      setError('Failed to fetch contracts. ' + (err.message || ''));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContracts();
  }, []);

  const handleCloseContractForm = () => {
    setShowContractForm(false);
  };

  const handleContractFormSuccess = () => {
    setShowContractForm(false);
    // Refresh contracts list
    fetchContracts();
  };

  const handleDeleteClick = (contractId) => {
    setDeleteId(contractId);
    setDeleteError(null);
  };

  const handleDeleteCancel = () => {
    setDeleteId(null);
    setDeleteError(null);
  };

  const handleDeleteConfirm = async () => {
    if (!deleteId) return;
    setDeleteLoading(true);
    setDeleteError(null);
    try {
      const response = await axiosInstance.post('/web/dataset/call_kw', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.contract',
          method: 'unlink',
          args: [[deleteId]],
          kwargs: {},
        },
      });
      if (response.data.error) throw new Error(response.data.error.message);
      setDeleteId(null);
      // Refresh contracts list
      await fetchContracts();
    } catch (err) {
      setDeleteError('Failed to delete contract. ' + (err.message || ''));
    } finally {
      setDeleteLoading(false);
    }
  };

  // Table columns configuration
  const columns = [
    {
      key: 'employee',
      header: 'Employee',
      render: (row) => (
        <div className="flex items-center">
          <div className="w-8 h-8 bg-gray-200 rounded-full flex items-center justify-center text-gray-600 text-sm font-medium mr-3">
            {Array.isArray(row.employee_id) ? row.employee_id[1]?.charAt(0)?.toUpperCase() || 'E' : 'E'}
          </div>
          <span className="text-sm font-medium text-gray-900">
            {Array.isArray(row.employee_id) ? row.employee_id[1] : row.employee_id}
          </span>
        </div>
      )
    },
    {
      key: 'name',
      header: 'Contract Ref.',
      render: (row) => (
        <span className="text-sm text-gray-900 font-medium">{row.name}</span>
      )
    },
    {
      key: 'department',
      header: 'Department',
      render: (row) => (
        <span className="text-sm text-gray-700">
          {Array.isArray(row.department_id) ? row.department_id[1] : 'Management'}
        </span>
      )
    },
    {
      key: 'job',
      header: 'Job Position',
      render: (row) => (
        <span className="text-sm text-gray-700">
          {Array.isArray(row.job_id) ? row.job_id[1] : 'Experienced Developer'}
        </span>
      )
    },
    {
      key: 'date_start',
      header: 'Start',
      render: (row) => (
        <span className="text-sm text-gray-700">
          {row.date_start ? new Date(row.date_start).toLocaleDateString() : '-'}
        </span>
      )
    },
    {
      key: 'date_end',
      header: 'End',
      render: (row) => (
        <span className="text-sm text-gray-700">
          {row.date_end ? new Date(row.date_end).toLocaleDateString() : '-'}
        </span>
      )
    },
    {
      key: 'contract_type',
      header: 'Contract Type',
      render: (row) => (
        <span className="text-sm text-gray-700">
          {Array.isArray(row.contract_type_id) ? row.contract_type_id[1] : 'Permanent'}
        </span>
      )
    },
    {
      key: 'schedule',
      header: 'Schedule',
      render: (row) => (
        <span className="text-sm text-gray-700">
          {row.schedule_pay ? `Sta. ${row.schedule_pay} hr/Week` : 'Sta. 40 hr/Week'}
        </span>
      )
    },
    {
      key: 'state',
      header: 'Status',
      render: (row) => (
        <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
          row.state === 'open' 
            ? 'bg-green-100 text-green-700' 
            : 'bg-gray-100 text-gray-700'
        }`}>
          {row.state === 'open' ? 'Running' : row.state}
        </span>
      )
    },
    {
      key: 'actions',
      header: 'Actions',
      render: (row) => (
        <button
          className="p-1 rounded hover:bg-red-50"
          title="Delete contract"
          onClick={(e) => {
            e.stopPropagation();
            handleDeleteClick(row.id);
          }}
        >
          <TrashIcon />
        </button>
      )
    }
  ];

  if (loading) return (
    <div className="flex justify-center items-center h-40">
      <div className="text-slate-500 text-lg">Loading contracts...</div>
    </div>
  );
  if (error) return (
    <div className="flex justify-center items-center h-40">
      <div className="text-red-500 text-lg">{error}</div>
    </div>
  );

  return (
    <div className="p-6">
    
      
      {/* Table View */} 
      <div className="bg-white rounded-lg">
        <CommonTable 
          columns={columns} 
          data={contracts}
        />
      </div>

      {/* Contract Form Modal */}
      {showContractForm && (
        <ContractForm
          isOpen={showContractForm}
          onClose={handleCloseContractForm}
          onSuccess={handleContractFormSuccess}
        />
      )}
      {/* Delete confirmation modal */}
      {deleteId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-30">
          <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-sm relative">
            <h3 className="text-lg font-bold mb-4 text-red-700">Delete Contract</h3>
            <p className="mb-4 text-slate-700">Are you sure you want to delete this contract? This action cannot be undone.</p>
            {deleteError && <div className="text-red-500 text-sm mb-2">{deleteError}</div>}
            <div className="flex justify-end gap-2">
              <button
                className="px-4 py-2 rounded bg-slate-200 text-slate-700 hover:bg-slate-300"
                onClick={handleDeleteCancel}
                disabled={deleteLoading}
              >
                Cancel
              </button>
              <button
                className="px-4 py-2 rounded bg-red-600 text-white hover:bg-red-700 disabled:opacity-60"
                onClick={handleDeleteConfirm}
                disabled={deleteLoading}
              >
                {deleteLoading ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div> 
  );
};

export default Contracts; 