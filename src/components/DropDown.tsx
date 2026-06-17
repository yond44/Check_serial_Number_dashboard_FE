import React from 'react';
import Select from 'react-select';

interface DropdownObjectProps {
    options: {value: any, label: string}[];
    selectedValue?: any;
    setValue: (value: any) => void;
    className?: string;
}

const DropDown: React.FC<DropdownObjectProps> = ({ options, selectedValue, setValue }) => {
    
    return (
        <Select 
        options={options} 
        value={selectedValue} 
        onChange={(e) => {
            setValue(e);
        }}/>
     
    )
}

export default DropDown;