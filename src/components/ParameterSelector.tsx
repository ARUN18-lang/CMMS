import { useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { Parameter, Axis, ParameterSelection } from '../types/cnc';

interface ParameterSelectorProps {
  onSelectionChange: (selection: ParameterSelection) => void;
  currentSelection: ParameterSelection | null;
}

export default function ParameterSelector({ onSelectionChange, currentSelection }: ParameterSelectorProps) {
  const [expandedParam, setExpandedParam] = useState<Parameter | null>(null);

  const parameters: { name: Parameter; label: string; hasAxes: boolean }[] = [
    { name: 'load', label: 'Load', hasAxes: true },
    { name: 'current', label: 'Current', hasAxes: true },
    { name: 'speed', label: 'Speed', hasAxes: true },
    { name: 'temperature', label: 'Temperature', hasAxes: false },
  ];

  const axes: Axis[] = ['x', 'y', 'z'];

  const toggleParameter = (param: Parameter) => {
    setExpandedParam(expandedParam === param ? null : param);
  };

  const selectParameter = (parameter: Parameter, axis: Axis) => {
    onSelectionChange({ parameter, axis });
  };

  return (
    <div className="p-4">
      <h2 className="text-lg font-semibold mb-4 text-blue-400">Parameters</h2>
      <div className="space-y-2">
        {parameters.map((param) => (
          <div key={param.name} className="border border-gray-700 rounded-lg overflow-hidden">
            <button
              onClick={() => {
                if (param.hasAxes) {
                  toggleParameter(param.name);
                } else {
                  selectParameter(param.name, null);
                }
              }}
              className={`w-full px-4 py-3 flex items-center justify-between transition-colors ${
                !param.hasAxes && currentSelection?.parameter === param.name
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-700 hover:bg-gray-650 text-gray-100'
              }`}
            >
              <span className="font-medium">{param.label}</span>
              {param.hasAxes && (
                <span>{expandedParam === param.name ? <ChevronDown size={18} /> : <ChevronRight size={18} />}</span>
              )}
            </button>
            {param.hasAxes && expandedParam === param.name && (
              <div className="bg-gray-750 p-2 space-y-1">
                {axes.map((axis) => (
                  <button
                    key={axis}
                    onClick={() => selectParameter(param.name, axis)}
                    className={`w-full px-4 py-2 text-left rounded transition-colors ${
                      currentSelection?.parameter === param.name && currentSelection?.axis === axis
                        ? 'bg-blue-600 text-white'
                        : 'bg-gray-700 hover:bg-gray-650 text-gray-300'
                    }`}
                  >
                    Axis {axis!.toUpperCase()}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
