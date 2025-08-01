import React, { useState } from 'react';
import './Table.scss';

export interface TableColumn<T> {
  key: keyof T | string;
  title: string;
  render?: (row: T, idx: number) => React.ReactNode;
  sortable?: boolean;
  width?: string | number;
  align?: 'left' | 'center' | 'right';
}

export interface TableProps<T> {
  columns: TableColumn<T>[];
  data: T[];
  rowKey: (row: T) => string | number;
  withMultiSelect?: boolean;
  onSelectionChange?: (selected: T[]) => void;
  onRowClick?: (row: T) => void;
  withExport?: boolean;
  exportFileName?: string;
  className?: string;
}

function sortData<T>(data: T[], key: keyof T | string, asc: boolean) {
  return [...data].sort((a, b) => {
    const aVal = (a as any)[key];
    const bVal = (b as any)[key];
    if (aVal === bVal) return 0;
    if (aVal === undefined) return 1;
    if (bVal === undefined) return -1;
    if (typeof aVal === 'number' && typeof bVal === 'number') {
      return asc ? aVal - bVal : bVal - aVal;
    }
    return asc
      ? String(aVal).localeCompare(String(bVal))
      : String(bVal).localeCompare(String(aVal));
  });
}

function Table<T>({
  columns,
  data,
  rowKey,
  withMultiSelect = false,
  onSelectionChange,
  onRowClick,
  withExport = false,
  exportFileName = 'table-data',
  className = '',
}: TableProps<T>) {
  const [selected, setSelected] = useState<Set<string | number>>(new Set());
  const [sortCol, setSortCol] = useState<string | undefined>();
  const [sortAsc, setSortAsc] = useState(true);

  let displayData = data;
  if (sortCol) {
    displayData = sortData(displayData, sortCol, sortAsc);
  }

  const allSelected = displayData.length > 0 && displayData.every(row => selected.has(rowKey(row)));

  const handleSelectAll = () => {
    if (allSelected) {
      setSelected(new Set());
      onSelectionChange && onSelectionChange([]);
    } else {
      const all = new Set(displayData.map(row => rowKey(row)));
      setSelected(all);
      onSelectionChange && onSelectionChange(displayData);
    }
  };

  const handleSelectRow = (row: T) => {
    const key = rowKey(row);
    const newSelected = new Set(selected);
    if (selected.has(key)) {
      newSelected.delete(key);
    } else {
      newSelected.add(key);
    }
    setSelected(newSelected);
    onSelectionChange &&
      onSelectionChange(displayData.filter(row => newSelected.has(rowKey(row))));
  };

  const handleSort = (col: TableColumn<T>) => {
    if (!col.sortable) return;
    if (sortCol === col.key) {
      setSortAsc(!sortAsc);
    } else {
      setSortCol(col.key as string);
      setSortAsc(true);
    }
  };

  // Export to CSV
  const exportToCSV = () => {
    const header = columns.map(c => c.title).join(',');
    const rows = displayData.map(row =>
      columns.map(col => {
        const val = (row as any)[col.key];
        return typeof val === 'string' ? `"${val.replace(/"/g, '""')}"` : val;
      }).join(',')
    );
    const csv = [header, ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${exportFileName}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className={`common-table__container ${className}`}>
      {withExport && (
        <div className="common-table__actions">
          <button className="common-table__export-btn" onClick={exportToCSV}>
            Export CSV
          </button>
        </div>
      )}
      <div className="table-responsive">
        <table className="common-table table">
          <thead>
            <tr>
              {withMultiSelect && (
                <th>
                  <input
                    type="checkbox"
                    checked={allSelected}
                    onChange={handleSelectAll}
                  />
                </th>
              )}
              {columns.map((col, idx) => (
                <th
                  key={col.key as string}
                  style={{ width: col.width, textAlign: col.align || 'left' }}
                  className={col.sortable ? 'sortable' : ''}
                  onClick={() => handleSort(col)}
                >
                  {col.title}
                  {col.sortable && (
                    <span className="common-table__sort-indicator">
                      {sortCol === col.key ? (sortAsc ? ' ▲' : ' ▼') : ''}
                    </span>
                  )}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {displayData.map((row, idx) => (
              <tr 
                key={rowKey(row)} 
                className={selected.has(rowKey(row)) ? 'selected' : ''}
                onClick={() => onRowClick && onRowClick(row)}
                style={{ cursor: onRowClick ? 'pointer' : 'default' }}
              >
                {withMultiSelect && (
                  <td>
                    <input
                      type="checkbox"
                      checked={selected.has(rowKey(row))}
                      onChange={() => handleSelectRow(row)}
                    />
                  </td>
                )}
                {columns.map((col, cidx) => (
                  <td key={col.key as string} style={{ textAlign: col.align || 'left' }}>
                    {col.render ? col.render(row, idx) : (row as any)[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default Table;
