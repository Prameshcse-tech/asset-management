import React from 'react';
import '../styles/LabsFilter.css';

function LabsFilter({ labs, selected, onChange }) {
    return (
        <div className="labs-filter">
            <select value={selected} onChange={(e) => onChange(e.target.value)}>
                {labs.map(lab => (
                    <option key={lab} value={lab}>
                        {lab}
                    </option>
                ))}
            </select>
        </div>
    );
}

export default LabsFilter;
