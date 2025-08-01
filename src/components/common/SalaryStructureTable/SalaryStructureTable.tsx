import React, { useState, useEffect } from 'react';
import { SalaryStructure } from '../../../services/salaryStructureApiService';
import { SalaryRule, fetchSalaryRules } from '../../../services/salaryRuleApiService';
import SalaryStructureForm from '../SalaryStructureForm/SalaryStructureForm';
import './SalaryStructureTable.scss';

interface SalaryStructureTableProps {
  data: SalaryStructure[];
  loading?: boolean;
  className?: string;
  onStructureCreated?: () => void;
  onStructureUpdated?: () => void;
}

const SalaryStructureTable: React.FC<SalaryStructureTableProps> = ({ 
  data, 
  loading = false, 
  className = '',
  onStructureCreated,
  onStructureUpdated
}) => {
  const [expanded, setExpanded] = useState<{ [key: number]: boolean }>({});
  const [rules, setRules] = useState<{ [key: number]: SalaryRule | undefined }>({});
  const [rulesLoading, setRulesLoading] = useState<{ [key: number]: boolean }>({});
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStructureId, setEditingStructureId] = useState<number | null>(null);

  const handleExpand = async (structure: SalaryStructure) => {
    setExpanded(prev => ({ ...prev, [structure.id]: !prev[structure.id] }));
    if (!rules[structure.id] && structure.rule_ids.length) {
      setRulesLoading(prev => ({ ...prev, [structure.id]: true }));
      const allRules = await fetchSalaryRules();
      // Map by id for fast lookup
      const ruleMap: { [key: number]: SalaryRule } = {};
      allRules.forEach(rule => {
        ruleMap[rule.id] = rule;
      });
      setRules(prev => ({ ...prev, ...structure.rule_ids.reduce((acc, id) => {
        acc[id] = ruleMap[id];
        return acc;
      }, {} as { [key: number]: SalaryRule }) }));
      setRulesLoading(prev => ({ ...prev, [structure.id]: false }));
    }
  };

  const handleAddStructure = () => {
    setEditingStructureId(null);
    setIsFormOpen(true);
  };

  const handleEditStructure = (structureId: number) => {
    setEditingStructureId(structureId);
    setIsFormOpen(true);
  };

  const handleCloseForm = () => {
    setIsFormOpen(false);
    setEditingStructureId(null);
  };

  const handleStructureCreated = () => {
    if (onStructureCreated) {
      onStructureCreated();
    }
    handleCloseForm();
  };

  const handleStructureUpdated = () => {
    if (onStructureUpdated) {
      onStructureUpdated();
    }
    handleCloseForm();
  };

  return (
    <div className={`salary-structure-table__wrapper ${className}`}>
      {/* Header with Add Button */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-lg font-semibold text-gray-800">Salary Structures</h2>
        <button
          onClick={handleAddStructure}
          className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 transition-colors duration-200"
        >
          <svg className="w-4 h-4 inline mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
          Add Salary Structure
        </button>
      </div>

      <table className="salary-structure-table">
        <thead>
          <tr>
            <th></th>
            <th>ID</th>
            <th>Name</th>
            <th>Code</th>
            <th>Rules</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {data.map(structure => (
            <React.Fragment key={structure.id}>
              <tr
                className={`structure-row${expanded[structure.id] ? ' expanded' : ''}`}
                onClick={() => structure.rule_ids.length && handleExpand(structure)}
                style={{ cursor: structure.rule_ids.length ? 'pointer' : 'default' }}
              >
                <td>{expanded[structure.id] ? '▼' : structure.rule_ids.length ? '▶' : ''}</td>
                <td>{structure.id}</td>
                <td>{structure.name}</td>
                <td>{structure.code}</td>
                <td>{structure.rule_ids.length}</td>
                <td>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleEditStructure(structure.id);
                    }}
                    className="px-2 py-1 text-sm bg-gray-100 text-gray-700 rounded hover:bg-gray-200 transition-colors duration-200"
                  >
                    Edit
                  </button>
                </td>
              </tr>
              {expanded[structure.id] && (
                <tr className="rules-row">
                  <td colSpan={6}>
                    {rulesLoading[structure.id] ? (
                      <div>Loading rules...</div>
                    ) : (
                      <table className="rules-table">
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Name</th>
                            <th>Code</th>
                            <th>Category</th>
                            <th>Contribution Register</th>
                          </tr>
                        </thead>
                        <tbody>
                          {structure.rule_ids.map(ruleId => {
                            const rule = rules[ruleId];
                            return rule ? (
                              <tr key={rule.id}>
                                <td>{rule.id}</td>
                                <td>{rule.name}</td>
                                <td>{rule.code}</td>
                                <td>{rule.category_id ? rule.category_id[1] : ''}</td>
                                <td>{rule.register_id ? rule.register_id[1] : ''}</td>
                              </tr>
                            ) : null;
                          })}
                        </tbody>
                      </table>
                    )}
                  </td>
                </tr>
              )}
            </React.Fragment>
          ))}
        </tbody>
      </table>
      {loading && <div className="salary-structure-table__loading">Loading...</div>}

      {/* Salary Structure Form Modal */}
      <SalaryStructureForm
        isOpen={isFormOpen}
        onClose={handleCloseForm}
        structureId={editingStructureId}
        onStructureCreated={handleStructureCreated}
        onStructureUpdated={handleStructureUpdated}
      />
    </div>
  );
};

export default SalaryStructureTable;
