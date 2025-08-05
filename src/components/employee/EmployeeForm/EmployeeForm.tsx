import React, { useState, useEffect, useRef } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import CommonSelect from '../../common/CommnSelect/CommonSelect';
import Breadcrumb from '../../common/Breadcrumb/Breadcrumb';
import axiosInstance from '../../../services/axiosInstance';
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
  fetchStates,
  fetchEmployeeTags,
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
  // Personal Information
  gender: 'male' | 'female' | 'other' | '';
  marital: string;
  country_id: [number, string] | ''; // Replaces nationality
  birthday: string;
  // Private Address
  private_street: string;
  private_street2: string;
  private_city: string;
  private_zip: string;
  private_state_id: [number, string] | '';
  // Contact Information
  private_email: string;
  private_phone: string;
  bank_account_id: string;
  lang: string;
  km_home_work: number | string;
  // Emergency
  emergency_contact: string;
  emergency_phone: string;
  // Citizenship
  identification_id: string;
  ssnid: string;
  passport_id: string;
  place_of_birth: string;
  country_of_birth: [number, string] | '';
  // Family Status
  spouse_complete_name: string;
  spouse_birthdate: string;
  children: string;
  // Education
  certificate: string;
  study_field: string;
  study_school: string;
  // Work Permit
  visa_no: string;
  permit_no: string;
  visa_expire: string;
  work_permit_expiration_date: string;
  // HR Settings
  employee_type: string;
  pin: string;
  barcode: string;
  user_id: [number, string] | '';
  sg_residency_status: string;
  pr_start_date: string;
  // Singapore-specific fields
  cpf_account_number: string;
  nric_fin: string;
  cpf_contribution_option: string;
  category_ids: number[];
  image_1920?: string;
  has_work_permit?: string;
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
  // Personal Information
  gender: '',
  marital: '',
  country_id: '',
  birthday: '',
  // Private Address
  private_street: '',
  private_street2: '',
  private_city: '',
  private_zip: '',
  private_state_id: '',
  // Contact Information
  private_email: '',
  private_phone: '',
  bank_account_id: '',
  lang: '',
  km_home_work: '',
  // Emergency
  emergency_contact: '',
  emergency_phone: '',
  // Citizenship
  identification_id: '',
  ssnid: '',
  passport_id: '',
  place_of_birth: '',
  country_of_birth: '',
  // Family Status
  spouse_complete_name: '',
  spouse_birthdate: '',
  children: '',
  // Education
  certificate: '',
  study_field: '',
  study_school: '',
  // Work Permit
  visa_no: '',
  permit_no: '',
  visa_expire: '',
  work_permit_expiration_date: '',
  // HR Settings
  employee_type: '',
  pin: '',
  barcode: '',
  user_id: '',
  sg_residency_status: '',
  pr_start_date: '',
  // Singapore-specific fields
  cpf_account_number: '',
  nric_fin: '',
  cpf_contribution_option: '',
  category_ids: [],
  has_work_permit: '',
};

const EmployeeForm: React.FC<EmployeeFormProps> = ({ isOpen, onClose, employeeId, onEmployeeCreated, onEmployeeUpdated }) => {
  const [form, setForm] = useState<EmployeeFormState>(initialFormState);
  const [activeTab, setActiveTab] = useState('workInformation');
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [workPermitFileName, setWorkPermitFileName] = useState('');
  const [existingWorkPermitDoc, setExistingWorkPermitDoc] = useState<string | null>(null);
  const [dropdownOptions, setDropdownOptions] = useState<any>({
    departments: [], jobs: [], managers: [], coaches: [], workLocations: [], addresses: [], calendars: [], companies: [], users: [], citizenshipCountries: [], tags: [], states: [],
  });
  const workPermitFileInputRef = useRef<HTMLInputElement>(null);
  const [validationErrors, setValidationErrors] = useState<{[key: string]: string}>({});
  const [scrollToField, setScrollToField] = useState<string | null>(null);
  const [addressManuallySelected, setAddressManuallySelected] = useState(false);
  
  // Refs for scrolling to fields
  const nameRef = useRef<HTMLInputElement>(null);
  const birthdayRef = useRef<HTMLInputElement>(null);
  const genderRef = useRef<HTMLSelectElement>(null);
  const countryIdRef = useRef<HTMLDivElement>(null);
  const cpfAccountNumberRef = useRef<HTMLInputElement>(null);
  const sgResidencyStatusRef = useRef<HTMLDivElement>(null);
  const prStartDateRef = useRef<HTMLInputElement>(null);
  const cpfContributionOptionRef = useRef<HTMLSelectElement>(null);
  const employeeTypeRef = useRef<HTMLSelectElement>(null);
  const badgeIdRef = useRef<HTMLDivElement>(null);


  useEffect(() => {
    if (isOpen) {
      // Clear validation errors when form opens
      setValidationErrors({});
      
      // Reset form to initial state when opening for new employee
      if (!employeeId) {
        setForm(initialFormState);
        setWorkPermitFileName('');
        setExistingWorkPermitDoc(null);
        setActiveTab('workInformation');
        setAddressManuallySelected(false);
      }
      
      const fetchAllData = async () => {
        setLoading(true);
      try {
        const [departments, jobs, managers, workLocations, addresses, calendars, companies, users, countries, tags, states] = await Promise.all([
          fetchDepartments(), fetchJobs(), fetchManagers(), fetchWorkLocations(), fetchAddresses(), fetchCalendars(), fetchCompanies(), fetchUsers(), fetchCountries(), fetchEmployeeTags(), fetchStates(),
        ]);
        setDropdownOptions({ departments, jobs, managers, coaches: managers, workLocations, addresses, calendars, companies, users, citizenshipCountries: countries, tags, states });

        if (employeeId) {
          const employeeData = await fetchEmployeeById(employeeId);
          setForm(prev => ({ ...prev, ...employeeData }));

          if (employeeData.has_work_permit) {
            setExistingWorkPermitDoc(employeeData.has_work_permit);
            setWorkPermitFileName('work_permit_document.pdf');
          }

          // Set default CPF contribution option for existing SPR employees
          if (employeeData.sg_residency_status === 'spr' && !employeeData.cpf_contribution_option) {
            setForm(prev => ({ ...prev, cpf_contribution_option: 'G/G' }));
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

  // Auto-set default CPF contribution option when user selects SPR
  useEffect(() => {
    if (form.sg_residency_status === 'spr' && !form.cpf_contribution_option) {
      setForm(prev => ({ ...prev, cpf_contribution_option: 'G/G' }));
    }
  }, [form.sg_residency_status]);

  // Auto-populate Work Address when Work Location is selected
  useEffect(() => {
    if (form.work_location_id && dropdownOptions.workLocations.length > 0 && !addressManuallySelected) {
      const selectedWorkLocation = dropdownOptions.workLocations.find(
        (location: any) => (Array.isArray(form.work_location_id) ? form.work_location_id[0] : form.work_location_id) === location.id
      );
      
      if (selectedWorkLocation && selectedWorkLocation.address_id && selectedWorkLocation.address_id[0]) {
        // Find the corresponding address in the addresses list
        const correspondingAddress = dropdownOptions.addresses.find(
          (address: any) => address.id === selectedWorkLocation.address_id[0]
        );
        
        if (correspondingAddress) {
          setForm(prev => ({ 
            ...prev, 
            address_id: [correspondingAddress.id, correspondingAddress.name] 
          }));
        }
      }
    } else if (!form.work_location_id) {
      // Clear Work Address when Work Location is cleared
      setForm(prev => ({ 
        ...prev, 
        address_id: '' 
      }));
      setAddressManuallySelected(false);
    }
  }, [form.work_location_id, dropdownOptions.workLocations, dropdownOptions.addresses, addressManuallySelected]);

  // Reset form when employeeId changes (switching between new and edit modes)
  useEffect(() => {
    if (isOpen && !employeeId) {
      setForm(initialFormState);
      setWorkPermitFileName('');
      setExistingWorkPermitDoc(null);
      setActiveTab('workInformation');
      setValidationErrors({});
      setScrollToField(null);
      setAddressManuallySelected(false);
    }
  }, [employeeId, isOpen]);

  // Handle scrolling to field with error
  useEffect(() => {
    if (scrollToField) {
      const scrollToElement = () => {
        let targetRef: React.RefObject<any> | null = null;
        
        switch (scrollToField) {
          case 'name':
            targetRef = nameRef;
            break;
          case 'birthday':
            targetRef = birthdayRef;
            break;
          case 'gender':
            targetRef = genderRef;
            break;
          case 'country_id':
            targetRef = countryIdRef;
            break;
          case 'cpf_account_number':
            targetRef = cpfAccountNumberRef;
            break;
          case 'sg_residency_status':
            targetRef = sgResidencyStatusRef;
            break;
          case 'pr_start_date':
            targetRef = prStartDateRef;
            break;
          case 'cpf_contribution_option':
            targetRef = cpfContributionOptionRef;
            break;
          case 'employee_type':
            targetRef = employeeTypeRef;
            break;
          case 'barcode':
            targetRef = badgeIdRef;
            break;
        }
        
        if (targetRef?.current) {
          targetRef.current.scrollIntoView({
            behavior: 'smooth',
            block: 'center'
          });
          
          // Focus the field if it's an input
          if (targetRef.current.focus) {
            targetRef.current.focus();
          }
          
          // Add a subtle shake animation to draw attention
          targetRef.current.style.animation = 'shake 0.5s ease-in-out';
          setTimeout(() => {
            if (targetRef?.current) {
              targetRef.current.style.animation = '';
            }
          }, 500);
        }
      };
      
      // Small delay to ensure the DOM is updated
      setTimeout(scrollToElement, 100);
    }
  }, [scrollToField]);

  const handleInputChange = (key: string, value: any) => {
    setForm(prev => ({ ...prev, [key]: value }));
    
    // Track when address is manually selected
    if (key === 'address_id' && value) {
      setAddressManuallySelected(true);
    }
    
    // Clear validation error for this field when user starts typing
    if (validationErrors[key]) {
      setValidationErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[key];
        return newErrors;
      });
    }
  };

  const handleGenerateBadgeId = () => {
    try {
      // Generate a random barcode following the Odoo pattern: '041' + 9 random digits
      const randomDigits = Array.from({ length: 9 }, () => Math.floor(Math.random() * 10)).join('');
      const generatedBadgeId = '041' + randomDigits;
      
      setForm(prev => ({ ...prev, barcode: generatedBadgeId }));
      toast.success('Badge ID generated successfully!');
    } catch (error: any) {
      console.error('Failed to generate badge ID:', error);
      toast.error('Failed to generate Badge ID');
    }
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
        setForm(prev => ({ ...prev, has_work_permit: base64String }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteWorkPermit = () => {
    setWorkPermitFileName('');
    setForm(prev => ({ ...prev, has_work_permit: '' }));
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

  const validatePersonalInformation = () => {
    const errors: {[key: string]: string} = {};

    // Birthday validation
    if (!form.birthday) {
      errors.birthday = 'Birthday is required';
    } else {
      const birthday = new Date(form.birthday);
      const today = new Date();
      if (birthday > today) {
        errors.birthday = 'Birthday cannot be in the future';
      }
    }

    // Gender validation
    if (!form.gender) {
      errors.gender = 'Gender is required';
    }

    // Nationality validation
    if (!form.country_id) {
      errors.country_id = 'Nationality is required';
    }

    // Singapore-specific validations
    const singaporeCountry = dropdownOptions.citizenshipCountries?.find((c: any) => c.name.toLowerCase().includes('singapore'));
    const isSingapore = singaporeCountry && form.country_id && (Array.isArray(form.country_id) ? form.country_id[0] : form.country_id) == singaporeCountry.id;

    if (isSingapore) {
      // CPF Account Number validation for Singapore
      if (!form.cpf_account_number) {
        errors.cpf_account_number = 'CPF Account Number is required for Singapore nationals';
      } else if (!/^[A-Za-z0-9]{9}$/.test(form.cpf_account_number.replace(/\s/g, ''))) {
        errors.cpf_account_number = 'CPF Account Number must be 9 characters (letters and numbers)';
      }

      // Singapore Residency Status validation
      if (!form.sg_residency_status) {
        errors.sg_residency_status = 'Singapore Residency Status is required';
      }
 
      // PR Granted Date validation for SPR
      if (form.sg_residency_status === 'spr' && !form.pr_start_date) {
        errors.pr_start_date = 'PR Granted Date is required for Singapore Permanent Residents';
      } else if (form.sg_residency_status === 'spr' && form.pr_start_date) {
        const prDate = new Date(form.pr_start_date);
        const today = new Date();
        if (prDate > today) {
          errors.pr_start_date = 'PR Granted Date cannot be in the future';
        }
      }

      // SPR Contribution Option validation for SPR
      if (form.sg_residency_status === 'spr' && !form.cpf_contribution_option) {
        errors.cpf_contribution_option = 'SPR Contribution Option is required for Singapore Permanent Residents';
      }
    }

    setValidationErrors(errors);
    
    // If there are errors, scroll to the first one
    if (Object.keys(errors).length > 0) {
      const firstErrorField = Object.keys(errors)[0];
      setScrollToField(firstErrorField);
    }
    
    return Object.keys(errors).length === 0;
  };

  const validateHRSettings = () => {
    const errors: {[key: string]: string} = {};

    // Employee Type validation
    if (!form.employee_type) {
      errors.employee_type = 'Employee Type is required';
    }

    // Badge ID validation
    if (!form.barcode) {
      errors.barcode = 'Badge ID is required. Please generate one.';
    }

    setValidationErrors(errors);
    
    // If there are errors, scroll to the first one
    if (Object.keys(errors).length > 0) {
      const firstErrorField = Object.keys(errors)[0];
      setScrollToField(firstErrorField);
    }
    
    return Object.keys(errors).length === 0;
  };

  const validateWorkInformation = () => {
    const errors: {[key: string]: string} = {};

    // Work Location validation
    if (!form.work_location_id) {
      errors.work_location_id = 'Work Location is required';
    }

    // Time Off Approver validation
    if (!form.leave_manager_id) {
      errors.leave_manager_id = 'Time Off Approver is required';
    }

    // Attendance Approver validation
    if (!form.attendance_manager_id) {
      errors.attendance_manager_id = 'Attendance Approver is required';
    }

    // Working Hours validation
    if (!form.resource_calendar_id) {
      errors.resource_calendar_id = 'Working Hours is required';
    }

    setValidationErrors(errors);
    
    // If there are errors, scroll to the first one
    if (Object.keys(errors).length > 0) {
      const firstErrorField = Object.keys(errors)[0];
      setScrollToField(firstErrorField);
    }
    
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // Validate Personal Information tab
    if (!validatePersonalInformation()) {
      setActiveTab('personalInformation');
      // Small delay to ensure tab switch completes before scrolling
      setTimeout(() => {
        // The scroll will be handled by the validatePersonalInformation function
      }, 150);
      return;
    }

    // Validate Work Information tab
    if (!validateWorkInformation()) {
      setActiveTab('workInformation');
      // Small delay to ensure tab switch completes before scrolling
      setTimeout(() => {
        // The scroll will be handled by the validateWorkInformation function
      }, 150);
      return;
    }

    // Validate HR Settings tab
    if (!validateHRSettings()) {
      setActiveTab('hrSettings');
      // Small delay to ensure tab switch completes before scrolling
      setTimeout(() => {
        // The scroll will be handled by the validateHRSettings function
      }, 150);
      return;
    }

    setUploading(true);
    try {

      // Extract manager IDs for separate handling
      const leaveManagerId = form.leave_manager_id ? (Array.isArray(form.leave_manager_id) ? form.leave_manager_id[0] : form.leave_manager_id) : false;
      const attendanceManagerId = form.attendance_manager_id ? (Array.isArray(form.attendance_manager_id) ? form.attendance_manager_id[0] : form.attendance_manager_id) : false;

      const payload: any = {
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
        private_state_id: form.private_state_id ? (Array.isArray(form.private_state_id) ? form.private_state_id[0] : form.private_state_id) : false,
        // Handle date fields properly
        birthday: form.birthday || false,
        spouse_birthdate: form.spouse_birthdate || false,
        visa_expire: form.visa_expire || false,
        work_permit_expiration_date: form.work_permit_expiration_date || false,
        pr_start_date: form.pr_start_date || false,
        // Singapore-specific fields
        sg_residency_status: form.sg_residency_status || false,
        cpf_account_number: form.cpf_account_number || false,
        nric_fin: form.nric_fin || false,
        cpf_contribution_option: form.cpf_contribution_option || 'G/G',
        category_ids: [[6, 0, form.category_ids]],
      };

      // Remove manager assignments from main payload to handle them separately
      delete payload.leave_manager_id;
      delete payload.attendance_manager_id;

      // Remove empty string values that could cause database errors
      if (payload.name === '') payload.name = false;
      if (payload.work_email === '') payload.work_email = false;
      if (payload.work_phone === '') payload.work_phone = false;
      if (payload.mobile_phone === '') payload.mobile_phone = false;
      if (payload.private_street === '') payload.private_street = false;
      if (payload.private_street2 === '') payload.private_street2 = false;
      if (payload.private_city === '') payload.private_city = false;
      if (payload.private_zip === '') payload.private_zip = false;
      if (payload.private_email === '') payload.private_email = false;
      if (payload.private_phone === '') payload.private_phone = false;
      if (payload.bank_account_id === '') payload.bank_account_id = false;
      if (payload.lang === '') payload.lang = false;
      if (payload.km_home_work === '') payload.km_home_work = false;
      if (payload.emergency_contact === '') payload.emergency_contact = false;
      if (payload.emergency_phone === '') payload.emergency_phone = false;
      if (payload.identification_id === '') payload.identification_id = false;
      if (payload.ssnid === '') payload.ssnid = false;
      if (payload.passport_id === '') payload.passport_id = false;
      if (payload.place_of_birth === '') payload.place_of_birth = false;
      if (payload.spouse_complete_name === '') payload.spouse_complete_name = false;
      if (payload.children === '') payload.children = false;
      if (payload.certificate === '') payload.certificate = false;
      if (payload.study_field === '') payload.study_field = false;
      if (payload.study_school === '') payload.study_school = false;
      if (payload.visa_no === '') payload.visa_no = false;
      if (payload.permit_no === '') payload.permit_no = false;
      if (payload.employee_type === '') payload.employee_type = false;
      if (payload.pin === '') payload.pin = false;
      if (payload.barcode === '') delete payload.barcode; // Remove barcode field if empty to avoid unique constraint violation
      if (payload.sg_residency_status === '') payload.sg_residency_status = false;
      if (payload.cpf_account_number === '') payload.cpf_account_number = false;
      if (payload.nric_fin === '') payload.nric_fin = false;
      if (payload.cpf_contribution_option === '') payload.cpf_contribution_option = 'G/G';

      let createdEmployeeId: number | null = null;

      if (employeeId) {
        await updateEmployee(employeeId, payload);
        createdEmployeeId = employeeId;
        toast.success('Employee updated successfully!');
        onEmployeeUpdated();
      } else {
        const result = await createEmployee(payload);
        createdEmployeeId = result.id || result;
        toast.success('Employee created successfully!');
        onEmployeeCreated();
      }

      // Handle manager assignments in background to avoid user type conflicts
      if (createdEmployeeId) {
        const handleManagerAssignments = async () => {
          try {
            // Update leave manager if set
            if (leaveManagerId && leaveManagerId !== false) {
              await axiosInstance.post('/web/dataset/call_kw/hr.employee', {
                jsonrpc: '2.0',
                method: 'call',
                params: {
                  model: 'hr.employee',
                  method: 'write',
                  args: [[createdEmployeeId], { leave_manager_id: leaveManagerId }],
                  kwargs: {}
                }
              });
            }

            // Update attendance manager if set
            if (attendanceManagerId && attendanceManagerId !== false) {
              await axiosInstance.post('/web/dataset/call_kw/hr.employee', {
                jsonrpc: '2.0',
                method: 'call',
                params: {
                  model: 'hr.employee',
                  method: 'write',
                  args: [[createdEmployeeId], { attendance_manager_id: attendanceManagerId }],
                  kwargs: {}
                }
              });
            }
          } catch (managerError: any) {
            console.warn('Manager assignment failed:', managerError);
            // Don't show error to user, just log it
          }
        };

        // Execute manager assignments in background
        handleManagerAssignments();
      }

      onClose();
    } catch (error: any) {
      let errorMessage = 'Failed to save employee';
      
      // Handle specific Odoo validation errors
      if (error.response?.data?.error?.data?.message) {
        errorMessage = error.response.data.error.data.message;
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      // Special handling for barcode uniqueness error
      if (errorMessage.includes('Badge ID must be unique')) {
        errorMessage = 'Badge ID must be unique. Please enter a different Badge ID or leave it empty.';
      }
      
      toast.error(errorMessage);
    } finally {
      setUploading(false);
    }
  };

  const tabs = [
    { id: 'workInformation', label: 'Work Information' },
    { id: 'personalInformation', label: 'Personal Information' },
    { id: 'hrSettings', label: 'HR Settings' },
  ];

  const handleTabChange = (tabId: string) => {
    setActiveTab(tabId);
    // Clear validation errors when switching tabs
    setValidationErrors({});
  };

  const handleClose = () => {
    setValidationErrors({});
    setForm(initialFormState);
    setWorkPermitFileName('');
    setExistingWorkPermitDoc(null);
    setActiveTab('workInformation');
    setAddressManuallySelected(false);
    onClose();
  };

  if (!isOpen) return <></>;

  // Check if Singapore is selected as nationality
  const singaporeCountry = dropdownOptions.citizenshipCountries?.find((c: any) => c.name.toLowerCase().includes('singapore'));
  const isSingapore = singaporeCountry && form.country_id && (Array.isArray(form.country_id) ? form.country_id[0] : form.country_id) == singaporeCountry.id;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-transparent backdrop-blur-sm">
      <style jsx>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
      `}</style>
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden mx-4 my-4 sm:mx-8 sm:my-8">
        {/* Header */}
        <div className="flex items-center justify-between p-4 sm:p-6 border-b border-gray-200">
          <div className="flex items-center gap-4">
            <h2 className="text-lg sm:text-xl font-semibold text-gray-800">
              {employeeId ? 'Edit Employee' : 'New Employee'}
            </h2>
            {uploading && (
              <div className="flex items-center gap-2 text-sm text-blue-600">
                <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                <span>Uploading...</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <div className="hidden sm:flex items-center gap-2 text-sm text-gray-500">
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M8 9a3 3 0 100-6 3 3 0 000 6zM8 11a6 6 0 016 6H2a6 6 0 016-6z" />
                </svg>
                Contacts 0
              </span>
              <span className="flex items-center gap-1">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                  <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                Pay-slips 0
              </span>
            </div>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600 text-xl font-bold"
            >
              ×
            </button>
          </div>
        </div>

        {/* Breadcrumb */}
        <div className="px-4 sm:px-6 py-3 bg-gray-50 border-b border-gray-200">
          <Breadcrumb items={[
            { label: 'Employee', path: '/employees' },
            { label: employeeId ? 'Edit' : 'New' }
          ]} />
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-200px)]">
          {/* Basic Employee Details */}
          <div className="p-4 sm:p-6 border-b border-gray-200 relative">
            {/* Avatar positioned absolutely in the top-right corner */}
            <div className="absolute top-4 right-4 sm:top-6 sm:right-6 z-10">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center text-blue-700 text-2xl font-bold border border-blue-200 overflow-hidden relative">
                {form && form.image_1920 ? (
                  <img
                    src={`data:image/png;base64,${form.image_1920}`}
                    alt={form.name || 'Employee'}
                    className="w-full h-full object-cover rounded-full"
                  />
                ) : (
                  <span>{form && form.name ? form.name.charAt(0) : 'E'}</span>
                )}
                {/* Upload button overlay */}
                <label className="absolute bottom-0 right-0 bg-white rounded-full p-1 shadow cursor-pointer border border-gray-200 hover:bg-gray-100">
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (file) {
                        const reader = new FileReader();
                        reader.onloadend = () => {
                          const result = reader.result;
                          if (typeof result === 'string') {
                            const base64String = result.split(',')[1];
                            setForm(prev => ({ ...prev, image_1920: base64String }));
                          }
                        };
                        reader.readAsDataURL(file);
                      }
                    }}
                  />
                  <svg className="w-5 h-5 text-blue-600" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm0 2h12v10H4V5zm6 2a2 2 0 110 4 2 2 0 010-4z" />
                  </svg>
                </label>
              </div>
            </div>

            {/* First row: Name, Job Position, Department (with right padding for image) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center pr-20 sm:pr-24">
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Employee's Name</label>
                <input
                  ref={nameRef}
                  type="text"
                  value={form.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Enter"
                  required
                />
              </div>
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Job Position</label>
                <CommonSelect
                  fieldKey="job_id"
                  label="Job Position"
                  value={form.job_id}
                  options={dropdownOptions.jobs}
                  onChange={handleInputChange}
                />
              </div>
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <CommonSelect
                  fieldKey="department_id"
                  label="Department"
                  value={form.department_id}
                  options={dropdownOptions.departments}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {/* Second row: Company, Manager, Coach (with right padding for image) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pr-20 sm:pr-24">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Company</label>
                <CommonSelect
                  fieldKey="company_id"
                  label="Company"
                  value={form.company_id}
                  options={dropdownOptions.companies}
                  onChange={handleInputChange}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Manager</label>
                <CommonSelect
                  fieldKey="parent_id"
                  label="Manager"
                  value={form.parent_id}
                  options={dropdownOptions.managers}
                  onChange={handleInputChange}
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Coach ?</label>
                <CommonSelect
                  fieldKey="coach_id"
                  label="Coach"
                  value={form.coach_id}
                  options={dropdownOptions.coaches}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            {/* Third row: Tags (with right padding for image) */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-4 pr-20 sm:pr-24">
              <div className="col-span-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Tags</label>
                <CommonSelect
                  fieldKey="category_ids"
                  label="Tags"
                  value={form.category_ids && form.category_ids.length ? form.category_ids[0] : ''}
                  options={dropdownOptions.tags}
                  onChange={(key, val) => setForm(prev => ({ ...prev, [key]: val ? [val] : [] }))}
                />
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <nav className="flex space-x-4 sm:space-x-8 px-4 sm:px-6 overflow-x-auto">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleTabChange(tab.id)}
                  className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 whitespace-nowrap ${activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                >
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-4 sm:p-6">
                        {loading && <div className="absolute inset-0 bg-white bg-opacity-75 flex items-center justify-center z-50"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div></div>}
            {activeTab === 'workInformation' && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Work Information</h3>
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                  </svg>
                  {uploading && (
                    <div className="flex items-center gap-2 text-sm text-blue-600">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
                      <span>Uploading...</span>
                    </div>
                  )}
                </div>

                {/* Location Section */}
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                    </svg>
                    Location
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {/* <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Work Address
                        {form.work_location_id && form.address_id && (
                          <span className="ml-2 text-xs text-blue-600 font-normal">
                            (Auto-filled from Work Location)
                          </span>
                        )}
                      </label>
                      <CommonSelect
                        fieldKey="address_id"
                        label="Work Address"
                        value={form.address_id}
                        options={dropdownOptions.addresses}
                        onChange={handleInputChange}
                      />
                    </div> */}
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Work Location *</label>
                      <CommonSelect
                        fieldKey="work_location_id"
                        label="Work Location"
                        value={form.work_location_id}
                        options={dropdownOptions.workLocations}
                        onChange={handleInputChange}
                      />
                      {validationErrors.work_location_id && (
                        <p className="mt-1 text-sm text-red-600">{validationErrors.work_location_id}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Approvers Section */}
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                    </svg>
                    Approvers
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Time Off Approver *</label>
                      <CommonSelect
                        fieldKey="leave_manager_id"
                        label="Time Off Approver"
                        value={form.leave_manager_id}
                        options={dropdownOptions.users}
                        onChange={handleInputChange}
                      />
                      {validationErrors.leave_manager_id && (
                        <p className="mt-1 text-sm text-red-600">{validationErrors.leave_manager_id}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Attendance Approver *</label>
                      <CommonSelect
                        fieldKey="attendance_manager_id"
                        label="Attendance Approver"
                        value={form.attendance_manager_id}
                        options={dropdownOptions.users}
                        onChange={handleInputChange}
                      />
                      {validationErrors.attendance_manager_id && (
                        <p className="mt-1 text-sm text-red-600">{validationErrors.attendance_manager_id}</p>
                      )}
                    </div>
                  </div>
                </div>

                {/* Schedule Section */}
                <div className="space-y-4">
                  <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                    <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                      <path fillRule="evenodd" d="M6 2a1 1 0 00-1 1v1H4a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-1V3a1 1 0 10-2 0v1H7V3a1 1 0 00-1-1zm0 5a1 1 0 000 2h8a1 1 0 100-2H6z" clipRule="evenodd" />
                    </svg>
                    Schedule
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Working Hours *</label>
                      <CommonSelect
                        fieldKey="resource_calendar_id"
                        label="Working Hours"
                        value={form.resource_calendar_id}
                        options={dropdownOptions.calendars}
                        onChange={handleInputChange}
                      />
                      {validationErrors.resource_calendar_id && (
                        <p className="mt-1 text-sm text-red-600">{validationErrors.resource_calendar_id}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Timezone ?</label>
                      <div className="relative">
                        <input
                          type="text"
                          className="w-full border border-gray-300 rounded-md px-3 py-2 pr-8 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          placeholder="Enter"
                        />
                        <svg className="absolute right-2 top-2.5 w-4 h-4 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'personalInformation' && (
              <div className="space-y-6">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="text-lg font-semibold text-gray-800">Personal Information</h3>
                  <svg className="w-5 h-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
                    <path d="M10 6H8v4H4v2h4v4h2v-4h4v-2h-4V6zm9-1.5v14a1.5 1.5 0 01-1.5 1.5h-15A1.5 1.5 0 010 18.5v-14A1.5 1.5 0 011.5 3h15A1.5 1.5 0 0120 4.5z" />
                  </svg>
                </div>
                           
                {/* Birthday Field */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Birthday *</label>
                    <input
                      ref={birthdayRef}
                      type="date"
                      value={form.birthday || ''}
                      onChange={(e) => handleInputChange('birthday', e.target.value)}
                      className={`w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        validationErrors.birthday ? 'border-red-500' : 'border-gray-300'
                      }`}
                      required
                    />
                    {validationErrors.birthday && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.birthday}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Gender</label>
                    <select
                      ref={genderRef}
                      value={form.gender || ''}
                      onChange={(e) => handleInputChange('gender', e.target.value)}
                      className={`w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        validationErrors.gender ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Select Gender</option>
                      <option value="male">Male</option>
                      <option value="female">Female</option>
                      <option value="other">Other</option>
                    </select>
                    {validationErrors.gender && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.gender}</p>
                    )}
                  </div>
                </div>

                {/* Two Column Layout for Desktop */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  {/* Left Column */}
                  <div className="space-y-6">
                    {/* Private Address Section */}
                    <div className="space-y-4">
                      <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
                        </svg>
                        Private Address
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Street 1</label>
                          <input
                            type="text"
                            value={form.private_street || ''}
                            onChange={(e) => handleInputChange('private_street', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Street 2</label>
                          <input
                            type="text"
                            value={form.private_street2 || ''}
                            onChange={(e) => handleInputChange('private_street2', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                          <input
                            type="text"
                            value={form.private_city || ''}
                            onChange={(e) => handleInputChange('private_city', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                          <CommonSelect
                            fieldKey="private_state_id"
                            label="State"
                            value={form.private_state_id}
                            options={dropdownOptions.states}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Zip</label>
                          <input
                            type="text"
                            value={form.private_zip || ''}
                            onChange={(e) => handleInputChange('private_zip', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Contact Information Section */}
                    <div className="space-y-4">
                      <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M2.003 5.884L10 9.882l7.997-3.998A2 2 0 0016 4H4a2 2 0 00-1.997 1.884z" />
                          <path d="M18 8.118l-8 4-8-4V14a2 2 0 002 2h12a2 2 0 002-2V8.118z" />
                        </svg>
                        Contact Information
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                          <input
                            type="email"
                            value={form.private_email || ''}
                            onChange={(e) => handleInputChange('private_email', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                          <input
                            type="tel"
                            value={form.private_phone || ''}
                            onChange={(e) => handleInputChange('private_phone', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Bank Account Number</label>
                          <div className="relative">
                            <input
                              type="text"
                              value={form.bank_account_id || ''}
                              onChange={(e) => handleInputChange('bank_account_id', e.target.value)}
                              className="w-full border border-gray-300 rounded-md px-3 py-2 pr-8 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="Enter"
                            />
                            <svg className="absolute right-2 top-2.5 w-4 h-4 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                              <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                            </svg>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
                          <CommonSelect
                            fieldKey="lang"
                            label="Language"
                            value={form.lang}
                            options={dropdownOptions.languages || []}
                            onChange={handleInputChange}
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Home-Work Distance</label>
                          <input
                            type="text"
                            value={form.km_home_work || ''}
                            onChange={(e) => handleInputChange('km_home_work', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Emergency Section */}
                    <div className="space-y-4">
                      <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        Emergency
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Contact Name</label>
                          <input
                            type="text"
                            value={form.emergency_contact || ''}
                            onChange={(e) => handleInputChange('emergency_contact', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Contact Phone</label>
                          <input
                            type="tel"
                            value={form.emergency_phone || ''}
                            onChange={(e) => handleInputChange('emergency_phone', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Citizenship Section */}
                    <div className="space-y-4">
                      <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                        </svg>
                        Citizenship
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Nationality (Country)</label>
                          <div ref={countryIdRef} className={validationErrors.country_id ? 'border border-red-500 rounded-md' : ''}>
                            <CommonSelect
                              fieldKey="country_id"
                              label="Nationality (Country)"
                              value={form.country_id}
                              options={dropdownOptions.citizenshipCountries}
                              onChange={handleInputChange}
                            />
                          </div>
                          {validationErrors.country_id && (
                            <p className="mt-1 text-sm text-red-600">{validationErrors.country_id}</p>
                          )}
                        </div>
                        
                        {/* Singapore-specific fields */}
                        {isSingapore && (
                          <>
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">Singapore Residency Status</label>
                              <div ref={sgResidencyStatusRef} className={`flex items-center gap-6 mt-2 ${validationErrors.sg_residency_status ? 'border border-red-500 rounded-md p-2' : ''}`}>
                                <label className="flex items-center gap-2">
                                  <input
                                    type="radio"
                                    name="sg_residency_status"
                                    value="sc"
                                    checked={form.sg_residency_status === 'sc'}
                                    onChange={() => handleInputChange('sg_residency_status', 'sc')}
                                  />
                                  <span>Singapore Citizen (SC)</span>
                                </label>
                                <label className="flex items-center gap-2">
                                  <input
                                    type="radio"
                                    name="sg_residency_status"
                                    value="spr"
                                    checked={form.sg_residency_status === 'spr'}
                                    onChange={() => {
                                      handleInputChange('sg_residency_status', 'spr');
                                      // Set default CPF contribution option for SPR
                                      if (!form.cpf_contribution_option) {
                                        handleInputChange('cpf_contribution_option', 'G/G');
                                      }
                                    }}
                                  />
                                  <span>Singapore Permanent Resident (SPR)</span>
                                </label>
                              </div>
                              {validationErrors.sg_residency_status && (
                                <p className="mt-1 text-sm text-red-600">{validationErrors.sg_residency_status}</p>
                              )}
                            </div>
                            
                            {form.sg_residency_status === 'spr' && (
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">PR Granted Date</label>
                                <input
                                  ref={prStartDateRef}
                                  type="date"
                                  value={form.pr_start_date || ''}
                                  onChange={(e) => handleInputChange('pr_start_date', e.target.value)}
                                  className={`w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                    validationErrors.pr_start_date ? 'border-red-500' : 'border-gray-300'
                                  }`}
                                />
                                {validationErrors.pr_start_date && (
                                  <p className="mt-1 text-sm text-red-600">{validationErrors.pr_start_date}</p>
                                )}
                              </div>
                            )}
                            
                            <div>
                              <label className="block text-sm font-medium text-gray-700 mb-1">CPF Account Number</label>
                              <input
                                ref={cpfAccountNumberRef}
                                type="text"
                                value={form.cpf_account_number || ''}
                                onChange={(e) => handleInputChange('cpf_account_number', e.target.value)}
                                className={`w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                  validationErrors.cpf_account_number ? 'border-red-500' : 'border-gray-300'
                                }`}
                                placeholder="Enter CPF Account Number"
                              />
                              {validationErrors.cpf_account_number && (
                                <p className="mt-1 text-sm text-red-600">{validationErrors.cpf_account_number}</p>
                              )}
                            </div>
                            
                            {form.sg_residency_status === 'spr' && (
                              <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">SPR Contribution Option</label>
                                <select
                                  ref={cpfContributionOptionRef}
                                  value={form.cpf_contribution_option || 'G/G'}
                                  onChange={(e) => handleInputChange('cpf_contribution_option', e.target.value)}
                                  className={`w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                                    validationErrors.cpf_contribution_option ? 'border-red-500' : 'border-gray-300'
                                  }`}
                                >
                                  <option value="G/G">Graduated/Graduated (Default)</option>
                                  <option value="F/G">Full Employer/Graduated Employee</option>
                                </select>
                                {validationErrors.cpf_contribution_option && (
                                  <p className="mt-1 text-sm text-red-600">{validationErrors.cpf_contribution_option}</p>
                                )}
                              </div>
                            )}
                          </>
                        )}
                        
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Identification No</label>
                          <input
                            type="text"
                            value={form.identification_id || ''}
                            onChange={(e) => handleInputChange('identification_id', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">SSN No</label>
                          <input
                            type="text"
                            value={form.ssnid || ''}
                            onChange={(e) => handleInputChange('ssnid', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Passport No</label>
                          <input
                            type="text"
                            value={form.passport_id || ''}
                            onChange={(e) => handleInputChange('passport_id', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Place of Birth</label>
                          <input
                            type="text"
                            value={form.place_of_birth || ''}
                            onChange={(e) => handleInputChange('place_of_birth', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Country of Birth</label>
                          <CommonSelect
                            fieldKey="country_of_birth"
                            label="Country of Birth"
                            value={form.country_of_birth}
                            options={dropdownOptions.citizenshipCountries}
                            onChange={handleInputChange}
                          />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column */}
                  <div className="space-y-6">
                    {/* Family Status Section */}
                    <div className="space-y-4">
                      <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M13 6a3 3 0 11-6 0 3 3 0 016 0zM18 8a2 2 0 11-4 0 2 2 0 014 0zM14 15a4 4 0 00-8 0v3h8v-3z" />
                        </svg>
                        Family Status
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Marital Status</label>
                          <select
                            value={form.marital || ''}
                            onChange={(e) => handleInputChange('marital', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          >
                            <option value="">Select Status</option>
                            <option value="single">Single</option>
                            <option value="married">Married</option>
                            <option value="divorced">Divorced</option>
                            <option value="widowed">Widowed</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Spouse Complete Name</label>
                          <input
                            type="text"
                            value={form.spouse_complete_name || ''}
                            onChange={(e) => handleInputChange('spouse_complete_name', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Spouse Birthdate</label>
                          <input
                            type="date"
                            value={form.spouse_birthdate || ''}
                            onChange={(e) => handleInputChange('spouse_birthdate', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">No. of Dependent Children</label>
                          <input
                            type="number"
                            value={form.children || ''}
                            onChange={(e) => handleInputChange('children', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Education Section */}
                    <div className="space-y-4">
                      <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path d="M10.394 2.08a1 1 0 00-.788 0l-7 3a1 1 0 000 1.84L5.25 8.051a.999.999 0 01.356-.257l4-1.714a1 1 0 11.788 1.838l-2.727 1.17 1.94.831a1 1 0 00.788 0l7-3a1 1 0 000-1.838l-7-3zM3.31 9.397L5 10.12v4.102a8.969 8.969 0 00-1.05-.174 1 1 0 01-.89-.89 11.115 11.115 0 01.25-3.762zM9.3 16.573A9.026 9.026 0 007 14.935v-3.957l1.818.78a3 3 0 002.364 0l5.508-2.361a11.026 11.026 0 01.25 3.762 1 1 0 01-.89.89 8.968 8.968 0 00-5.35 2.524 1 1 0 01-1.4 0zM6 18a1 1 0 001-1v-2.065a8.935 8.935 0 00-2-.712V17a1 1 0 001 1z" />
                        </svg>
                        Education
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Certificate Level</label>
                          <input
                            type="text"
                            value={form.certificate || ''}
                            onChange={(e) => handleInputChange('certificate', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Field of Study</label>
                          <input
                            type="text"
                            value={form.study_field || ''}
                            onChange={(e) => handleInputChange('study_field', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">School</label>
                          <input
                            type="text"
                            value={form.study_school || ''}
                            onChange={(e) => handleInputChange('study_school', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                      </div>
                    </div>

                    {/* Work Permit Section */}
                    <div className="space-y-4">
                      <h4 className="flex items-center gap-2 text-md font-medium text-gray-700">
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                          <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                        </svg>
                        Work Permit
                      </h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Visa</label>
                          <input
                            type="text"
                            value={form.visa_no || ''}
                            onChange={(e) => handleInputChange('visa_no', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Work Permit</label>
                          <input
                            type="text"
                            value={form.permit_no || ''}
                            onChange={(e) => handleInputChange('permit_no', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="Enter"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Visa Expiration Date</label>
                          <input
                            type="date"
                            value={form.visa_expire || ''}
                            onChange={(e) => handleInputChange('visa_expire', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">Work Permit Expiration Date</label>
                          <input
                            type="date"
                            value={form.work_permit_expiration_date || ''}
                            onChange={(e) => handleInputChange('work_permit_expiration_date', e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div className="md:col-span-2">
                          <label className="block text-sm font-medium text-gray-700 mb-1">Work Permit Doc.</label>
                          <input
                            type="file"
                            ref={workPermitFileInputRef}
                            style={{ display: 'none' }}
                            onChange={handleWorkPermitFileChange}
                            accept="application/pdf,image/*"
                          />
                          
                          {/* Show existing file or upload area */}
                          {existingWorkPermitDoc || workPermitFileName ? (
                            <div className="border border-gray-300 rounded-md p-4">
                              <div className="flex items-center justify-between">
                                <div className="flex items-center gap-3">
                                  <svg className="w-8 h-8 text-blue-500" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z" clipRule="evenodd" />
                                  </svg>
                                  <div>
                                    <p className="text-sm font-medium text-gray-900">{workPermitFileName}</p>
                                    <p className="text-xs text-gray-500">Document uploaded</p>
                                  </div>
                                </div>
                                <div className="flex items-center gap-2">
                                  {existingWorkPermitDoc && (
                                    <button
                                      type="button"
                                      onClick={handleDownloadWorkPermit}
                                      className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-md transition-colors"
                                      title="Download"
                                    >
                                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                      </svg>
                                    </button>
                                  )}
                                  <button
                                    type="button"
                                    onClick={handleWorkPermitUploadClick}
                                    className="p-2 text-green-600 hover:text-green-800 hover:bg-green-50 rounded-md transition-colors"
                                    title="Edit"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                                    </svg>
                                  </button>
                                  <button
                                    type="button"
                                    onClick={handleDeleteWorkPermit}
                                    className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors"
                                    title="Delete"
                                  >
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                  </button>
                                </div>
                              </div>
                            </div>
                          ) : (
                            <div
                              className="border-2 border-dashed border-gray-300 rounded-md p-4 text-center cursor-pointer hover:border-blue-400 hover:bg-blue-50 transition-colors"
                              onClick={handleWorkPermitUploadClick}
                            >
                              <svg className="mx-auto h-8 w-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                              </svg>
                              <p className="mt-2 text-sm text-gray-600">Upload Your File</p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
            {activeTab === 'hrSettings' && (
              <div className="space-y-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">HR Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Employee Type *</label>
                    <select
                      ref={employeeTypeRef}
                      value={form.employee_type || ''}
                      onChange={(e) => handleInputChange('employee_type', e.target.value)}
                      className={`w-full border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                        validationErrors.employee_type ? 'border-red-500' : 'border-gray-300'
                      }`}
                    >
                      <option value="">Select Type</option>
                      <option value="employee">Employee</option>
                      <option value="student">Student</option>
                      <option value="trainee">Trainee</option>
                      <option value="contractor">Contractor</option>
                    </select>
                    {validationErrors.employee_type && (
                      <p className="mt-1 text-sm text-red-600">{validationErrors.employee_type}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">PIN</label>
                    <input
                      type="text"
                      value={form.pin || ''}
                      onChange={(e) => handleInputChange('pin', e.target.value)}
                      className="w-full border border-gray-300 rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter PIN"
                    />
                  </div>
                  <div ref={badgeIdRef}>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Badge ID *</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={form.barcode || ''}
                        onChange={(e) => handleInputChange('barcode', e.target.value)}
                        className={`flex-1 border rounded-md px-3 py-2 focus:ring-2 focus:ring-blue-800 focus:border-blue-800 ${
                          validationErrors.barcode ? 'border-red-500' : 'border-gray-300'
                        }`}
                        placeholder="Enter Badge ID"
                        readOnly
                      />
                      {!form.barcode && (
                        <button
                          type="button"
                          onClick={handleGenerateBadgeId}
                          className="px-4 py-2 bg-blue-800 text-white rounded-md hover:bg-blue-800 focus:ring-2 focus:ring-blue-800 focus:ring-offset-2 transition-colors"
                        >
                          Generate
                        </button>
                      )}
                    </div>
                    {validationErrors.barcode && (
                      <p className="text-xs text-red-600 mt-1">{validationErrors.barcode}</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-4 p-4 sm:p-6 border-t border-gray-200 bg-gray-50">
            <button
              type="button"
              onClick={handleClose}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:ring-2 focus:ring-blue-800 focus:ring-offset-2"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={uploading}
              className="px-6 py-2 bg-blue-800 text-white rounded-md hover:bg-blue-800 focus:ring-2 focus:ring-blue-800 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {uploading ? 'Saving...' : (employeeId ? 'Update Employee' : 'Create Employee')}
            </button>
          </div>
        </form>
      </div>
      <ToastContainer position="top-right" />
    </div>
  );
};

export default EmployeeForm;
