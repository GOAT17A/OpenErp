export interface Employee {
  id: string;
  name: string;
  employeeId: string;
  avatar: string;
  department: string;
  position: string;
  contractRef: string;
  startDate: string;
  endDate: string;
  contractType: string;
  schedule: string;
  status: 'Running' | 'Pending' | 'Inactive';
}

export interface CPFEmployeeData {
  employeeName: string;
  employeeId: string;
  employeeContribution: number;
  employerContribution: number;
  total: number;
  avatar: string;
}

export interface CPFMonthlyData {
  month: string;
  employeeContribution: number;
  employerContribution: number;
  total: number;
}

export interface CPFConfiguration {
  ageMin: number;
  ageMax: number;
  wageMin: number;
  wageMax: number;
  employerPercentage: number;
  employeePercentage: number;
  status: 'Active' | 'Inactive';
}

class DataService {
  private employees: Employee[] = [
    {
      id: '1',
      name: 'Abigail Peterson',
      employeeId: 'Abi_123',
      avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=50&h=50&dpr=2',
      department: 'Management',
      position: 'Experienced Developer',
      contractRef: 'Toni Jimenez',
      startDate: '07/01/2025',
      endDate: '12/01/2025',
      contractType: 'Permanent',
      schedule: 'Sta. 40 hr/Week',
      status: 'Running'
    }
  ];

  private cpfEmployeeData: CPFEmployeeData[] = [
    { employeeName: 'Abigail Peterson', employeeId: 'Abi_123', employeeContribution: 17, employerContribution: 17, total: 20, avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=50&h=50&dpr=2' },
    { employeeName: 'Abigail Peterson', employeeId: 'Abi_123', employeeContribution: 50, employerContribution: 50, total: 17, avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=50&h=50&dpr=2' },
    { employeeName: 'Abigail Peterson', employeeId: 'Abi_123', employeeContribution: 500, employerContribution: 500, total: 11.5, avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=50&h=50&dpr=2' },
    { employeeName: 'Abigail Peterson', employeeId: 'Abi_123', employeeContribution: 50, employerContribution: 50, total: 7.5, avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=50&h=50&dpr=2' },
    { employeeName: 'Abigail Peterson', employeeId: 'Abi_123', employeeContribution: 50, employerContribution: 50, total: 5, avatar: 'https://images.pexels.com/photos/774909/pexels-photo-774909.jpeg?auto=compress&cs=tinysrgb&w=50&h=50&dpr=2' }
  ];

  private cpfMonthlyData: CPFMonthlyData[] = [
    { month: 'January', employeeContribution: 750, employerContribution: 17, total: 20 },
    { month: 'February', employeeContribution: 50, employerContribution: 50, total: 17 },
    { month: 'March', employeeContribution: 65, employerContribution: 500, total: 11.5 },
    { month: 'April', employeeContribution: 70, employerContribution: 50, total: 7.5 },
    { month: 'May', employeeContribution: 120, employerContribution: 50, total: 5 },
    { month: 'June', employeeContribution: 120, employerContribution: 50, total: 5 },
    { month: 'July', employeeContribution: 120, employerContribution: 50, total: 5 },
    { month: 'August', employeeContribution: 120, employerContribution: 50, total: 5 },
    { month: 'September', employeeContribution: 120, employerContribution: 50, total: 5 },
    { month: 'October', employeeContribution: 120, employerContribution: 50, total: 5 },
    { month: 'November', employeeContribution: 120, employerContribution: 50, total: 5 },
    { month: 'December', employeeContribution: 120, employerContribution: 50, total: 5 }
  ];

  private cpfConfigurations: CPFConfiguration[] = [
    { ageMin: 0, ageMax: 55, wageMin: 50, wageMax: 750, employerPercentage: 17, employeePercentage: 20, status: 'Active' },
    { ageMin: 56, ageMax: 60, wageMin: 50, wageMax: 500, employerPercentage: 15.5, employeePercentage: 17, status: 'Active' },
    { ageMin: 61, ageMax: 65, wageMin: 500, wageMax: 750, employerPercentage: 12.5, employeePercentage: 11.5, status: 'Active' },
    { ageMin: 66, ageMax: 70, wageMin: 50, wageMax: 750, employerPercentage: 9, employeePercentage: 7.5, status: 'Active' },
    { ageMin: 71, ageMax: 120, wageMin: 50, wageMax: 500, employerPercentage: 7.5, employeePercentage: 5, status: 'Active' }
  ];

  async getEmployees(): Promise<Employee[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return this.employees;
  }

  async getCPFEmployeeData(): Promise<CPFEmployeeData[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return this.cpfEmployeeData;
  }

  async getCPFMonthlyData(): Promise<CPFMonthlyData[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return this.cpfMonthlyData;
  }

  async getCPFConfigurations(): Promise<CPFConfiguration[]> {
    await new Promise(resolve => setTimeout(resolve, 500));
    return this.cpfConfigurations;
  }
}

export const dataService = new DataService();