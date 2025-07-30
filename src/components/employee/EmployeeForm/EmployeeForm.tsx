import React, { useState, useEffect, useRef } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import CommonSelect from '../../common/CommnSelect/CommonSelect';
import Breadcrumb from '../../common/Breadcrumb/Breadcrumb';
import {
  createEmployee,
  updateEmployee,
  fetchEmployeeById,
  fetchDepartments,
  fetchJobs,
  fetchManagers,
  fetchWorkLocations,
  fetchAddresses,
  fetchCalendars,
  fetchCompanies,
  fetchUsers,
  fetchCountries,
  fetchEmployeeTags,
  fetchResumeLineTypes,
  fetchResumeLines,
} from '../../../services/employeeApiService';

// Type definitions
interface EmployeeFormProps {
  isOpen: boolean;
  onClose: () => void;
  employeeId?: number | null;
  onEmployeeCreated: () => void;
  onEmployeeUpdated: () => void;
}

interface EmployeeFormState {
  name: string;
  job_id: [number, string] | '';
  department_id: [number, string] | '';
  parent_id: [number, string] | '';
  coach_id: [number, string] | '';
  work_email: string;
  work_phone: string;
  mobile_phone: string;
  work_location_id: [number, string] | '';
  address_id: [number, string] | '';
  resource_calendar_id: [number, string] | '';
  company_id: [number, string] | '';
  gender: 'male' | 'female' | 'other' | '';
  marital: string;
  country_id: [number, string] | ''; // Replaces nationality
  birthday: string;
  private_street: string;
  private_street2: string;
  private_city: string;
  private_zip: string;
  private_email: string;
  private_phone: string;
  bank_account_id: string;
  lang: string;
  km_home_work: number | string;
  category_ids: number[];
  image_1920?: string;
  work_permit?: string;
  work_permit_filename?: string;
  [key: string]: any; // For other dynamic properties
}

const initialFormState: EmployeeFormState = {
  name: '',
  job_id: '',
  department_id: '',
  parent_id: '',
  coach_id: '',
  work_email: '',
  work_phone: '',
  mobile_phone: '',
  work_location_id: '',
  address_id: '',
  resource_calendar_id: '',
  company_id: '',
  gender: '',
  marital: '',
  country_id: '',
  birthday: '',
  private_street: '',
  private_street2: '',
  private_city: '',
  private_zip: '',
  private_email: '',
  private_phone: '',
  bank_account_id: '',
  lang: '',
  km_home_work: '',
  category_ids: [],
  resume_line_ids: [],
  certificate: '',
  study_field: '',
  study_school: '',
  work_permit: '',
};

const EmployeeForm: React.FC<EmployeeFormProps> = ({ isOpen, onClose, employeeId, onEmployeeCreated, onEmployeeUpdated }) => {
  const [form, setForm] = useState<EmployeeFormState>(initialFormState);
  const [activeTab, setActiveTab] = useState('resume');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [resumeLines, setResumeLines] = useState<any[]>([]);
  const [workPermitFileName, setWorkPermitFileName] = useState('');
  const [existingWorkPermitDoc, setExistingWorkPermitDoc] = useState<string | null>(null);
  const [dropdownOptions, setDropdownOptions] = useState<any>({
    resumeLineTypes: [],
    departments: [], jobs: [], managers: [], coaches: [], workLocations: [], addresses: [], calendars: [], companies: [], users: [], citizenshipCountries: [], tags: [],
  });
  const workPermitFileInputRef = useRef<HTMLInputElement>(null);



  useEffect(() => {
    if (isOpen) {
      const fetchAllData = async () => {
        setLoading(true);
      try {
        const [departments, jobs, managers, workLocations, addresses, calendars, companies, users, countries, tags] = await Promise.all([
          fetchDepartments(), fetchJobs(), fetchManagers(), fetchWorkLocations(), fetchAddresses(), fetchCalendars(), fetchCompanies(), fetchUsers(), fetchCountries(), fetchEmployeeTags(),
        ]);
        const resumeLineTypes = await fetchResumeLineTypes();
        setDropdownOptions({ departments, jobs, managers, coaches: managers, workLocations, addresses, calendars, companies, users, citizenshipCountries: countries, tags, resumeLineTypes });

        if (employeeId) {
          const employeeData = await fetchEmployeeById(employeeId);
          setForm(prev => ({ ...prev, ...employeeData }));
          if (employeeData.resume_line_ids && employeeData.resume_line_ids.length > 0) {
            const lines = await fetchResumeLines(employeeData.resume_line_ids);
            setResumeLines(lines);
          }

          if (employeeData.work_permit) {
            setExistingWorkPermitDoc(employeeData.work_permit);
            setWorkPermitFileName('work_permit_document.pdf');
          }
        }
      } catch (error) {
        toast.error('Failed to load initial data.');
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

          fetchAllData();
    }
  }, [isOpen, employeeId]);

  const handleInputChange = (key: string, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }));
  };

  const handleResumeLineChange = (index: number, field: string, value: any) => {
    const updatedLines = [...resumeLines];
    const line = updatedLines[index];

    // The CommonSelect component returns the key and value, so we just need the value
    const finalValue = typeof value === 'object' && value !== null && value.hasOwnProperty(field) ? value[field] : value;

    updatedLines[index] = { ...line, [field]: finalValue };
    setResumeLines(updatedLines);
  };

  const addResumeLine = () => {
    // Use a temporary string ID for new lines for the key prop
    setResumeLines([...resumeLines, { id: `new_${Date.now()}`, name: '', date_start: '', date_end: '', line_type_id: '' }]);
  };

  const removeResumeLine = (id: number | string) => {
    setResumeLines(resumeLines.filter(line => line.id !== id));
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleWorkPermitUploadClick = () => {
    if (workPermitFileInputRef.current) {
      workPermitFileInputRef.current.click();
    }
  };

  const handleWorkPermitFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setWorkPermitFileName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = (reader.result as string).split(',')[1];
        setForm(prev => ({ ...prev, work_permit: base64String }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteWorkPermit = () => {
    setWorkPermitFileName('');
    setForm(prev => ({ ...prev, work_permit: '' }));
    setExistingWorkPermitDoc(null);
    if (workPermitFileInputRef.current) {
      workPermitFileInputRef.current.value = '';
    }
  };

  const handleDownloadWorkPermit = () => {
    if (existingWorkPermitDoc) {
      const link = document.createElement('a');
      link.href = `data:application/octet-stream;base64,${existingWorkPermitDoc}`;
      link.download = 'work_permit_document';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, fieldName: string, fileNameField: string) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result?.toString().split(',')[1] || '';
        setForm(prev => ({ ...prev, [fieldName]: base64String, [fileNameField]: file.name }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.birthday) {
      toast.error('Birthday is required.');
      setActiveTab('personalInformation');
      return;
    }

    setUploading(true);
    try {
      const odooCommands: any[] = [];
      const originalLineIds = employeeId ? (await fetchEmployeeById(employeeId)).resume_line_ids || [] : [];
      const currentLineIds = resumeLines.map(line => typeof line.id === 'number' ? line.id : null).filter(Boolean);

      // Lines to delete (present in original, not in current)
      originalLineIds.forEach((id: number) => {
        if (!currentLineIds.includes(id)) {
          odooCommands.push([2, id]); // Command to delete
        }
      });

      resumeLines.forEach(line => {
        const lineData = {
          name: line.name,
          date_start: line.date_start || null,
          date_end: line.date_end || null,
          line_type_id: line.line_type_id ? (Array.isArray(line.line_type_id) ? line.line_type_id[0] : line.line_type_id) : null,
        };

        if (typeof line.id === 'string' && line.id.startsWith('new_')) {
          // New line, create it
          odooCommands.push([0, 0, lineData]);
        } else {
          // Existing line, update it
          odooCommands.push([1, line.id, lineData]);
        }
      });

      const payload = {
        ...form,
        job_id: form.job_id ? (Array.isArray(form.job_id) ? form.job_id[0] : form.job_id) : false,
        department_id: form.department_id ? (Array.isArray(form.department_id) ? form.department_id[0] : form.department_id) : false,
        parent_id: form.parent_id ? (Array.isArray(form.parent_id) ? form.parent_id[0] : form.parent_id) : false,
        coach_id: form.coach_id ? (Array.isArray(form.coach_id) ? form.coach_id[0] : form.coach_id) : false,
        work_location_id: form.work_location_id ? (Array.isArray(form.work_location_id) ? form.work_location_id[0] : form.work_location_id) : false,
        address_id: form.address_id ? (Array.isArray(form.address_id) ? form.address_id[0] : form.address_id) : false,
        resource_calendar_id: form.resource_calendar_id ? (Array.isArray(form.resource_calendar_id) ? form.resource_calendar_id[0] : form.resource_calendar_id) : false,
        company_id: form.company_id ? (Array.isArray(form.company_id) ? form.company_id[0] : form.company_id) : (dropdownOptions.companies[0]?.id || false),
        country_id: form.country_id ? (Array.isArray(form.country_id) ? form.country_id[0] : form.country_id) : false,
        category_ids: [[6, 0, form.category_ids]],
        resume_line_ids: odooCommands,
      };

      if (employeeId) {
        await updateEmployee(employeeId, payload);
        toast.success('Employee updated successfully!');
        onEmployeeUpdated();
      } else {
        await createEmployee(payload);
        toast.success('Employee created successfully!');
        onEmployeeCreated();
      }
      onClose();
    } catch (error: any) {
      toast.error(error.message || 'Failed to save employee');
    } finally {
      setUploading(false);
    }
  };

  const tabs = [
    { id: 'resume', label: 'Resume' },
    { id: 'workInformation', label: 'Work Information' },
    { id: 'personalInformation', label: 'Personal Information' },
    { id: 'hrSettings', label: 'HR Settings' },
  ];

  if (!isOpen) return <></>;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-transparent backdrop-blur-sm">
      <ToastContainer />
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden mx-4 my-4 sm:mx-8 sm:my-8">
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-800">{employeeId ? 'Edit Employee' : 'New Employee'}</h2>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 text-xl font-bold">×</button>
        </div>

        <div className="px-4 sm:px-6 py-3 bg-gray-50 border-b border-gray-200">
          <Breadcrumb items={[{ label: 'Employee', path: '/employees' }, { label: employeeId ? 'Edit' : 'New' }]} />
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-200px)]">
          <div className="p-4 sm:p-6 border-b border-gray-200 relative">
            <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10">
                <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-2xl font-bold border border-blue-200 overflow-hidden relative">
                    {form.image_1920 ? (
                        <img src={`data:image/png;base64,${form.image_1920}`} alt={form.name || 'Employee'} className="w-full h-full object-cover" />
                    ) : (
                        <span>{form.name ? form.name.charAt(0) : 'E'}</span>
                    )}
                    <label className="absolute bottom-0 right-0 bg-white rounded-full p-1 shadow cursor-pointer border border-gray-200 hover:bg-gray-100">
                        <input type="file" accept="image/*" className="hidden" onChange={(e) => handleFileChange(e, 'image_1920', 'image_filename')} />
                        <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20"><path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm0 2h12v10H4V5zm0 2a2 2 0 110 4 2 2 0 010-4z" /></svg>
                    </label>
                </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center pr-20 sm:pr-24">
                <div className="col-span-1"><label className="block text-sm font-medium text-gray-700 mb-1">Employee's Name</label><input type="text" value={form.name || ''} onChange={(e) => handleInputChange('name', e.target.value)} className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500" placeholder="Enter" required /></div>
                <div className="col-span-1"><label className="block text-sm font-medium text-gray-700 mb-1">Job Position</label><CommonSelect fieldKey="job_id" value={form.job_id} options={dropdownOptions.jobs} onChange={handleInputChange} /></div>
                <div className="col-span-1"><label className="block text-sm font-medium text-gray-700 mb-1">Department</label><CommonSelect fieldKey="department_id" value={form.department_id} options={dropdownOptions.departments} onChange={handleInputChange} /></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pr-20 sm:pr-24">
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Company</label><CommonSelect fieldKey="company_id" value={form.company_id} options={dropdownOptions.companies} onChange={handleInputChange} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Manager</label><CommonSelect fieldKey="parent_id" value={form.parent_id} options={dropdownOptions.managers} onChange={handleInputChange} /></div>
                <div><label className="block text-sm font-medium text-gray-700 mb-1">Coach ?</label><CommonSelect fieldKey="coach_id" value={form.coach_id} options={dropdownOptions.coaches} onChange={handleInputChange} /></div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pr-20 sm:pr-24">
                <div className="col-span-1"><label className="block text-sm font-medium text-gray-700 mb-1">Tags</label><CommonSelect fieldKey="category_ids" value={form.category_ids} options={dropdownOptions.tags} onChange={(key: string, val: { id: number; name: string }[]) => setForm(prev => ({ ...prev, [key]: val ? val.map((v: {id: number; name: string}) => v.id) : [] }))} isMulti /></div>
            </div>
          </div>

          <div className="border-b border-gray-200"><nav className="flex space-x-4 sm:space-x-8 px-4 sm:px-6 overflow-x-auto">{tabs.map((tab) => (<button key={tab.id} type="button" onClick={() => setActiveTab(tab.id)} className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 whitespace-nowrap ${activeTab === tab.id ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'}`}>{tab.label}</button>))}</nav></div>

          <div className="p-4 sm:p-6">
                        {loading && <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>}
            {activeTab === 'resume' && (
              <div className="space-y-6">
                {/* Resume Lines Section */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Resume</h3>
                  <div className="space-y-4">
                    {resumeLines.map((line, index) => (
                      <div key={line.id} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end p-4 border rounded-md">
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Title</label>
                          <input
                            type="text"
                            value={line.name || ''}
                            onChange={(e) => handleResumeLineChange(index, 'name', e.target.value)}
                            className="border p-2 rounded w-full"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Type</label>
                          <CommonSelect
                            fieldKey="line_type_id"
                            value={line.line_type_id ? line.line_type_id[0] : ''}
                            options={dropdownOptions.resumeLineTypes}
                            onChange={(key, val) => handleResumeLineChange(index, key, val)}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Start Date</label>
                          <input
                            type="date"
                            value={line.date_start || ''}
                            onChange={(e) => handleResumeLineChange(index, 'date_start', e.target.value)}
                            className="border p-2 rounded w-full"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">End Date</label>
                          <input
                            type="date"
                            value={line.date_end || ''}
                            onChange={(e) => handleResumeLineChange(index, 'date_end', e.target.value)}
                            className="border p-2 rounded w-full"
                          />
                        </div>
                        <div className="flex justify-end">
                          <button
                            type="button"
                            onClick={() => removeResumeLine(line.id)}
                            className="text-red-500 hover:text-red-700 p-2"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={addResumeLine}
                    className="mt-4 px-4 py-2 text-sm bg-gray-200 hover:bg-gray-300 rounded-md"
                  >
                    Add a line
                  </button>
                </div>

                <hr className="my-6" />

                {/* Education Section */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Education</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Certificate Level</label>
                      <input type="text" name="certificate" value={form.certificate || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Field of Study</label>
                      <input type="text" name="study_field" value={form.study_field || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">School</label>
                      <input type="text" name="study_school" value={form.study_school || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                    </div>
                  </div>
                </div>

                <hr className="my-6" />

                {/* Work Permit Section */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-800 mb-4">Work Permit</h3>
                  <input
                    type="file"
                    ref={workPermitFileInputRef}
                    onChange={handleWorkPermitFileChange}
                    className="hidden"
                    accept=".pdf,.doc,.docx,.jpg,.png"
                  />
                  <div className="border border-dashed border-gray-300 p-6 rounded-md text-center">
                    {workPermitFileName || existingWorkPermitDoc ? (
                      <div className="flex flex-col items-center gap-4">
                        <p className="text-gray-700">{workPermitFileName || 'Work Permit Document'}</p>
                        <div className="flex gap-2">
                          {existingWorkPermitDoc && (
                            <button type="button" onClick={handleDownloadWorkPermit} className="text-sm bg-blue-500 text-white px-3 py-1 rounded">
                              Download
                            </button>
                          )}
                          <button type="button" onClick={handleDeleteWorkPermit} className="text-sm bg-red-500 text-white px-3 py-1 rounded">
                            Delete
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={handleWorkPermitUploadClick}
                        className="text-blue-600 hover:text-blue-800"
                      >
                        Upload Your File
                      </button>
                    )}
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'workInformation' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Work Mobile</label>
                    <input type="text" name="mobile_phone" value={form.mobile_phone || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Work Phone</label>
                    <input type="text" name="work_phone" value={form.work_phone || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Work Email</label>
                    <input type="email" name="work_email" value={form.work_email || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                    <CommonSelect fieldKey="company_id" value={form.company_id} options={dropdownOptions.companies} onChange={handleInputChange} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                    <CommonSelect fieldKey="department_id" value={form.department_id} options={dropdownOptions.departments} onChange={handleInputChange} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Job Position</label>
                    <CommonSelect fieldKey="job_id" value={form.job_id} options={dropdownOptions.jobs} onChange={handleInputChange} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Manager</label>
                    <CommonSelect fieldKey="parent_id" value={form.parent_id} options={dropdownOptions.managers} onChange={handleInputChange} />
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'personalInformation' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                    <CommonSelect fieldKey="address_id" value={form.address_id} options={dropdownOptions.addresses} onChange={handleInputChange} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                    <input type="email" name="private_email" value={form.private_email || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <input type="text" name="phone" value={form.phone || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Home-Work Distance</label>
                    <input type="number" name="km_home_work" value={form.km_home_work || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                  </div>
                   <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Marital Status</label>
                    <CommonSelect fieldKey="marital" value={form.marital} options={[{id: 'single', name: 'Single'}, {id: 'married', name: 'Married'}, {id: 'cohabitant', name: 'Legal Cohabitant'}, {id: 'widower', name: 'Widower'}, {id: 'divorced', name: 'Divorced'}]} onChange={handleInputChange} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Number of Children</label>
                    <input type="number" name="children" value={form.children || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                  </div>
                </div>

                <hr className="my-6" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                   <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Nationality</label>
                    <CommonSelect fieldKey="country_id" value={form.country_id} options={dropdownOptions.citizenshipCountries} onChange={handleInputChange} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                    <CommonSelect fieldKey="gender" value={form.gender} options={[{id: 'male', name: 'Male'}, {id: 'female', name: 'Female'}, {id: 'other', name: 'Other'}]} onChange={handleInputChange} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Date of Birth</label>
                    <input type="date" name="birthday" value={form.birthday || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Place of Birth</label>
                    <input type="text" name="place_of_birth" value={form.place_of_birth || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Country of Birth</label>
                    <CommonSelect fieldKey="country_of_birth" value={form.country_of_birth} options={dropdownOptions.citizenshipCountries} onChange={handleInputChange} />
                  </div>
                </div>

                <hr className="my-6" />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Visa No</label>
                    <input type="text" name="visa_no" value={form.visa_no || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Work Permit No</label>
                    <input type="text" name="permit_no" value={form.permit_no || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Visa Expire Date</label>
                    <input type="date" name="visa_expire" value={form.visa_expire || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'hrSettings' && (
              <div className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Related User</label>
                    <CommonSelect fieldKey="user_id" value={form.user_id} options={dropdownOptions.users} onChange={handleInputChange} />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Timesheet Cost</label>
                    <input type="number" name="timesheet_cost" value={form.timesheet_cost || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Fleet</label>
                    <input type="number" name="fleet_mobility_card" value={form.fleet_mobility_card || ''} onChange={handleTextChange} className="border p-2 rounded w-full" />
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-4 p-4 sm:p-6 bg-gray-50 border-t border-gray-200">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50">Cancel</button>
            <button type="submit" disabled={uploading} className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 disabled:opacity-50">{uploading ? 'Saving...' : 'Save'}</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmployeeForm;
