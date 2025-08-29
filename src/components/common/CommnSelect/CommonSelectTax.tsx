import React from 'react';
import './CommonSelect.scss';

type OptionType = {
  id: string | number;
  name: string;
};

type CommonSelectTaxProps = {
  fieldKey: string;
  label?: string;
  value: string | number | [number, string] | (string | number)[] | null;
  options: OptionType[];
  onChange: (fieldKey: string, value: any) => void;
  hideNoneOption?: boolean;
  isMulti?: boolean;
  disabled?: boolean;
  className?: string;
};

const CommonSelectTax: React.FC<CommonSelectTaxProps> = ({
  fieldKey,
  label,
  value,
  options,
  onChange,
  hideNoneOption = false,
  isMulti = false,
  disabled = false,
  className = '',
}) => {
  let selectedValue: any = isMulti ? [] : '';
   
  
  if (isMulti) {
  selectedValue = Array.isArray(value) ? value : [];
} else {
  selectedValue = value || '';
}

const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
  if (isMulti) {
    const selectedOptions = Array.from(e.target.selectedOptions).map(option => Number(option.value));
    onChange(fieldKey, selectedOptions);
  } else {
    const newValue = e.target.value ? Number(e.target.value) : '';
    onChange(fieldKey, newValue); // ✅ just id
  }
};


  return (
    <div className="common-select">
      <div className="select-container">
        <select
          value={selectedValue || (isMulti ? [] : '')}
          onChange={handleChange}
          multiple={isMulti}
          disabled={disabled}
          className={`${className}`}
        >
          {!hideNoneOption && <option value="">-- None --</option>}
          {options.map(option => (
            <option key={option.id} value={option.id}>
              {option.name}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
};

export default CommonSelectTax;