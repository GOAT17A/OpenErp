import React, { useState } from 'react';

interface PivotTableProps {
  data: any[];
  defaultGroupBy?: string;
}


// Helper to get month label (e.g. 'July 2025')
function getMonthLabel(dateStr: string) {
  const date = new Date(dateStr);
  return date.toLocaleString('default', { month: 'long', year: 'numeric' });
}


const GROUP_OPTIONS = [
  { key: 'employee', label: 'Employee' },
  { key: 'project', label: 'Project' },
 // { key: 'parent_task', label: 'Parent Task' },
  //{ key: 'task', label: 'Task' },
//  { key: 'department', label: 'Department' },
//  { key: 'manager', label: 'Manager' },
 
];

const PivotTable: React.FC<PivotTableProps> = ({ data, defaultGroupBy }) => {
  const [groupBy, setGroupBy] = useState(defaultGroupBy || 'employee');
  const [dateGroup, setDateGroup] = useState<'year'|'quarter'|'month'|'week'|'day'>('month');
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [dateSubmenuOpen, setDateSubmenuOpen] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Record<string, boolean>>({});
  // For nested expansion: key is employee|project
  const [expandedProjectRows, setExpandedProjectRows] = useState<Record<string, boolean>>({});


  // Helper to get date group label
  function getDateGroupLabel(dateStr: string) {
    const date = new Date(dateStr);
    switch (dateGroup) {
      case 'year':
        return date.getFullYear().toString();
      case 'quarter':
        return `Q${Math.floor(date.getMonth() / 3) + 1} ${date.getFullYear()}`;
      case 'month':
        return date.toLocaleString('default', { month: 'long', year: 'numeric' });
      case 'week': {
        // Get week number
        const firstDay = new Date(date.getFullYear(), 0, 1);
        const days = Math.floor((date.getTime() - firstDay.getTime()) / (24 * 60 * 60 * 1000));
        const week = Math.ceil((days + firstDay.getDay() + 1) / 7);
        return `W${week} ${date.getFullYear()}`;
      }
      case 'day':
        return date.toISOString().slice(0, 10);
      default:
        return '';
    }
  }

  // Get all unique columns (months, weeks, etc.)
  const colSet = new Set<string>();
  data.forEach(row => {
    if (row.date) {
      if (groupBy === 'date') {
        colSet.add(getDateGroupLabel(row.date));
      } else {
        colSet.add(getMonthLabel(row.date));
      }
    }
  });
  const columns = Array.from(colSet).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());

  // Group by selected field and column (month, week, etc.)
  const pivot: Record<string, Record<string, number>> = {};
  data.forEach(row => {
    const groupVal = row[groupBy] || 'Unknown';
    const col = row.date ? (groupBy === 'date' ? getDateGroupLabel(row.date) : getMonthLabel(row.date)) : 'Unknown';
    if (!pivot[groupVal]) pivot[groupVal] = {};
    if (!pivot[groupVal][col]) pivot[groupVal][col] = 0;
    pivot[groupVal][col] += parseFloat(row.time_spent || '0');
  });

  // Calculate totals
  const groupTotals: Record<string, number> = {};
  Object.entries(pivot).forEach(([groupVal, colObj]) => {
    groupTotals[groupVal] = columns.reduce((sum, c) => sum + (colObj[c] || 0), 0);
  });
  const colTotals: Record<string, number> = {};
  columns.forEach(c => {
    colTotals[c] = Object.values(pivot).reduce((sum, colObj) => sum + (colObj[c] || 0), 0);
  });
  const grandTotal = Object.values(groupTotals).reduce((a, b) => a + b, 0);

  return (
    <div className="relative">
      <table className="common-table table w-full border mt-4">
        <thead>
          <tr>
            <th className="border px-2 py-1 relative" style={{ minWidth: 180 }}>
              <div
                className="flex items-center gap-2 cursor-pointer select-none"
                onClick={() => setDropdownOpen((open) => !open)}
                style={{ userSelect: 'none' }}
              >
                <span className="font-bold">
                  {GROUP_OPTIONS.find(opt => opt.key === groupBy)?.label || 'Total'}
                </span>
                <span className="ml-1 text-xs text-gray-500">▼</span>
              </div>
              {dropdownOpen && (
                <div className="absolute left-0 top-full mt-1 bg-white border rounded shadow z-20 min-w-[220px]">
                  {GROUP_OPTIONS.map(opt => (
                    <div
                      key={opt.key}
                      className={`px-4 py-2 hover:bg-gray-100 cursor-pointer flex items-center justify-between ${groupBy === opt.key ? 'font-bold text-purple-700' : ''}`}
                      onMouseEnter={() => opt.key === 'date' && setDateSubmenuOpen(true)}
                      onMouseLeave={() => opt.key === 'date' && setDateSubmenuOpen(false)}
                      onClick={() => {
                        if (opt.key !== 'date') {
                          setGroupBy(opt.key);
                          setDropdownOpen(false);
                        }
                      }}
                    >
                      <span>{opt.label}</span>
                      {opt.key === 'date' && (
                        <span className="ml-2">▶</span>
                      )}
                      {/* Date submenu */}
                      {opt.key === 'date' && dateSubmenuOpen && (
                        <div className="absolute left-full top-0 mt-0 bg-white border rounded shadow z-30 min-w-[120px]">
                          {opt.submenu.map((sub) => (
                            <div
                              key={sub.key}
                              className={`px-4 py-2 hover:bg-gray-100 cursor-pointer ${dateGroup === sub.key ? 'font-bold text-purple-700' : ''}`}
                              onClick={() => {
                                setGroupBy('date');
                                setDateGroup(sub.key as any);
                                setDropdownOpen(false);
                                setDateSubmenuOpen(false);
                              }}
                            >
                              {sub.label}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                 
                </div>
              )}
            </th>
            {columns.map(col => (
              <th key={col} className="border px-2 py-1">{col}</th>
            ))}
            <th className="border px-2 py-1">Total</th>
          </tr>
        </thead>
        <tbody>
          {/* Total row */}
          <tr className="font-bold">
            <td className="border px-2 py-1">Total</td>
            {columns.map(col => (
              <td key={col} className="border px-2 py-1">{colTotals[col] ? colTotals[col].toFixed(2) : '0.00'}</td>
            ))}
            <td className="border px-2 py-1">{grandTotal.toFixed(2)}</td>
          </tr>
          {/* Group rows */}
          {/* Show top-level rows for employees or projects, depending on groupBy */}
          {groupBy === 'employee' && Object.entries(pivot).filter(([groupVal]) => {
            return data.some(row => row['employee'] === groupVal);
          }).map(([groupVal, colObj]) => {
            // Get unique projects for this employee
            const projectSet = new Set<string>();
            data.forEach(row => {
              if (row['employee'] === groupVal && row['project'] && String(row['project']).trim() !== '') {
                projectSet.add(String(row['project']));
              }
            });
            const projects = Array.from(projectSet);
            return (
              <React.Fragment key={groupVal}>
                <tr>
                  <td className="border px-2 py-1 relative bg-white">
                    <button
                      className="mr-2 text-xs px-1 py-0.5 rounded bg-gray-100 border border-gray-300 hover:bg-gray-200"
                      onClick={() => setExpandedRows(r => ({ ...r, [groupVal]: !r[groupVal] }))}
                      style={{ fontWeight: 'bold' }}
                    >
                      {expandedRows[groupVal] ? '−' : '+'}
                    </button>
                    <span className="font-bold align-middle">{groupVal}</span>
                  </td>
                  {columns.map(col => (
                    <td key={col} className="border px-2 py-1">{colObj[col] ? colObj[col].toFixed(2) : ''}</td>
                  ))}
                  <td className="border px-2 py-1 font-bold">{groupTotals[groupVal].toFixed(2)}</td>
                </tr>
                {expandedRows[groupVal] && projects.map((project) => {
                  // Get unique tasks for this employee and project
                  const taskSet = new Set<string>();
                  data.forEach(row => {
                    if (row['employee'] === groupVal && row['project'] === project && row['task'] && String(row['task']).trim() !== '') {
                      taskSet.add(String(row['task']));
                    }
                  });
                  const tasks = Array.from(taskSet);
                  const projectKey = `${groupVal}|${project}`;
                  return (
                    <React.Fragment key={groupVal + '-' + project}>
                      <tr className="bg-gray-50">
                        <td className="border px-2 py-1 pl-8 flex items-center">
                          <button
                            className="text-xs mr-2 px-1 py-0.5 rounded bg-gray-100 border border-gray-300 hover:bg-gray-200"
                            onClick={() => setExpandedProjectRows(r => ({ ...r, [projectKey]: !r[projectKey] }))}
                            style={{ fontWeight: 'bold' }}
                          >
                            {expandedProjectRows[projectKey] ? '−' : '+'}
                          </button>
                          <span>{project}</span>
                        </td>
                        {columns.map((col, cidx) => {
                          const sum = data.filter(row =>
                            row['employee'] === groupVal &&
                            row['project'] === project &&
                            (row.date ? (groupBy === 'date' ? getDateGroupLabel(row.date) : getMonthLabel(row.date)) : 'Unknown') === col
                          ).reduce((acc, row) => acc + parseFloat(row.time_spent || '0'), 0);
                          return <td key={col + '-' + cidx} className="border px-2 py-1">{sum ? sum.toFixed(2) : ''}</td>;
                        })}
                        <td className="border px-2 py-1 font-bold">{
                          data.filter(row => row['employee'] === groupVal && row['project'] === project)
                            .reduce((acc, row) => acc + parseFloat(row.time_spent || '0'), 0).toFixed(2)
                        }</td>
                      </tr>
                      {expandedProjectRows[projectKey] && tasks.map(task => (
                        <tr key={projectKey + '-task-' + task} className="bg-gray-100">
                          <td className="border px-2 py-1 pl-16 flex items-center">
                            <span className="text-xs mr-2">•</span>
                            <span>{task}</span>
                          </td>
                          {columns.map((col, cidx) => {
                            const sum = data.filter(row =>
                              row['employee'] === groupVal &&
                              row['project'] === project &&
                              row['task'] === task &&
                              (row.date ? (groupBy === 'date' ? getDateGroupLabel(row.date) : getMonthLabel(row.date)) : 'Unknown') === col
                            ).reduce((acc, row) => acc + parseFloat(row.time_spent || '0'), 0);
                            return <td key={col + '-' + cidx} className="border px-2 py-1">{sum ? sum.toFixed(2) : ''}</td>;
                          })}
                          <td className="border px-2 py-1 font-bold">{
                            data.filter(row => row['employee'] === groupVal && row['project'] === project && row['task'] === task)
                              .reduce((acc, row) => acc + parseFloat(row.time_spent || '0'), 0).toFixed(2)
                          }</td>
                        </tr>
                      ))}
                    </React.Fragment>
                  );
                })}
              </React.Fragment>
            );
          })}
          {groupBy === 'project' && Object.entries(pivot).filter(([groupVal]) => {
            return data.some(row => row['project'] === groupVal);
          }).map(([groupVal, colObj]) => {
            // Get unique tasks for this project
            const taskSet = new Set<string>();
            data.forEach(row => {
              if (row['project'] === groupVal && row['task'] && String(row['task']).trim() !== '') {
                taskSet.add(String(row['task']));
              }
            });
            const tasks = Array.from(taskSet);
            return (
              <React.Fragment key={groupVal}>
                <tr>
                  <td className="border px-2 py-1 relative bg-white">
                    <button
                      className="mr-2 text-xs px-1 py-0.5 rounded bg-gray-100 border border-gray-300 hover:bg-gray-200"
                      onClick={() => setExpandedRows(r => ({ ...r, [groupVal]: !r[groupVal] }))}
                      style={{ fontWeight: 'bold' }}
                    >
                      {expandedRows[groupVal] ? '−' : '+'}
                    </button>
                    <span className="font-bold align-middle">{groupVal}</span>
                  </td>
                  {columns.map(col => (
                    <td key={col} className="border px-2 py-1">{colObj[col] ? colObj[col].toFixed(2) : ''}</td>
                  ))}
                  <td className="border px-2 py-1 font-bold">{groupTotals[groupVal].toFixed(2)}</td>
                </tr>
                {expandedRows[groupVal] && tasks.map((task) => {
                  const taskKey = `${groupVal}|${task}`;
                  // Get unique employees for this project and task
                  const employeeSet = new Set<string>();
                  data.forEach(row => {
                    if (row['project'] === groupVal && row['task'] === task && row['employee'] && String(row['employee']).trim() !== '') {
                      employeeSet.add(String(row['employee']));
                    }
                  });
                  const employees = Array.from(employeeSet);
                  return (
                    <React.Fragment key={groupVal + '-task-' + task}>
                      <tr className="bg-gray-100">
                        <td className="border px-2 py-1 pl-8 flex items-center">
                          <button
                            className="text-xs mr-2 px-1 py-0.5 rounded bg-gray-100 border border-gray-300 hover:bg-gray-200"
                            onClick={() => setExpandedProjectRows(r => ({ ...r, [taskKey]: !r[taskKey] }))}
                            style={{ fontWeight: 'bold' }}
                          >
                            {expandedProjectRows[taskKey] ? '−' : '+'}
                          </button>
                          <span>{task}</span>
                        </td>
                        {columns.map((col, cidx) => {
                          const sum = data.filter(row =>
                            row['project'] === groupVal &&
                            row['task'] === task &&
                            (row.date ? (groupBy === 'date' ? getDateGroupLabel(row.date) : getMonthLabel(row.date)) : 'Unknown') === col
                          ).reduce((acc, row) => acc + parseFloat(row.time_spent || '0'), 0);
                          return <td key={col + '-' + cidx} className="border px-2 py-1">{sum ? sum.toFixed(2) : ''}</td>;
                        })}
                        <td className="border px-2 py-1 font-bold">{
                          data.filter(row => row['project'] === groupVal && row['task'] === task)
                            .reduce((acc, row) => acc + parseFloat(row.time_spent || '0'), 0).toFixed(2)
                        }</td>
                      </tr>
                      {expandedProjectRows[taskKey] && employees.map(employee => (
                        <tr key={taskKey + '-emp-' + employee} className="bg-gray-200">
                          <td className="border px-2 py-1 pl-16 flex items-center">
                            <span className="text-xs mr-2">👤</span>
                            <span>{employee}</span>
                          </td>
                          {columns.map((col, cidx) => {
                            const sum = data.filter(row =>
                              row['project'] === groupVal &&
                              row['task'] === task &&
                              row['employee'] === employee &&
                              (row.date ? (groupBy === 'date' ? getDateGroupLabel(row.date) : getMonthLabel(row.date)) : 'Unknown') === col
                            ).reduce((acc, row) => acc + parseFloat(row.time_spent || '0'), 0);
                            return <td key={col + '-' + cidx} className="border px-2 py-1">{sum ? sum.toFixed(2) : ''}</td>;
                          })}
                          <td className="border px-2 py-1 font-bold">{
                            data.filter(row => row['project'] === groupVal && row['task'] === task && row['employee'] === employee)
                              .reduce((acc, row) => acc + parseFloat(row.time_spent || '0'), 0).toFixed(2)
                          }</td>
                        </tr>
                      ))}
                    </React.Fragment>
                  );
                })}
              </React.Fragment>
            );
          })}
        </tbody>
      </table>
    </div>
  );
};

export default PivotTable;
