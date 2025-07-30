import React, { useEffect, useState } from 'react';
import CommonSelect from '../CommonSelect';
import axiosInstance from '../../../Service/api/axios';

const employeeTypeOptions = [
  { id: 'employee', name: 'Employee' },
  { id: 'student', name: 'Student' },
  { id: 'trainee', name: 'Trainee' },
  { id: 'other', name: 'Other' },
];

const HRSettingsTab = ({ editedEmployee, onChange, employeeId }) => {
  const [users, setUsers] = useState([]);
  const [loadingBadge, setLoadingBadge] = useState(false);
  const [badgeError, setBadgeError] = useState(null);

  useEffect(() => {
    // Fetch users for Related User dropdown
    const fetchUsers = async () => {
      try {
        const response = await axiosInstance.post('/web/dataset/call_kw/res.users', {
          jsonrpc: '2.0',
          method: 'call',
          params: {
            model: 'res.users',
            method: 'search_read',
            args: [],
            kwargs: { fields: ['id', 'name'] },
          },
        });
        if (response.data && response.data.result) {
          setUsers(response.data.result);
        }
      } catch (err) {
        setUsers([]);
      }
    };
    fetchUsers();
  }, []);

  // Fetch badge ID (barcode) and employee_type on mount or when employeeId changes
  useEffect(() => {
    const fetchBadgeAndType = async () => {
      if (!employeeId) return;
      try {
        const res = await axiosInstance.post('/web/dataset/call_kw/hr.employee', {
          jsonrpc: '2.0',
          method: 'call',
          params: {
            model: 'hr.employee',
            method: 'read',
            args: [[employeeId]],
            kwargs: { fields: ['barcode', 'employee_type'] },
          },
        });
        if (res.data && res.data.result && res.data.result[0]) {
          onChange('barcode', res.data.result[0].barcode);
          onChange('employee_type', res.data.result[0].employee_type);
        }
      } catch (err) {
        // Optionally handle error
      }
    };
    fetchBadgeAndType();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employeeId]);

  const handleGenerateBadge = async () => {
    setLoadingBadge(true);
    setBadgeError(null);
    try {
      // Call Odoo API to generate badge (barcode)
      const response = await axiosInstance.post('/web/dataset/call_kw/hr.employee', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.employee',
          method: 'generate_random_barcode',
          args: [[employeeId]],
          kwargs: {},
        },
      });
      // Debug: check raw response
      if (!response || !response.data) {
        setBadgeError('No response from server.');
        return;
      }
      if (response.data.error) {
        setBadgeError(response.data.error.message || 'Failed to generate badge.');
        return;
      }
      // Fetch updated employee to get new barcode
      const readRes = await axiosInstance.post('/web/dataset/call_kw/hr.employee', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.employee',
          method: 'read',
          args: [[employeeId]],
          kwargs: { fields: ['barcode'] },
        },
      });
      if (readRes.data && readRes.data.result && readRes.data.result[0]) {
        onChange('barcode', readRes.data.result[0].barcode);
      } else {
        setBadgeError('Badge generated, but failed to fetch new badge ID.');
      }
    } catch (err) {
      setBadgeError(err.message || 'Error generating badge');
    } finally {
      setLoadingBadge(false);
    }
  };

  return (
    <section className="flex flex-col gap-6">
      <h2 className="text-xl font-semibold text-blue-700 mb-2">HR Settings</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 text-slate-700">
        <div>
          <label className="font-medium block mb-1 text-gray-500 text-sm">Employee Type</label>
          <CommonSelect
            fieldKey="employee_type"
            label="Employee Type"
            value={editedEmployee.employee_type}
            options={employeeTypeOptions}
            onChange={onChange}
          />
        </div>
        <div>
          <label className="font-medium block mb-1 text-gray-500 text-sm">Related User</label>
          <CommonSelect
            fieldKey="user_id"
            label="Related User"
            value={editedEmployee.user_id}
            options={users}
            onChange={onChange}
          />
        </div>
        <div>
          <label className="font-medium block mb-1 text-gray-500 text-sm">PIN Code</label>
          <input
            type="text"
            value={editedEmployee.pin || ''}
            onChange={e => onChange('pin', e.target.value)}
            className="border border-gray-300 p-2 rounded w-full focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all duration-150 bg-white text-base"
          />
        </div>
        <div className="md:col-span-1">
          <label className="font-medium block mb-1 text-gray-500 text-sm">Badge ID</label>
          <input
            type="text"
            value={editedEmployee.barcode || ''}
            readOnly
            className="border border-gray-300 p-2 rounded w-full bg-gray-100 text-base"
          />
        </div>
        {!editedEmployee.barcode && (
          <div className="md:col-span-1 flex items-end">
            <button
              type="button"
              onClick={handleGenerateBadge}
              disabled={loadingBadge}
              className="px-4 py-2 bg-blue-600 text-white rounded font-semibold shadow-sm hover:bg-blue-700 transition-all duration-150 text-base disabled:opacity-50"
            >
              {loadingBadge ? 'Generating...' : 'Generate Badge'}
            </button>
          </div>
        )}
        {badgeError && <p className="text-red-600 text-sm mt-1">{badgeError}</p>}
      </div>
    </section>
  );
};

export default HRSettingsTab; 