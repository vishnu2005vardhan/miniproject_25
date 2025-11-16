import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Car, Check } from "lucide-react";
import { cn } from "@/lib/utils";

interface ParkingGridProps {
  location: string;
  onBookSlot: (slotId: string) => void;
}

type SlotStatus = "available" | "occupied" | "selected";

interface Slot {
  id: string;
  status: SlotStatus;
  level: string;
  section: string;
}

const generateSlots = (location: string): Slot[] => {
  const prefix = location.substring(0, 3).toUpperCase();
  const slots: Slot[] = [];

  for (let level = 1; level <= 3; level++) {
    for (const section of ["A", "B", "C"]) {
      for (let num = 1; num <= 12; num++) {
        const slotId = `${prefix}-L${level}-${section}${num.toString().padStart(2, "0")}`;
        const status: SlotStatus = Math.random() > 0.6 ? "occupied" : "available";
        slots.push({
          id: slotId,
          status,
          level: `Level ${level}`,
          section: `Section ${section}`,
        });
      }
    }
  }

  return slots;
};

export const ParkingGrid = ({ location, onBookSlot }: ParkingGridProps) => {
  const [slots, setSlots] = useState<Slot[]>(generateSlots(location));
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);

  const handleSlotClick = (slotId: string, status: SlotStatus) => {
    if (status === "occupied") return;

    setSlots((prev) =>
      prev.map((slot) => ({
        ...slot,
        status:
          slot.id === slotId
            ? slot.status === "selected"
              ? "available"
              : "selected"
            : slot.status === "selected"
            ? "available"
            : slot.status,
      }))
    );

    setSelectedSlot(slotId === selectedSlot ? null : slotId);
  };

  const availableCount = slots.filter((s) => s.status === "available").length;
  const occupiedCount = slots.filter((s) => s.status === "occupied").length;

  return (
    <div className="w-full max-w-7xl mx-auto">
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">Available Parking Spots</CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            Select an available spot to book your parking at temple, hotel, malls, school
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-4 mb-6">
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-green-500 bg-green-100 rounded"></div>
              <span className="text-sm">Available ({availableCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-red-500 bg-red-100 rounded"></div>
              <span className="text-sm">Occupied ({occupiedCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 border-2 border-blue-500 bg-blue-100 rounded"></div>
              <span className="text-sm">Selected</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {["Level 1", "Level 2", "Level 3"].map((level) => (
        <Card key={level} className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl font-semibold">{level}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-12 gap-3">
              {slots
                .filter((slot) => slot.level === level)
                .map((slot) => (
                  <button
                    key={slot.id}
                    onClick={() => handleSlotClick(slot.id, slot.status)}
                    disabled={slot.status === "occupied"}
                    className={cn(
                      "aspect-square rounded-md flex flex-col items-center justify-center text-xs font-medium transition-all duration-200 shadow-sm hover:shadow-md",
                      "disabled:cursor-not-allowed",
                      slot.status === "available" &&
                        "border-2 border-green-500 bg-green-50 hover:bg-green-100",
                      slot.status === "occupied" &&
                        "border-2 border-red-500 bg-red-50 opacity-60",
                      slot.status === "selected" &&
                        "border-2 border-blue-500 bg-blue-100 transform scale-105"
                    )}
                    title={slot.id}
                  >
                    {slot.status === "occupied" ? (
                      <Car className="h-4 w-4 text-red-600" />
                    ) : slot.status === "selected" ? (
                      <Check className="h-4 w-4 text-blue-600" />
                    ) : (
                      <div className="h-4 w-4 rounded border-2 border-green-600"></div>
                    )}
                    <span className="mt-1 text-[10px]">
                      {slot.id.split("-").pop()}
                    </span>
                  </button>
                ))}
            </div>
          </CardContent>
        </Card>
      ))}

      {selectedSlot && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
          <Card>
            <CardContent className="flex items-center gap-4 p-4">
              <div>
                <p className="text-sm font-medium">Selected Slot: {selectedSlot}</p>
              </div>
              <Button
                onClick={() => onBookSlot(selectedSlot)}
                className="px-6 py-2 bg-blue-500 hover:bg-blue-600 text-white font-medium rounded-md"
              >
                Book Now
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
};
