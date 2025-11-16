import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Car, Check } from "lucide-react";
import { cn } from "@/lib/utils";

type SlotStatus = "available" | "occupied";

interface Slot {
  id: string;
  status: SlotStatus;
  level: number;
  section: string;
  row: number;
  col: number;
}

const generateSlotsForLevel = (level: number): Slot[] => {
  const slots: Slot[] = [];
  const sections = ['A', 'B', 'C'];

  // Grid layout: 4 rows x 9 columns (3 sections of 3 columns each)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 9; col++) {
      const sectionIndex = Math.floor(col / 3);
      const section = sections[sectionIndex];
      const slotNum = (col % 3) + 1 + (row * 3);

      if (slotNum <= 12) {
        const slotId = `${section}${slotNum.toString().padStart(2, "0")}`;
        const status: SlotStatus = Math.random() > 0.6 ? "occupied" : "available";
        slots.push({
          id: slotId,
          status,
          level,
          section,
          row,
          col,
        });
      }
    }
  }

  return slots;
};

const MultiLevelParkingGrid: React.FC = () => {
  const [selectedLevel, setSelectedLevel] = useState<number>(1);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [allSlots, setAllSlots] = useState<{ [key: number]: Slot[] }>({
    1: generateSlotsForLevel(1),
    2: generateSlotsForLevel(2),
    3: generateSlotsForLevel(3),
  });

  const currentSlots = allSlots[selectedLevel];

  const handleSlotClick = (slotId: string, status: SlotStatus) => {
    if (status === "occupied") return;

    setAllSlots((prev) => ({
      ...prev,
      [selectedLevel]: prev[selectedLevel].map((slot) => ({
        ...slot,
        status: slot.id === slotId ? (slot.status === "available" ? "available" : "available") : slot.status,
      })),
    }));

    setSelectedSlot(slotId === selectedSlot ? null : slotId);
  };

  const availableCount = currentSlots.filter((s) => s.status === "available").length;
  const occupiedCount = currentSlots.filter((s) => s.status === "occupied").length;

  const levelNames = {
    1: "Basement 1",
    2: "Basement 2",
    3: "Basement 3",
  };

  return (
    <div className="w-full max-w-7xl mx-auto">
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Multi-Level Parking System</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-4 mb-6">
            <Button
              variant={selectedLevel === 1 ? "default" : "outline"}
              onClick={() => setSelectedLevel(1)}
            >
              Level 1
            </Button>
            <Button
              variant={selectedLevel === 2 ? "default" : "outline"}
              onClick={() => setSelectedLevel(2)}
            >
              Level 2
            </Button>
            <Button
              variant={selectedLevel === 3 ? "default" : "outline"}
              onClick={() => setSelectedLevel(3)}
            >
              Level 3
            </Button>
          </div>
          <div className="flex flex-wrap gap-4">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-green-500 bg-green-50 rounded"></div>
              <span className="text-sm">Available ({availableCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-red-500 bg-red-50 rounded"></div>
              <span className="text-sm">Occupied ({occupiedCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-blue-500 bg-blue-100 rounded"></div>
              <span className="text-sm">Selected</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl font-semibold">
            Level {selectedLevel} – Parking Layout ({levelNames[selectedLevel as keyof typeof levelNames]})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="relative">
            {/* Parking Grid */}
            <div className="grid grid-cols-9 gap-2">
              {currentSlots.map((slot) => (
                <button
                  key={slot.id}
                  onClick={() => handleSlotClick(slot.id, slot.status)}
                  disabled={slot.status === "occupied"}
                  className={cn(
                    "aspect-square rounded-md flex flex-col items-center justify-center text-xs font-medium transition-all duration-200 shadow-sm hover:shadow-md",
                    "disabled:cursor-not-allowed",
                    slot.status === "available" &&
                      (slot.id === selectedSlot
                        ? "border-2 border-blue-500 bg-blue-100 transform scale-105"
                        : "border-2 border-green-500 bg-green-50 hover:bg-green-100"),
                    slot.status === "occupied" &&
                      "border-2 border-red-500 bg-red-50 opacity-60"
                  )}
                  title={slot.id}
                >
                  {slot.status === "occupied" ? (
                    <Car className="h-4 w-4 text-red-600" />
                  ) : slot.id === selectedSlot ? (
                    <Check className="h-4 w-4 text-blue-600" />
                  ) : (
                    <div className="h-4 w-4 rounded border-2 border-green-600"></div>
                  )}
                  <span className="mt-1 text-[10px]">{slot.id}</span>
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default MultiLevelParkingGrid;
