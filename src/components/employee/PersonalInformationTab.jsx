import React, { useEffect, useState } from 'react';
import CommonSelect from '../CommonSelect';
import axiosInstance from '../../../Service/api/axios';

const genderOptions = [
  { id: 'male', name: 'Male' },
  { id: 'female', name: 'Female' },
  { id: 'other', name: 'Other' },
];
const maritalOptions = [
  { id: 'single', name: 'Single' },
  { id: 'married', name: 'Married' },
  { id: 'widower', name: 'Widower' },
  { id: 'divorced', name: 'Divorced' },
  { id: 'other', name: 'Other' },
];
const employeeTypeOptions = [
  { id: 'employee', name: 'Employee' },
  { id: 'student', name: 'Student' },
  { id: 'trainee', name: 'Trainee' },
  { id: 'other', name: 'Other' },
];
const SINGAPORE_ID = 197;

const residencyOptions = [
  { id: 'sc', name: 'Singapore Citizen (SC)' },
  { id: 'spr', name: 'Singapore Permanent Resident (SPR)' },
];

const PersonalInformationTab = ({ employeeId, editedEmployee, onChange }) => {
  const [countries, setCountries] = useState([]);

  useEffect(() => {
    // Fetch country options (Many2one: res.country)
    const fetchCountries = async () => {
      try {
        const response = await axiosInstance.post('/web/dataset/call_kw/res.country', {
          jsonrpc: '2.0',
          method: 'call',
          params: {
            model: 'res.country',
            method: 'search_read',
            args: [],
            kwargs: { fields: ['id', 'name'] },
          },
        });
        if (response.data && response.data.result) {
          setCountries(response.data.result);
        }
      } catch (err) {
        setCountries([]);
      }
    };
    fetchCountries();
  }, []);

  // Helper to get country id from value (Many2one)
  const getCountryId = () => {
    if (Array.isArray(editedEmployee.country_id) && editedEmployee.country_id.length === 2) {
      return editedEmployee.country_id[0];
    }
    return null;
  };
  const countryId = getCountryId();
  const showResidency = countryId === SINGAPORE_ID;
  const showPRGranted = showResidency && editedEmployee.sg_residency_status === 'spr';

  return (
    <section className="flex flex-col gap-6">
      <h2 className="text-xl font-semibold text-blue-700 mb-2">Personal Information</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-5 text-slate-700">
        <div>
          <label className="font-medium block mb-1 text-gray-500 text-sm">Gender</label>
          <CommonSelect
            fieldKey="gender"
            label="Gender"
            value={editedEmployee.gender}
            options={genderOptions}
            onChange={onChange}
          />
        </div>
        <div>
          <label className="font-medium block mb-1 text-gray-500 text-sm">Marital Status</label>
          <CommonSelect
            fieldKey="marital"
            label="Marital Status"
            value={editedEmployee.marital}
            options={maritalOptions}
            onChange={onChange}
          />
        </div>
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
          <label className="font-medium block mb-1 text-gray-500 text-sm">Country</label>
          <CommonSelect
            fieldKey="country_id"
            label="Country"
            value={editedEmployee.country_id}
            options={countries}
            onChange={onChange}
          />
        </div>
        {/* Singapore Residency Status (radio) */}
        {showResidency && (
          <div className="md:col-span-2">
            <label className="font-medium block mb-1 text-gray-500 text-sm">Singapore Residency Status</label>
            <div className="flex gap-6">
              {residencyOptions.map(option => (
                <label key={option.id} className="inline-flex items-center gap-2 text-gray-700">
                  <input
                    type="radio"
                    name="sg_residency_status"
                    value={option.id}
                    checked={editedEmployee.sg_residency_status === option.id}
                    onChange={() => onChange('sg_residency_status', option.id)}
                    className="form-radio text-blue-600 focus:ring-blue-500"
                  />
                  <span>{option.name}</span>
                </label>
              ))}
            </div>
          </div>
        )}
        {/* PR Granted Date */}
        {showPRGranted && (
          <div className="md:col-span-2">
            <label className="font-medium block mb-1 text-gray-500 text-sm">PR Grant Date</label>
            <input
              type="date"
              value={editedEmployee.pr_start_date || ''}
              onChange={e => onChange('pr_start_date', e.target.value)}
              className="border border-gray-300 p-2 rounded w-full focus:ring-1 focus:ring-blue-400 focus:border-blue-400 transition-all duration-150 bg-white text-base"
            />
          </div>
        )}
        {/* Add more personal fields as needed */}
      </div>
    </section>
  );
};

export default PersonalInformationTab; 