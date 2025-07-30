import React from 'react';

type OptionType = {
  id: string | number;
  name: string;
};

type CommonSelectProps = {
  fieldKey: string;
  label?: string;
  value: string | number | [number, string] | (string | number)[] | null;
  options: OptionType[];
  onChange: (fieldKey: string, value: any) => void;
  hideNoneOption?: boolean;
  isMulti?: boolean;
};

const CommonSelect: React.FC<CommonSelectProps> = ({
  fieldKey,
  label,
  value,
  options,
  onChange,
  hideNoneOption = false,
  isMulti = false,
}) => {
    let selectedValue: any = isMulti ? [] : '';

  if (isMulti) {
    selectedValue = Array.isArray(value) ? value : [];
  } else if (Array.isArray(value) && value.length === 2 && typeof value[0] !== 'undefined') {
    selectedValue = value[0];
  } else if (typeof value === 'string' || typeof value === 'number') {
    selectedValue = value;
  }

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (isMulti) {
      const selectedOptions = Array.from(e.target.selectedOptions).map(option => option.value);
      const selected = options.filter(option => selectedOptions.includes(String(option.id)));
      onChange(fieldKey, selected);
    } else {
      const newValue = e.target.value;
      const selectedOption = options.find(option => String(option.id) === newValue);

      if (selectedOption) {
        // Check original value type to maintain consistency
        if (Array.isArray(value)) {
            onChange(fieldKey, [selectedOption.id, selectedOption.name]);
        } else {
            onChange(fieldKey, selectedOption.id);
        }
      } else {
        onChange(fieldKey, false);
      }
    }
  };

  return (
        <select
      value={selectedValue || (isMulti ? [] : '')}
      onChange={handleChange}
      multiple={isMulti}
      className="border p-2 rounded w-full bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
    >
      {!hideNoneOption && <option value="">-- None --</option>}
      {options.map(option => (
        <option key={option.id} value={option.id}>
          {option.name}
        </option>
      ))}
    </select>
  );
};

export default CommonSelect;
