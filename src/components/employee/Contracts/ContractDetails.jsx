import React, { useEffect, useState } from 'react';
import axiosInstance from '../../../../Service/api/axios';
import CommonSelect from '../../CommonSelect';

const ContractDetails = ({ params }) => {
  const contractId = Number(params.id);
  const [contract, setContract] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('main');
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [editFields, setEditFields] = useState({ date_start: '', date_end: '', schedule_pay: '', resource_calendar_id: '', state: '', wage: '' });
  const [schedulePayOptions, setSchedulePayOptions] = useState([]);
  const [calendarOptions, setCalendarOptions] = useState([]);
  const [stateOptions, setStateOptions] = useState([]);

  useEffect(() => {
    const fetchContract = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch contract details
        const response = await axiosInstance.post('/web/dataset/call_kw/hr.contract', {
          jsonrpc: '2.0',
          method: 'call',
          params: {
            model: 'hr.contract',
            method: 'read',
            args: [[contractId]],
            kwargs: {
              fields: [
                'id',
                'name',
                'employee_id',
                'state',
                'date_start',
                'date_end',
                'wage',
                'schedule_pay',
                'resource_calendar_id',
              ],
            },
          },
        });
        if (response.data.error) {
          throw new Error(response.data.error.message);
        }
        const contractData = response.data.result && response.data.result[0];
        console.log('Contract data:', contractData); // Debug log
        
        // If we have an employee_id, try to fetch the employee details
        if (contractData && contractData.employee_id) {
          try {
            const employeeResponse = await axiosInstance.post('/web/dataset/call_kw/hr.employee', {
              jsonrpc: '2.0',
              method: 'call',
              params: {
                model: 'hr.employee',
                method: 'read',
                args: [[contractData.employee_id[0] || contractData.employee_id]],
                kwargs: {
                  fields: ['id', 'name'],
                },
              },
            });
            if (employeeResponse.data.result && employeeResponse.data.result[0]) {
              const employeeData = employeeResponse.data.result[0];
              contractData.employee_id = [employeeData.id, employeeData.name];
            }
          } catch (employeeErr) {
            console.log('Could not fetch employee details:', employeeErr);
          }
        }
        
        setContract(contractData);
        setEditFields(prev => ({
          ...prev,
          date_start: contractData?.date_start || '',
          date_end: contractData?.date_end || '',
          schedule_pay: contractData?.schedule_pay || '',
          resource_calendar_id: contractData?.resource_calendar_id || '',
          state: contractData?.state || prev.state || '',
          wage: contractData?.wage || '',
        }));
      } catch (err) {
        setError('Failed to fetch contract details. ' + (err.message || ''));
      } finally {
        setLoading(false);
      }
    };
    fetchContract();
  }, [contractId]);
 
  useEffect(() => {
    if (stateOptions.length > 0 && !editFields.state) {
      setEditFields(prev => ({ ...prev, state: stateOptions[0].id }));
    }
  }, [stateOptions]);

  useEffect(() => {
    // Fetch schedule_pay options (selection field)
    const fetchSchedulePayOptions = async () => {
      try {
        const res = await axiosInstance.post('/web/dataset/call_kw/hr.contract', {
          jsonrpc: '2.0',
          method: 'call',
          params: {
            model: 'hr.contract',
            method: 'fields_get',
            args: [],
            kwargs: { attributes: ['selection'] },
          },
        });
        if (res.data && res.data.result && res.data.result.schedule_pay && res.data.result.schedule_pay.selection) {
          setSchedulePayOptions(res.data.result.schedule_pay.selection.map(([id, name]) => ({ id, name })));
        }
      } catch (err) {
        setSchedulePayOptions([]);
      }
    };
    fetchSchedulePayOptions();
  }, []);

  useEffect(() => {
    // Fetch working schedule options (resource.calendar)
    const fetchCalendars = async () => {
      try {
        const res = await axiosInstance.post('/web/dataset/call_kw/resource.calendar', {
          jsonrpc: '2.0',
          method: 'call',
          params: {
            model: 'resource.calendar',
            method: 'search_read',
            args: [],
            kwargs: { fields: ['id', 'name'] },
          },
        });
        if (res.data && res.data.result) {
          setCalendarOptions(res.data.result);
        }
      } catch (err) {
        setCalendarOptions([]);
      }
    };
    fetchCalendars();
  }, []);

  useEffect(() => {
    // Fetch state options (selection field)
    const fetchStateOptions = async () => {
      try {
        const res = await axiosInstance.post('/web/dataset/call_kw/hr.contract', {
          jsonrpc: '2.0',
          method: 'call',
          params: {
            model: 'hr.contract',
            method: 'fields_get',
            args: ['state'],
            kwargs: { attributes: ['selection'] },
          },
        });
        if (res.data && res.data.result && res.data.result.state && res.data.result.state.selection) {
          setStateOptions(res.data.result.state.selection.map(([id, name]) => ({ id, name })));
        }
      } catch (err) {
        setStateOptions([]);
      }
    };
    fetchStateOptions();
  }, []);

  const handleFieldChange = (field, value) => {
    setEditFields((prev) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    setSaving(true);
    setSaveError(null);
    setSuccess(false);
    try {
      const response = await axiosInstance.post('/web/dataset/call_kw/hr.contract', {
        jsonrpc: '2.0',
        method: 'call',
        params: {
          model: 'hr.contract',
          method: 'write',
          args: [
            [contractId],
            {
              date_start: editFields.date_start,
              date_end: editFields.date_end,
              schedule_pay: editFields.schedule_pay,
              resource_calendar_id: Array.isArray(editFields.resource_calendar_id) ? editFields.resource_calendar_id[0] : editFields.resource_calendar_id,
              state: editFields.state,
              wage: editFields.wage,
            },
          ],
          kwargs: {},
        },
      });
      if (response.data.error) {
        throw new Error(response.data.error.message);
      }
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setSaveError('Failed to save changes. ' + (err.message || ''));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="flex justify-center items-center h-40 text-slate-500 text-lg">Loading contract details...</div>;
  if (error) return <div className="flex justify-center items-center h-40 text-red-500 text-lg">{error}</div>;
  if (!contract) return <div className="p-6 text-slate-500">No contract found.</div>;

  return (
    <div className="flex justify-center items-center bg-slate-100 mt-10 mb-10">
      <div className="bg-white rounded-2xl shadow-lg border border-slate-100 max-w-3xl w-full p-10 flex flex-col gap-8">
        <div className="flex items-center gap-4 mb-2">
          <div className="flex items-center justify-center w-16 h-16 rounded-full bg-blue-100 text-blue-700 text-2xl font-bold">
            {contract.name ? contract.name[0] : '?'}
          </div>
          <div>
            <h2 className="text-3xl font-bold text-slate-800 mb-1">{contract.name}</h2>
            <div className="text-slate-500 text-base">Contract</div>
          </div>
        </div>
        <div className="border-b border-slate-200 mb-4">
          <nav className="flex gap-8">
            <button
              className={`pb-2 text-base font-medium transition-colors border-b-2 ${activeTab === 'main' ? 'border-blue-600 text-blue-700' : 'border-transparent text-slate-500 hover:text-blue-700'}`}
              onClick={() => setActiveTab('main')}
            >
              Contract Information
            </button>
          </nav>
        </div>
        {activeTab === 'main' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="flex flex-col gap-4">
              <div>
                <span className="block text-slate-500 text-sm mb-1">Employee</span>
                <span className="font-medium text-slate-700 text-lg">
                  {(() => {
                    if (!contract.employee_id) return 'No employee assigned';
                    if (Array.isArray(contract.employee_id)) {
                      return contract.employee_id[1] || contract.employee_id[0] || 'Unknown Employee';
                    }
                    if (typeof contract.employee_id === 'object' && contract.employee_id.name) {
                      return contract.employee_id.name;
                    }
                    return contract.employee_id.toString() || 'Unknown Employee';
                  })()}
                </span>
              </div>
              <div>
                <span className="block text-slate-500 text-sm mb-1">Contract Start Date</span>
                <input
                  type="date"
                  name="date_start"
                  value={editFields.date_start}
                  onChange={e => handleFieldChange('date_start', e.target.value)}
                  className="w-full border border-slate-200 rounded px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
              <div>
                <span className="block text-slate-500 text-sm mb-1">Contract End Date</span>
                <input
                  type="date"
                  name="date_end"
                  value={editFields.date_end}
                  onChange={e => handleFieldChange('date_end', e.target.value)}
                  className="w-full border border-slate-200 rounded px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-200"
                />
              </div>
              <div>
                <span className="block text-slate-500 text-sm mb-1">Working Schedule</span>
                <CommonSelect
                  fieldKey="resource_calendar_id"
                  label="Working Schedule"
                  value={editFields.resource_calendar_id}
                  options={calendarOptions}
                  onChange={handleFieldChange}
                  hideNoneOption={true}
                />
              </div>
            </div>
            <div className="flex flex-col gap-4">
              <div>
                <span className="block text-slate-500 text-sm mb-1">State</span>
                <CommonSelect
                  fieldKey="state"
                  label="State"
                  value={editFields.state}
                  options={stateOptions}
                  onChange={handleFieldChange}
                />
              </div>
              <div>
                <span className="block text-slate-500 text-sm mb-1">Basic Salary</span>
                <input
                  type="number"
                  name="wage"
                  value={editFields.wage}
                  onChange={e => handleFieldChange('wage', e.target.value)}
                  className="w-full border border-slate-200 rounded px-3 py-2 text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-200"
                  min="0"
                  step="0.01"
                />
              </div>
              <div>
                <span className="block text-slate-500 text-sm mb-1">Scheduled Pay</span>
                <CommonSelect
                  fieldKey="schedule_pay"
                  label="Scheduled Pay"
                  value={editFields.schedule_pay}
                  options={schedulePayOptions}
                  onChange={handleFieldChange}
                />
              </div>
            </div>
          </div>
        )}
        <div className="flex justify-end mt-6">
          <button
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg transition-colors disabled:opacity-60"
            onClick={handleSave}
            disabled={saving}
          >
            {saving ? 'Saving...' : 'Save Changes'}
          </button>
        </div>
        {saveError && <div className="text-red-500 text-sm mt-2">{saveError}</div>}
        {success && <div className="text-green-600 text-sm mt-2">Changes saved successfully!</div>}
        <div className="text-slate-400 text-xs mt-2">Contract ID: {contract.id}</div>
      </div>
    </div>
  );
};

export default ContractDetails; 