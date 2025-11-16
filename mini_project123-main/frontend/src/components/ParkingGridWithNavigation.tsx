import React, { useEffect, useRef, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Car, Check, MapPin, Zap, Bike, Building2 } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface ParkingGridWithNavigationProps {
  location: string;
  onBookSlot?: (slotId: string) => void;
  bookedSlot?: string;
}

type SlotStatus = "available" | "occupied" | "selected" | "booked";
type SlotType = "car" | "car-ev" | "two-wheeler" | "two-wheeler-ev";

interface Slot {
  id: string;
  status: SlotStatus;
  level: string;
  section: string;
  row: number;
  col: number;
  type: SlotType;
}

interface Arrow {
  id: string;
  direction: 'up' | 'down' | 'left' | 'right';
  row: number;
  col: number;
}

interface ChargingStation {
  id: string;
  level: string;
  x: number;
  y: number;
}

const generateSlotsForLevel = (location: string, level: number, bookedSlotId?: string): Slot[] => {
  const prefix = location.substring(0, 3).toUpperCase();
  const slots: Slot[] = [];

  // Car slots: 4 rows x 9 columns (3 sections of 3 columns each)
  for (let row = 0; row < 4; row++) {
    for (let col = 0; col < 9; col++) {
      const sectionIndex = Math.floor(col / 3);
      const sections = ['A', 'B', 'C'];
      const section = sections[sectionIndex];
      const slotNum = (col % 3) + 1 + (row * 3);

      if (slotNum <= 12) {
        const slotId = `${prefix}-B${level}-${section}${slotNum.toString().padStart(2, "0")}`;
        const isEVSection = section === 'C';
        const type: SlotType = isEVSection ? "car-ev" : "car";
        const status: SlotStatus = slotId === bookedSlotId ? "booked" : (Math.random() > 0.6 ? "occupied" : "available");

        slots.push({
          id: slotId,
          status,
          level: `BASEMENT ${level}`,
          section: `Section ${section}`,
          row,
          col,
          type,
        });
      }
    }
  }

  // Two-wheeler slots: 1 row x 10 columns at the bottom
  for (let col = 0; col < 10; col++) {
    const slotNum = col + 1;
    const slotId = `${prefix}-B${level}-TW${slotNum.toString().padStart(2, "0")}`;
    const isEVSlot = col >= 7; // Last 3 slots are EV
    const type: SlotType = isEVSlot ? "two-wheeler-ev" : "two-wheeler";
    const status: SlotStatus = slotId === bookedSlotId ? "booked" : (Math.random() > 0.5 ? "occupied" : "available");

    slots.push({
      id: slotId,
      status,
      level: `BASEMENT ${level}`,
      section: "Two-Wheeler",
      row: 4, // Below car slots
      col,
      type,
    });
  }

  return slots;
};

const generateChargingStations = (level: number): ChargingStation[] => {
  const stations: ChargingStation[] = [];

  // Charging stations near Section C (EV car slots)
  stations.push({
    id: `charge-B${level}-C1`,
    level: `BASEMENT ${level}`,
    x: 8.5, // Near Section C
    y: 1.5,
  });
  stations.push({
    id: `charge-B${level}-C2`,
    level: `BASEMENT ${level}`,
    x: 8.5,
    y: 3.5,
  });

  // Two-wheeler charging stations
  stations.push({
    id: `charge-B${level}-TW1`,
    level: `BASEMENT ${level}`,
    x: 9.5, // Near two-wheeler EV slots
    y: 4.5,
  });

  return stations;
};

export const ParkingGridWithNavigation: React.FC<ParkingGridWithNavigationProps> = ({
  location,
  onBookSlot,
  bookedSlot
}) => {
  const [currentLevel, setCurrentLevel] = useState<number>(1);
  const [slots, setSlots] = useState<Slot[]>(generateSlotsForLevel(location, 1, bookedSlot));
  const [chargingStations, setChargingStations] = useState<ChargingStation[]>(generateChargingStations(1));
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [arrows, setArrows] = useState<Arrow[]>([]);
  const [dotPosition, setDotPosition] = useState<{ row: number; col: number } | null>(null);
  const animationRef = useRef<NodeJS.Timeout | null>(null);
  const dotRef = useRef<HTMLDivElement>(null);

  // Handle level change
  const handleLevelChange = (level: number) => {
    setCurrentLevel(level);
    setSlots(generateSlotsForLevel(location, level, bookedSlot));
    setChargingStations(generateChargingStations(level));
    setSelectedSlot(null);
    setArrows([]);
    setDotPosition(null);
  };

  // Entrance position (bottom-left)
  const entranceRow = 4;
  const entranceCol = 0;

  // Calculate path from entrance to booked slot
  const calculatePath = (bookedSlot: Slot): Arrow[] => {
    const path: Arrow[] = [];
    let currentRow = entranceRow;
    let currentCol = entranceCol;

    // Move up to the row of the booked slot
    while (currentRow > bookedSlot.row) {
      path.push({
        id: `arrow-${currentRow}-${currentCol}-up`,
        direction: 'up',
        row: currentRow,
        col: currentCol
      });
      currentRow--;
    }

    // Move right to the column of the booked slot
    while (currentCol < bookedSlot.col) {
      path.push({
        id: `arrow-${currentRow}-${currentCol}-right`,
        direction: 'right',
        row: currentRow,
        col: currentCol
      });
      currentCol++;
    }

    return path;
  };

  // Update navigation when booked slot changes
  useEffect(() => {
    if (bookedSlot) {
      const bookedSlotObj = slots.find(slot => slot.id === bookedSlot);
      if (bookedSlotObj) {
        const newArrows = calculatePath(bookedSlotObj);
        setArrows(newArrows);
      }
    } else {
      setArrows([]);
      setDotPosition(null);
    }
  }, [slots, bookedSlot]);

  // Animate dot along the path
  useEffect(() => {
    if (arrows.length === 0 || !bookedSlot) return;

    const animateDot = () => {
      let step = 0;
      const pathPoints = [
        { row: entranceRow, col: entranceCol }, // Start at entrance
        ...arrows.map(arrow => ({ row: arrow.row, col: arrow.col })),
        // End at booked slot
        slots.find(slot => slot.status === 'booked')!
      ];

      const moveDot = () => {
        if (step < pathPoints.length) {
          setDotPosition(pathPoints[step]);
          step++;
          setTimeout(moveDot, 500); // Pause 0.5s at each point
        } else {
          // Reset animation after reaching the end
          setDotPosition(null);
        }
      };

      moveDot();
    };

    // Start animation every 4 seconds
    animationRef.current = setInterval(animateDot, 4000);

    return () => {
      if (animationRef.current) {
        clearInterval(animationRef.current);
      }
    };
  }, [arrows, slots, bookedSlot]);

  const handleSlotClick = (slotId: string, status: SlotStatus) => {
    if (status === "occupied" || status === "booked") return;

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
  const bookedCount = slots.filter((s) => s.status === "booked").length;

  return (
    <div className="w-full max-w-7xl mx-auto">
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="text-2xl font-bold">
            {bookedSlot ? "Your Booked Parking Spot & Navigation" : "Smart Parking Navigation"}
          </CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            {bookedSlot
              ? "Navigate from entrance to your booked parking spot with live path animation"
              : "Select an available spot to book your parking"
            }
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
            <div className="flex items-center gap-2">
              <Car className="w-4 h-4 text-purple-600" />
              <span className="text-sm">Booked ({bookedCount})</span>
            </div>
            <div className="flex items-center gap-2">
              <Zap className="w-4 h-4 text-yellow-600" />
              <span className="text-sm">EV Charging</span>
            </div>
            <div className="flex items-center gap-2">
              <Bike className="w-4 h-4 text-orange-600" />
              <span className="text-sm">Two-Wheeler</span>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs value={currentLevel.toString()} onValueChange={(value) => handleLevelChange(parseInt(value))} className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="1">BASEMENT 1</TabsTrigger>
          <TabsTrigger value="2">BASEMENT 2</TabsTrigger>
          <TabsTrigger value="3">BASEMENT 3</TabsTrigger>
        </TabsList>

        {[1, 2, 3].map((level) => (
          <TabsContent key={level} value={level.toString()}>
            <Card className="mb-8">
              <CardHeader>
                <CardTitle className="text-xl font-semibold">BASEMENT {level} - Parking Layout</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  {/* Car Parking Grid - 4 rows x 9 columns */}
                  <div className="grid grid-cols-9 gap-2 mb-4">
                    {slots.filter(slot => slot.type === 'car' || slot.type === 'car-ev').map((slot) => (
                      <button
                        key={slot.id}
                        onClick={() => handleSlotClick(slot.id, slot.status)}
                        disabled={slot.status === "occupied" || slot.status === "booked"}
                        className={cn(
                          "aspect-square rounded-md flex flex-col items-center justify-center text-xs font-medium transition-all duration-200 shadow-sm hover:shadow-md relative",
                          "disabled:cursor-not-allowed",
                          slot.type === 'car-ev' && slot.status === "available" && "border-2 border-blue-500 bg-blue-50",
                          slot.type === 'car-ev' && slot.status === "booked" && "border-2 border-red-500 bg-red-100",
                          slot.status === "available" && slot.type !== 'car-ev' &&
                            "border-2 border-green-500 bg-green-50 hover:bg-green-100",
                          slot.status === "occupied" &&
                            "border-2 border-red-500 bg-red-50 opacity-60",
                          slot.status === "selected" &&
                            "border-2 border-blue-500 bg-blue-100 transform scale-105",
                          slot.status === "booked" && slot.type !== 'car-ev' &&
                            "border-2 border-purple-500 bg-purple-100"
                        )}
                        title={slot.id}
                      >
                        {slot.status === "occupied" ? (
                          <Car className="h-4 w-4 text-red-600" />
                        ) : slot.status === "selected" ? (
                          <Check className="h-4 w-4 text-blue-600" />
                        ) : slot.status === "booked" ? (
                          <Car className={slot.type === 'car-ev' ? "h-4 w-4 text-red-600" : "h-4 w-4 text-purple-600"} />
                        ) : (
                          <div className="h-4 w-4 rounded border-2 border-green-600"></div>
                        )}
                        {slot.type === 'car-ev' && slot.status === 'available' && (
                          <Zap className="absolute top-0 right-0 h-3 w-3 text-blue-600" />
                        )}
                        <span className="mt-1 text-[10px]">
                          {slot.id.split("-").pop()}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Two-Wheeler Parking Grid - 1 row x 10 columns, smaller */}
                  <div className="grid grid-cols-10 gap-1 mb-4">
                    {slots.filter(slot => slot.type === 'two-wheeler' || slot.type === 'two-wheeler-ev').map((slot) => (
                      <button
                        key={slot.id}
                        onClick={() => handleSlotClick(slot.id, slot.status)}
                        disabled={slot.status === "occupied" || slot.status === "booked"}
                        className={cn(
                          "h-8 rounded-md flex flex-col items-center justify-center text-xs font-medium transition-all duration-200 shadow-sm hover:shadow-md relative",
                          "disabled:cursor-not-allowed",
                          slot.type === 'two-wheeler-ev' && slot.status === "available" && "border-2 border-yellow-500 bg-yellow-50",
                          slot.type === 'two-wheeler-ev' && slot.status === "booked" && "border-2 border-red-500 bg-red-100",
                          slot.status === "available" && slot.type !== 'two-wheeler-ev' &&
                            "border-2 border-green-500 bg-green-50 hover:bg-green-100",
                          slot.status === "occupied" &&
                            "border-2 border-red-500 bg-red-50 opacity-60",
                          slot.status === "selected" &&
                            "border-2 border-blue-500 bg-blue-100 transform scale-105",
                          slot.status === "booked" && slot.type !== 'two-wheeler-ev' &&
                            "border-2 border-purple-500 bg-purple-100"
                        )}
                        title={slot.id}
                      >
                        {slot.status === "occupied" ? (
                          <Bike className="h-3 w-3 text-red-600" />
                        ) : slot.status === "selected" ? (
                          <Check className="h-3 w-3 text-blue-600" />
                        ) : slot.status === "booked" ? (
                          <Bike className={slot.type === 'two-wheeler-ev' ? "h-3 w-3 text-red-600" : "h-3 w-3 text-purple-600"} />
                        ) : (
                          <div className="h-3 w-3 rounded border-2 border-green-600"></div>
                        )}
                        {slot.type === 'two-wheeler-ev' && slot.status === 'available' && (
                          <Zap className="absolute top-0 right-0 h-2 w-2 text-yellow-600" />
                        )}
                        <span className="mt-1 text-[8px]">
                          {slot.id.split("-").pop()}
                        </span>
                      </button>
                    ))}
                  </div>

                  {/* Entrance */}
                  <div className="absolute bottom-0 left-0 transform -translate-x-1/2 translate-y-1/2">
                    <Button variant="outline" size="sm" className="bg-green-500 text-white border-green-500 hover:bg-green-600">
                      <MapPin className="h-4 w-4 mr-1" />
                      ENTRANCE
                    </Button>
                  </div>

                  {/* Charging Stations */}
                  {chargingStations.map((station) => (
                    <div
                      key={station.id}
                      className="absolute text-yellow-600 z-5"
                      style={{
                        top: `${(station.y * 100) / 4}%`,
                        left: `${(station.x * 100) / 9}%`,
                        transform: 'translate(-50%, -50%)'
                      }}
                    >
                      <Zap className="h-6 w-6" />
                    </div>
                  ))}

                  {/* Navigation Arrows */}
                  {bookedSlot && arrows.map((arrow) => (
                    <div
                      key={arrow.id}
                      className="absolute text-3xl font-bold text-blue-600 z-10 border-2 border-blue-600 bg-blue-100 rounded p-1"
                      style={{
                        top: `${(arrow.row * 100) / 4}%`,
                        left: `${(arrow.col * 100) / 9}%`,
                        transform: 'translate(-50%, -50%)'
                      }}
                    >
                      {arrow.direction === 'up' && '↑'}
                      {arrow.direction === 'down' && '↓'}
                      {arrow.direction === 'left' && '←'}
                      {arrow.direction === 'right' && '→'}
                    </div>
                  ))}

                  {/* Animated Dot */}
                  {bookedSlot && dotPosition && (
                    <div
                      ref={dotRef}
                      className="absolute w-4 h-4 bg-red-500 rounded-full z-20 transition-all duration-500 border-2 border-red-700 shadow-lg"
                      style={{
                        top: `${(dotPosition.row * 100) / 4}%`,
                        left: `${(dotPosition.col * 100) / 9}%`,
                        transform: 'translate(-50%, -50%)'
                      }}
                    />
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>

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

      {/* Blueprint Link */}
      <div className="mt-8 text-center">
        <Link to="/blueprint">
          <Button className="px-6 py-3 bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all duration-300">
            <Building2 className="h-5 w-5 mr-2" />
            View Parking Blueprint
          </Button>
        </Link>
      </div>
    </div>
  );
};
