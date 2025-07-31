import React, { useState, useEffect } from 'react';
import { SalaryStructure } from '../../../services/salaryStructureApiService';
import { SalaryRule, fetchSalaryRules } from '../../../services/salaryRuleApiService';
import './SalaryStructureTable.scss';

interface SalaryStructureTableProps {
  data: SalaryStructure[];
  loading?: boolean;
  className?: string;
}

const SalaryStructureTable: React.FC<SalaryStructureTableProps> = ({ data, loading = false, className = '' }) => {
  const [expanded, setExpanded] = useState<{ [key: number]: boolean }>({});
  const [rules, setRules] = useState<{ [key: number]: SalaryRule | undefined }>({});
  const [rulesLoading, setRulesLoading] = useState<{ [key: number]: boolean }>({});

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

  return (
    <div className={`salary-structure-table__wrapper ${className}`}>
      <table className="salary-structure-table">
        <thead>
          <tr>
            <th></th>
            <th>ID</th>
            <th>Name</th>
            <th>Code</th>
            <th>Rules</th>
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
              </tr>
              {expanded[structure.id] && (
                <tr className="rules-row">
                  <td colSpan={5}>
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
    </div>
  );
};

export default SalaryStructureTable;
