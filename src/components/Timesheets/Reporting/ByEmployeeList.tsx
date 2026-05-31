import React, { useEffect, useState } from 'react';
import { fetchTimesheetsAnalysisReport } from '../../../services/timesheetsApiServices';
import Table, { TableColumn } from '../../common/Table/Table';
import PivotTable from './PivotTable';
import { List, Table as TableIcon } from 'lucide-react';

interface TimesheetAnalysisEntry {
  date: string;
  employee: string;
  project: string;
  task: string;
  time_spent: string;
}

const ByEmployeeList: React.FC = () => {
  const [timesheets, setTimesheets] = useState<TimesheetAnalysisEntry[]>([]);
  const [view, setView] = useState<'list' | 'pivot'>('pivot');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 80;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchReport();
  }, []);

  const fetchReport = async () => {
    setLoading(true);
    try {
      const rawData = await fetchTimesheetsAnalysisReport();
      const transformed: TimesheetAnalysisEntry[] = (rawData || []).map((item: any) => ({
        date: item.date,
        employee: Array.isArray(item.employee_id) ? item.employee_id[1] : '',
        project: Array.isArray(item.project_id) ? item.project_id[1] : '',
        task: Array.isArray(item.task_id) ? item.task_id[1] : '',
        description: item.name,
        time_spent: item.unit_amount ? item.unit_amount.toFixed(2) : '0.00',
      }));
      setTimesheets(transformed);
    } catch (err) {
      setError('Failed to load report');
    } finally {
      setLoading(false);
    }
  };

  const columns: TableColumn<TimesheetAnalysisEntry>[] = [
    { key: 'date', title: 'Date', sortable: true },
    { key: 'employee', title: 'Employee', sortable: true },
    { key: 'project', title: 'Project', sortable: true },
    { key: 'task', title: 'Task', sortable: true },
    { key: 'time_spent', title: 'Time Spent', sortable: true },
  ];

  if (loading) {
    return (
      <div className="timesheet-loading">
        <div className="spinner" />
        <span>Loading Timesheet Report...</span>
      </div>
    );
  }

  // Pagination logic
  const totalPages = Math.ceil(timesheets.length / pageSize);
  const paginatedData = timesheets.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-bold">Timesheets by Employee</h2>
        {/* View Switcher */}
        <div className="flex gap-2">
          <button
            className={`w-10 h-10 flex items-center justify-center rounded border ${
              view === 'list'
                ? 'border-purple-600 bg-white'
                : 'border-gray-200 bg-gray-100'
            } text-gray-700`}
            onClick={() => setView('list')}
            title="List View"
          >
            <List className="w-5 h-5" />
          </button>
          <button
            className={`w-10 h-10 flex items-center justify-center rounded border ${
              view === 'pivot'
                ? 'border-purple-600 bg-white'
                : 'border-gray-200 bg-gray-100'
            } text-gray-700`}
            onClick={() => setView('pivot')}
            title="Pivot View"
          >
            <TableIcon className="w-5 h-5" />
          </button>
        </div>
      </div>
      {error ? (
        <div className="text-red-500">{error}</div>
      ) : (
        <>
          {view === 'list' ? (
            <>
              <Table
                columns={columns}
                data={paginatedData}
                rowKey={(row) => `${row.date}-${row.employee}-${row.project}-${row.task}-${row.time_spent}`}
              />
              <div className="flex justify-end items-center mt-6 gap-3">
                <button
                  className="w-14 h-7 flex items-center justify-center rounded-full border border-sky-400 bg-white text-sky-700 text-xs font-semibold shadow-sm hover:bg-sky-50 hover:border-sky-600 transition disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-200"
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  aria-label="Previous Page"
                >
                  Prev
                </button>
                <span className="mx-1 px-2 py-1 bg-white rounded-full text-sky-800 font-semibold border border-sky-200 text-xs shadow-sm">
                  {currentPage} / {totalPages}
                </span>
                <button
                  className="w-14 h-7 flex items-center justify-center rounded-full border border-sky-400 bg-white text-sky-700 text-xs font-semibold shadow-sm hover:bg-sky-50 hover:border-sky-600 transition disabled:bg-gray-100 disabled:text-gray-400 disabled:border-gray-200"
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  aria-label="Next Page"
                >
                  Next
                </button>
              </div>
            </>
          ) : (
            <PivotTable data={timesheets} />
          )}
        </>
      )}
    </div>
  );
};

export default ByEmployeeList;
