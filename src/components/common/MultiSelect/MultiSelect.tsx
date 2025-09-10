import React from 'react';

interface Option {
  value: string | number;
  label: string;
}

interface MultiSelectProps {
  options: Option[];
  value: (string | number)[];
  onChange: (selected: (string | number)[]) => void;
  disabled?: boolean;
  className?: string;
  placeholder?: string;
}

const MultiSelect: React.FC<MultiSelectProps> = ({
  options,
  value,
  onChange,
  disabled = false,
  className = '',
  placeholder
}) => {
  const handleCheckboxChange = (optionValue: string | number) => {
    if (value.includes(optionValue)) {
      onChange(value.filter(v => v !== optionValue));
    } else {
      onChange([...value, optionValue]);
    }
  };

  const selectedOptions = options.filter(opt => value.includes(opt.value));

  return (
    <div className={`border border-gray-300 rounded-md px-3 py-2 bg-white ${className}`} style={{ minHeight: 40 }}>
      {selectedOptions.length > 0 && (
        <div className="flex flex-wrap gap-2 mb-2">
          {selectedOptions.map(opt => (
            <span key={opt.value} className="inline-flex items-center px-2 py-1 bg-blue-100 text-blue-800 rounded text-xs">
              {opt.label}
              <button
                type="button"
                className="ml-1 text-blue-600 hover:text-blue-900 focus:outline-none"
                onClick={() => handleCheckboxChange(opt.value)}
                disabled={disabled}
                aria-label={`Remove ${opt.label}`}
              >
                ×
              </button>
            </span>
          ))}
        </div>
      )}
      {placeholder && value.length === 0 && (
        <div className="text-gray-400 text-sm mb-1">{placeholder}</div>
      )}
      <div className="flex flex-col gap-1 max-h-40 overflow-y-auto">
        {options.map(opt => (
          <label key={opt.value} className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              value={String(opt.value)}
              checked={value.includes(opt.value)}
              onChange={() => handleCheckboxChange(opt.value)}
              disabled={disabled}
            />
            <span>{opt.label}</span>
          </label>
        ))}
      </div>
    </div>
  );
};

export default MultiSelect;
