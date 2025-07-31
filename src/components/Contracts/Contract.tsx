import React, { useEffect, useState } from 'react';
import axiosInstance from '../../services/axiosInstance';
import Table, { TableColumn } from '../common/Table/Table';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import ContractForm from './ContractForm';

interface Contract {
  id: number;
  name: string;
  employee_id: [number, string];
  department_id: [number, string];
  job_id: [number, string];
  date_start: string;
  date_end: string;
  resource_calendar_id: [number, string];
  state: string;
}

interface Employee {
  id: number;
  name: string;
  image_1920?: string;
}

const Contract: React.FC = () => {
  const [contracts, setContracts] = useState<Contract[]>([]);
  const [employees, setEmployees] = useState<{ [key: number]: Employee }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isContractFormOpen, setIsContractFormOpen] = useState(false);
  const [selectedContractId, setSelectedContractId] = useState<number | null>(null);

  useEffect(() => {
    fetchContracts();
  }, []);

  const fetchContracts = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await axiosInstance.post('/web/dataset/call_kw/hr.contract', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.contract',
          method: 'search_read',
          args: [
            [],
            [
              'id',
              'name',
              'employee_id',
              'department_id',
              'job_id',
              'date_start',
              'date_end',
              'resource_calendar_id',
              'state'
            ]
          ],
          kwargs: {
            order: "date_start desc"
          }
        }
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }
      setContracts(response.data.result);
      
      // Fetch employee data for all contracts
      await fetchEmployees(response.data.result);
    } catch (err: any) {
      setError('Failed to fetch contracts. ' + (err.message || ''));
    } finally {
      setLoading(false);
    }
  };

  const fetchEmployees = async (contractsData: Contract[]) => {
    try {
      // Get unique employee IDs
      const employeeIds = [...new Set(contractsData.map(contract => 
        Array.isArray(contract.employee_id) ? contract.employee_id[0] : contract.employee_id
      ).filter(id => id))];

      if (employeeIds.length === 0) return;

      const response = await axiosInstance.post('/web/dataset/call_kw/hr.employee', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.employee',
          method: 'search_read',
          args: [
            [['id', 'in', employeeIds]],
            ['id', 'name', 'image_1920']
          ],
          kwargs: {}
        }
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      // Create a map of employee data
      const employeeMap: { [key: number]: Employee } = {};
      response.data.result.forEach((employee: Employee) => {
        employeeMap[employee.id] = employee;
      });
      setEmployees(employeeMap);
    } catch (err: any) {
      console.error('Failed to fetch employees:', err);
    }
  };

  const formatDate = (dateString: string) => {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric'
    });
  };

  const getStatusColor = (state: string) => {
    switch (state) {
      case 'draft':
        return 'bg-gray-100 text-gray-800';
      case 'open':
        return 'bg-green-100 text-green-800';
      case 'close':
        return 'bg-red-100 text-red-800';
      case 'cancel':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const getStatusLabel = (state: string) => {
    switch (state) {
      case 'draft':
        return 'Draft';
      case 'open':
        return 'Active';
      case 'close':
        return 'Closed';
      case 'cancel':
        return 'Cancelled';
      default:
        return 'New';
    }
  };

  const handleEdit = (contract: Contract) => {
    setSelectedContractId(contract.id);
    setIsContractFormOpen(true);
  };

  const handleDelete = async (contractId: number) => {
    if (!window.confirm('Are you sure you want to delete this contract?')) {
      return;
    }

    try {
      const response = await axiosInstance.post('/web/dataset/call_kw/hr.contract', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.contract',
          method: 'unlink',
          args: [[contractId]],
          kwargs: {}
        }
      });

      if (response.data.error) {
        throw new Error(response.data.error.message);
      }

      toast.success('Contract deleted successfully!');
      fetchContracts(); // Refresh the list
    } catch (err: any) {
      toast.error('Failed to delete contract: ' + (err.message || ''));
    }
  };

  const handleContractCreated = () => {
    fetchContracts();
  };

  const handleContractUpdated = () => {
    fetchContracts();
  };

  const handleCloseContractForm = () => {
    setIsContractFormOpen(false);
    setSelectedContractId(null);
  };

  if (loading) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Loading contracts...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6 bg-gray-50 min-h-screen">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex">
            <div className="flex-shrink-0">
              <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
              </svg>
            </div>
            <div className="ml-3">
              <h3 className="text-sm font-medium text-red-800">Error</h3>
              <div className="mt-2 text-sm text-red-700">{error}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-800">Contracts</h2>
        <button
          onClick={() => {
            setSelectedContractId(null);
            setIsContractFormOpen(true);
          }}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
        >
          Add Contract
        </button>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {contracts.map((contract) => {
          const employeeId = Array.isArray(contract.employee_id) ? contract.employee_id[0] : contract.employee_id;
          const employee = employees[employeeId];
          const employeeName = Array.isArray(contract.employee_id) ? contract.employee_id[1] : 'Unknown';
          const departmentName = Array.isArray(contract.department_id) ? contract.department_id[1] : 'Unknown';
          const jobName = Array.isArray(contract.job_id) ? contract.job_id[1] : 'Unknown';
          
          return (
            <div
              key={contract.id}
              className="relative rounded-xl shadow-sm border border-gray-200 flex flex-col hover:shadow-md transition-shadow duration-200 overflow-hidden cursor-pointer"
              style={{ minHeight: '120px' }}
              onClick={() => handleEdit(contract)}
            >
              {/* Top half background */}
              <div className="absolute top-0 left-0 w-full h-1/2 rounded-t-xl bg-blue-50"></div>

              {/* Content within the card */}
              <div className="relative p-5 z-10 flex-grow flex flex-col justify-between">
                {/* Contract Name and Options */}
                <div className="flex items-center justify-between mb-2">
                  <span className="text-lg font-semibold text-gray-800" title={contract.name}>
                    {contract.name}
                  </span>
                  <button 
                    className="text-gray-400 hover:text-gray-600 focus:outline-none"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEdit(contract);
                    }}
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M6.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM12.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0ZM18.75 12a.75.75 0 1 1-1.5 0 .75.75 0 0 1 1.5 0Z" />
                    </svg>
                  </button>
                </div>

                {/* Employee Info */}
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden">
                    {employee?.image_1920 ? (
                      <img
                        src={`data:image/png;base64,${employee.image_1920}`}
                        alt={employeeName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-sm font-medium text-gray-600">
                        {employeeName?.charAt(0) || 'E'}
                      </span>
                    )}
                  </div>
                  <span className="font-medium text-gray-900">{employeeName}</span>
                </div>

                {/* Department and Role */}
                <div className="mb-3">
                  <div className="text-sm text-gray-600 mb-1">
                    <span className="font-medium">Department:</span> {departmentName}
                  </div>
                  <div className="text-sm text-gray-600">
                    <span className="font-medium">Role:</span> {jobName}
                  </div>
                </div>

                {/* Dates and Status */}
                <div className="flex flex-wrap items-center gap-2 mt-auto">
                  <div className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-full shadow-xs border border-gray-200 text-sm text-gray-700">
                    <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>{formatDate(contract.date_start)} - {formatDate(contract.date_end)}</span>
                  </div>
                  <div className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(contract.state)}`}>
                    {getStatusLabel(contract.state)}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Contract Form Modal */}
      <ContractForm
        isOpen={isContractFormOpen}
        onClose={handleCloseContractForm}
        contractId={selectedContractId}
        onContractCreated={handleContractCreated}
        onContractUpdated={handleContractUpdated}
      />
    </div>
  );
};

export default Contract;
