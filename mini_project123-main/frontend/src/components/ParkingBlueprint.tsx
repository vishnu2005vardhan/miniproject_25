import React from 'react';

/**
 * ParkingBlueprint Component
 * Displays a static multi-level parking structure blueprint
 * - 3 levels (basement floors)
 * - Each level has 3 sections (A, B, C)
 * - Each section has 12 parking slots (01-12)
 * - Responsive grid layout using Tailwind CSS
 */
const ParkingBlueprint: React.FC = () => {
  // Define the levels, sections, and slots
  const levels = [1, 2, 3];
  const sections = ['A', 'B', 'C'];
  const slotsPerSection = 12;

  /**
   * Generate slot labels for a given section
   * @param section - The section letter (A, B, C)
   * @returns Array of slot labels (e.g., ['A01', 'A02', ..., 'A12'])
   */
  const generateSlotLabels = (section: string): string[] => {
    return Array.from({ length: slotsPerSection }, (_, i) =>
      `${section}${String(i + 1).padStart(2, '0')}`
    );
  };

  return (
    <div className="w-full max-w-7xl mx-auto p-6 bg-gray-50 min-h-screen">
      <h1 className="text-3xl font-bold text-center mb-8 text-gray-800">
        Parking Structure Blueprint
      </h1>

      {/* Loop through each level */}
      {levels.map((level) => (
        <div key={level} className="mb-12">
          {/* Level Header */}
          <h2 className="text-2xl font-semibold mb-6 text-center text-gray-700">
            Level {level} (Basement)
          </h2>

          {/* Sections Container - Responsive grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Loop through each section */}
            {sections.map((section) => (
              <div key={section} className="bg-white rounded-lg shadow-md p-6">
                {/* Section Header */}
                <h3 className="text-xl font-medium mb-4 text-center text-gray-600">
                  Section {section}
                </h3>

                {/* Parking Slots Grid */}
                <div className="grid grid-cols-3 gap-3">
                  {/* Generate and render slots */}
                  {generateSlotLabels(section).map((slotLabel) => (
                    <div
                      key={slotLabel}
                      className="aspect-square bg-blue-100 border-2 border-blue-300 rounded-md flex items-center justify-center text-sm font-medium text-blue-800 hover:bg-blue-200 transition-colors duration-200"
                      title={`Parking Slot ${slotLabel}`}
                    >
                      {slotLabel}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default ParkingBlueprint;
