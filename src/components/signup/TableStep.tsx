import React, { useState } from 'react';
import { Plus, Trash, LayoutGrid } from 'lucide-react';

interface TableConfig {
  id: number;
  name: string;
  capacity: number;
  type: 'Indoor' | 'Outdoor' | 'Bar';
  section: string;
}

interface TableStepProps {
  tableConfig: {
    layout: 'section' | 'flow';
    sections: { id: string; name: string; tables: TableConfig[] }[];
    flowTables: TableConfig[];
  };
  isSubmitting: boolean;
  onTableConfigChange: (config: any) => void;
  onNext: () => void;
  onPrev: () => void;
}

const TableStep: React.FC<TableStepProps> = ({
  tableConfig,
  isSubmitting,
  onTableConfigChange,
  onNext,
  onPrev,
}) => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Helper function to get the next sequential table number
  const getNextTableNumber = () => {
    const allTables = tableConfig.layout === 'section' 
      ? tableConfig.sections.flatMap(s => s.tables)
      : tableConfig.flowTables;
    
    return allTables.length + 1;
  };

  const handleLayoutChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    onTableConfigChange({
      ...tableConfig,
      layout: e.target.value as 'section' | 'flow'
    });
  };

  const addSection = (name: string) => {
    if (name) {
      onTableConfigChange({
        ...tableConfig,
        sections: [...tableConfig.sections, { 
          id: `section-${Date.now()}`, 
          name, 
          tables: [] 
        }],
      });
    }
    setIsModalOpen(false);
  };

  const addTable = (sectionId?: string) => {
    const tableNumber = getNextTableNumber();
    const newTable: TableConfig = {
      id: Date.now(),
      name: `T${tableNumber}`,
      capacity: 4,
      type: 'Indoor',
      section: sectionId ? tableConfig.sections.find(s => s.id === sectionId)?.name || 'Flow' : 'Flow',
    };
    
    if (sectionId) {
      onTableConfigChange({
        ...tableConfig,
        sections: tableConfig.sections.map(s => 
          s.id === sectionId 
            ? { ...s, tables: [...s.tables, newTable] } 
            : s
        ),
      });
    } else {
      onTableConfigChange({
        ...tableConfig,
        flowTables: [...tableConfig.flowTables, newTable]
      });
    }
  };

  const removeTable = (tableId: number, sectionId?: string) => {
    if (sectionId) {
      onTableConfigChange({
        ...tableConfig,
        sections: tableConfig.sections.map(s => 
          s.id === sectionId 
            ? { ...s, tables: s.tables.filter(t => t.id !== tableId) } 
            : s
        ),
      });
    } else {
      onTableConfigChange({
        ...tableConfig,
        flowTables: tableConfig.flowTables.filter(t => t.id !== tableId)
      });
    }
  };

  const handleTableChange = (tableId: number, field: keyof TableConfig, value: string | number, sectionId?: string) => {
    if (sectionId) {
      onTableConfigChange({
        ...tableConfig,
        sections: tableConfig.sections.map(s => 
          s.id === sectionId 
            ? { 
                ...s, 
                tables: s.tables.map(t => 
                  t.id === tableId 
                    ? { ...t, [field]: value } 
                    : t
                ) 
              } 
            : s
        ),
      });
    } else {
      onTableConfigChange({
        ...tableConfig,
        flowTables: tableConfig.flowTables.map(t => 
          t.id === tableId 
            ? { ...t, [field]: value } 
            : t
        ),
      });
    }
  };

  const handleNext = () => {
    const totalTables = tableConfig.layout === 'section' 
      ? tableConfig.sections.flatMap(s => s.tables).length 
      : tableConfig.flowTables.length;
    
    if (totalTables === 0) {
      alert('Please add at least one table before continuing.');
      return;
    }
    
    onNext();
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="mb-6">
        <h2 className="text-3xl font-bold bg-gradient-to-r from-slate-800 to-slate-600 bg-clip-text text-transparent mb-2">
          Table Configuration
        </h2>
        <p className="text-slate-500">Design your restaurant's floor plan.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="form-group">
            <label className="block text-sm font-semibold text-slate-700 mb-3">Layout Type</label>
            <div className="space-y-2">
              <label className="flex items-center p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
                <input
                  type="radio"
                  name="layout"
                  value="section"
                  checked={tableConfig.layout === 'section'}
                  onChange={handleLayoutChange}
                  className="mr-3"
                />
                <div>
                  <div className="font-medium text-slate-800">Section-based</div>
                  <div className="text-sm text-slate-500">Organize tables by sections (recommended)</div>
                </div>
              </label>
              <label className="flex items-center p-3 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
                <input
                  type="radio"
                  name="layout"
                  value="flow"
                  checked={tableConfig.layout === 'flow'}
                  onChange={handleLayoutChange}
                  className="mr-3"
                />
                <div>
                  <div className="font-medium text-slate-800">Free flow</div>
                  <div className="text-sm text-slate-500">Single list of all tables</div>
                </div>
              </label>
            </div>
          </div>

          {/* Section-based UI */}
          {tableConfig.layout === 'section' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-slate-700">Sections</h3>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(true)}
                  className="flex items-center px-3 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Section
                </button>
              </div>
              <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2">
                {tableConfig.sections.map(section => (
                  <div key={section.id} className="bg-white border border-slate-200 rounded-lg p-4">
                    <div className="flex justify-between items-center mb-3">
                      <h4 className="font-semibold text-slate-800">{section.name}</h4>
                      <button
                        type="button"
                        onClick={() => addTable(section.id)}
                        className="flex items-center px-2 py-1 text-xs bg-slate-100 text-slate-700 rounded hover:bg-slate-200"
                      >
                        <Plus className="w-3 h-3 mr-1" />
                        Add Table
                      </button>
                    </div>
                    <div className="space-y-2">
                      {section.tables.map(table => (
                        <div key={table.id} className="flex items-center space-x-3 p-2 bg-slate-50 rounded">
                          <input
                            type="text"
                            value={table.name}
                            onChange={(e) => handleTableChange(table.id, 'name', e.target.value, section.id)}
                            className="w-20 p-1 text-sm border border-slate-300 rounded"
                            placeholder="Name"
                          />
                          <input
                            type="number"
                            min="1"
                            max="20"
                            value={table.capacity}
                            onChange={(e) => handleTableChange(table.id, 'capacity', parseInt(e.target.value) || 1, section.id)}
                            className="w-16 p-1 text-sm border border-slate-300 rounded text-center"
                          />
                          <select
                            value={table.type}
                            onChange={(e) => handleTableChange(table.id, 'type', e.target.value, section.id)}
                            className="flex-1 p-1 text-sm border border-slate-300 rounded bg-white"
                          >
                            <option value="Indoor">Indoor</option>
                            <option value="Outdoor">Outdoor</option>
                            <option value="Bar">Bar</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => removeTable(table.id, section.id)}
                            className="p-1 text-red-500 hover:text-red-700"
                          >
                            <Trash className="w-4 h-4" />
                          </button>
                        </div>
                      ))}
                      {section.tables.length === 0 && (
                        <p className="text-sm text-slate-400 italic">No tables in this section yet.</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Flow-based UI */}
          {tableConfig.layout === 'flow' && (
            <div>
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-slate-700">Tables</h3>
                <button
                  type="button"
                  onClick={() => addTable()}
                  className="flex items-center px-3 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
                >
                  <Plus className="w-4 h-4 mr-1" />
                  Add Table
                </button>
              </div>
              <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                {tableConfig.flowTables.map(table => (
                  <div key={table.id} className="flex items-center space-x-3 p-3 bg-white border border-slate-200 rounded-lg">
                    <input
                      type="text"
                      value={table.name}
                      onChange={(e) => handleTableChange(table.id, 'name', e.target.value)}
                      className="w-24 p-2 text-sm border border-slate-300 rounded"
                      placeholder="Name"
                    />
                    <input
                      type="number"
                      min="1"
                      max="20"
                      value={table.capacity}
                      onChange={(e) => handleTableChange(table.id, 'capacity', parseInt(e.target.value) || 1)}
                      className="w-20 p-2 text-sm border border-slate-300 rounded text-center"
                    />
                    <select
                      value={table.type}
                      onChange={(e) => handleTableChange(table.id, 'type', e.target.value)}
                      className="flex-1 p-2 text-sm border border-slate-300 rounded bg-white"
                    >
                      <option value="Indoor">Indoor</option>
                      <option value="Outdoor">Outdoor</option>
                      <option value="Bar">Bar</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => removeTable(table.id)}
                      className="p-2 text-red-500 hover:text-red-700"
                    >
                      <Trash className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                {tableConfig.flowTables.length === 0 && (
                  <p className="text-sm text-slate-400 italic">No tables added yet.</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Floor Plan Preview */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-slate-700">Floor Plan Preview</h3>
          <div className="bg-gradient-to-br from-slate-50 to-slate-100 border-2 border-dashed border-slate-300 rounded-xl p-4 min-h-[400px]">
            {tableConfig.layout === 'section' ? (
              <div className="space-y-6">
                {tableConfig.sections.map(section => (
                  <div key={section.id} className="border border-slate-300 rounded-lg p-3 bg-white">
                    <h4 className="font-medium text-slate-700 mb-2 text-center">{section.name}</h4>
                    <div className="grid grid-cols-auto-fill-60 gap-2" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(60px, 1fr))' }}>
                      {section.tables.length > 0 ? (
                        section.tables.map(table => (
                          <div key={table.id} className="bg-slate-200 border border-slate-400 rounded p-2 text-center text-xs">
                            <div className="font-medium">{table.name}</div>
                            <div className="text-slate-600">{table.capacity}</div>
                          </div>
                        ))
                      ) : (
                        <div className="col-span-full text-center text-slate-400 py-4">
                          <LayoutGrid className="w-8 h-8 mx-auto mb-2 opacity-50" />
                          No tables yet
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {tableConfig.sections.length === 0 && (
                  <div className="text-center text-slate-400 py-12">
                    <LayoutGrid className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>Add sections to get started</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-auto-fill-80 gap-4" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))' }}>
                {tableConfig.flowTables.length > 0 ? (
                  tableConfig.flowTables.map(table => (
                    <div key={table.id} className="bg-slate-200 border border-slate-400 rounded p-3 text-center text-xs">
                      <div className="font-medium">{table.name}</div>
                      <div className="text-slate-600">{table.capacity} seats</div>
                      <div className="text-slate-500">{table.type}</div>
                    </div>
                  ))
                ) : (
                  <div className="col-span-full text-center text-slate-400 py-12">
                    <LayoutGrid className="w-16 h-16 mx-auto mb-4 opacity-50" />
                    <p>Add tables to see preview</p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="mt-10 flex flex-col-reverse sm:flex-row sm:justify-between items-center gap-4">
        <button 
          type="button" 
          onClick={onPrev} 
          className="w-full sm:w-auto btn-secondary px-6 py-3"
        >
          Back
        </button>
        <button 
          type="button" 
          onClick={handleNext} 
          disabled={isSubmitting} 
          className="w-full sm:w-auto btn-primary px-8 py-3"
        >
          <span className={`${isSubmitting ? 'hidden' : 'inline'}`}>Next Step</span>
          <span className={`${isSubmitting ? 'inline' : 'hidden'} flex items-center gap-2`}>
            <span className="loading-spinner"></span> Processing...
          </span>
        </button>
      </div>

      {/* Add Section Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-8 rounded-2xl shadow-2xl max-w-sm w-full mx-4">
            <h3 className="text-xl font-bold text-slate-800 mb-4">Add New Section</h3>
            <div className="form-group">
              <label htmlFor="modal-section-name" className="block text-sm font-semibold text-slate-700 mb-2">
                Section Name
              </label>
              <input
                type="text"
                id="modal-section-name"
                placeholder="e.g. Patio, Bar Area"
                className="w-full py-2 px-4 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>
            <div className="mt-6 flex justify-end gap-4">
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 text-sm font-semibold rounded-lg border border-gray-300 text-gray-700 hover:bg-gray-50"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  const input = document.getElementById('modal-section-name') as HTMLInputElement;
                  addSection(input.value);
                  input.value = '';
                }}
                className="px-4 py-2 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700"
              >
                Add Section
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default TableStep;
