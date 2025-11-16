import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { motion } from "framer-motion";
import { Check, MapPin, Clock, QrCode, Car, ArrowRight, Navigation, Sparkles } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { cn } from "@/lib/utils";
import { useState, useEffect } from "react";

interface BookingConfirmationProps {
  slotId: string;
  location: string;
  onReset: () => void;
  onProceedToPayment?: () => void; // Optional callback for payment flow
}

// Grid and pathfinding constants - adjust these for layout tuning
const GRID_ROWS = 4; // 4 rows of slots per section
const GRID_COLS = 3; // 3 columns of slots per section
const SECTIONS = 3; // A, B, C
const SLOT_SIZE = 25; // Approximate slot size in SVG units
const LANE_SPACING = 30; // Spacing between lanes (centers of lanes)
const SLOT_PADDING = 15; // Padding around slots to avoid collision
const SVG_WIDTH = 400;
const SVG_HEIGHT = 300;

// A* pathfinding types
interface Node {
  x: number;
  y: number;
  f: number;
  g: number;
  h: number;
  parent?: Node;
}

function manhattanDistance(a: Node, b: Node): number {
  return Math.abs(a.x - b.x) + Math.abs(a.y - b.y);
}

function getNeighbors(node: Node, grid: boolean[][]): Node[] {
  const neighbors: Node[] = [];
  const dirs = [[0, 1], [1, 0], [0, -1], [-1, 0]]; // Right, Down, Left, Up

  for (const [dx, dy] of dirs) {
    const nx = node.x + dx;
    const ny = node.y + dy;
    if (nx >= 0 && nx < grid[0].length && ny >= 0 && ny < grid.length && !grid[ny][nx]) {
      neighbors.push({ x: nx, y: ny, f: 0, g: 0, h: 0 });
    }
  }
  return neighbors;
}

function aStar(start: Node, goal: Node, grid: boolean[][]): Node[] {
  const openSet: Node[] = [start];
  const closedSet: Set<string> = new Set();

  while (openSet.length > 0) {
    openSet.sort((a, b) => a.f - b.f);
    const current = openSet.shift()!;
    const key = `${current.x},${current.y}`;

    if (current.x === goal.x && current.y === goal.y) {
      const path: Node[] = [];
      let temp: Node | undefined = current;
      while (temp) {
        path.unshift(temp);
        temp = temp.parent;
      }
      return path;
    }

    closedSet.add(key);

    for (const neighbor of getNeighbors(current, grid)) {
      const nKey = `${neighbor.x},${neighbor.y}`;
      if (closedSet.has(nKey)) continue;

      const tentativeG = current.g + 1;
      const existing = openSet.find(n => n.x === neighbor.x && n.y === neighbor.y);

      if (!existing || tentativeG < existing.g) {
        neighbor.g = tentativeG;
        neighbor.h = manhattanDistance(neighbor, goal);
        neighbor.f = neighbor.g + neighbor.h;
        neighbor.parent = current;

        if (!existing) {
          openSet.push(neighbor);
        }
      }
    }
  }
  return []; // No path found
}

export const BookingConfirmation = ({ slotId, location, onReset, onProceedToPayment }: BookingConfirmationProps) => {
  const [isNavigating, setIsNavigating] = useState(false);
  const [navigationCompleted, setNavigationCompleted] = useState(false);

  useEffect(() => {
    if (isNavigating) {
      const timer = setTimeout(() => {
        setNavigationCompleted(true);
      }, 3000); // Animation duration
      return () => clearTimeout(timer);
    }
  }, [isNavigating]);

  const bookingTime = new Date().toLocaleTimeString();
  const locationName = location.charAt(0).toUpperCase() + location.slice(1);

  // Parse slot details for visual map
  const slotParts = slotId.split("-");
  const level = slotParts[1]?.replace("L", "") || "1";
  const section = slotParts[2]?.charAt(0) || "A";
  const slotNum = slotParts[2]?.substring(1) || "01";

  // Generate visual parking layout
  const sections = ["A", "B", "C"];
  const slotsPerSection = 12;

  // Compute grid for pathfinding
  const gridRows = GRID_ROWS * 2 + 1; // Lanes between rows
  const gridCols = GRID_COLS * 2 + 1; // Lanes between columns
  const grid: boolean[][] = Array(gridRows).fill(null).map(() => Array(gridCols).fill(false));

  // Mark blocked areas around slots
  for (let sec = 0; sec < SECTIONS; sec++) {
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        const slotCenterX = sec * (GRID_COLS * LANE_SPACING) + col * LANE_SPACING;
        const slotCenterY = row * LANE_SPACING;

        // Block grid nodes within padding of slot center
        for (let gy = 0; gy < gridRows; gy++) {
          for (let gx = 0; gx < gridCols; gx++) {
            const nodeX = gx * (LANE_SPACING / 2);
            const nodeY = gy * (LANE_SPACING / 2);
            if (Math.abs(nodeX - slotCenterX) < SLOT_PADDING && Math.abs(nodeY - slotCenterY) < SLOT_PADDING) {
              grid[gy][gx] = true;
            }
          }
        }
      }
    }
  }

  // Entrance position (center top)
  const entranceX = (SVG_WIDTH / 2);
  const entranceY = 20;

  // Target slot position
  const sectionIndex = sections.indexOf(section);
  const slotIndex = parseInt(slotNum) - 1;
  const slotRow = Math.floor(slotIndex / GRID_COLS);
  const slotCol = slotIndex % GRID_COLS;
  const targetX = sectionIndex * (GRID_COLS * LANE_SPACING) + slotCol * LANE_SPACING;
  const targetY = slotRow * LANE_SPACING;

  // Find nearest grid nodes
  const startNode: Node = { x: Math.round(entranceX / (LANE_SPACING / 2)), y: Math.round(entranceY / (LANE_SPACING / 2)), f: 0, g: 0, h: 0 };
  const goalNode: Node = { x: Math.round(targetX / (LANE_SPACING / 2)), y: Math.round(targetY / (LANE_SPACING / 2)), f: 0, g: 0, h: 0 };

  // Compute path
  const path = aStar(startNode, goalNode, grid);

  // Convert path to SVG points
  const pathPoints = path.map(node => `${node.x * (LANE_SPACING / 2)},${node.y * (LANE_SPACING / 2)}`).join(' ');

  // Generate directional arrows along the path
  const arrows = [];
  for (let i = 0; i < path.length - 1; i++) {
    const current = path[i];
    const next = path[i + 1];
    const dx = next.x - current.x;
    const dy = next.y - current.y;
    let arrow = '';
    let rotation = 0;
    if (dx > 0) { arrow = '→'; rotation = 0; }
    else if (dx < 0) { arrow = '←'; rotation = 180; }
    else if (dy > 0) { arrow = '↓'; rotation = 90; }
    else if (dy < 0) { arrow = '↑'; rotation = -90; }

    arrows.push({
      x: current.x * (LANE_SPACING / 2),
      y: current.y * (LANE_SPACING / 2),
      arrow,
      rotation
    });
  }

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6 }}
      className="w-full max-w-7xl mx-auto grid lg:grid-cols-2 gap-8"
    >
      {/* Booking Details Card */}
      <motion.div
        initial={{ opacity: 0, x: -50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
      >
        <Card className="glassmorphism border border-white/20 shadow-premium h-full">
          <CardHeader className="text-center pb-6">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.4, duration: 0.5, type: "spring", stiffness: 200 }}
              className="mx-auto mb-6 h-20 w-20 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 flex items-center justify-center shadow-lg"
            >
              <Check className="h-10 w-10 text-white" />
            </motion.div>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
              Booking Confirmed!
            </CardTitle>
            <CardDescription className="text-lg">Your parking spot has been reserved</CardDescription>
          </CardHeader>
          <CardContent className="space-y-8">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6, duration: 0.6 }}
              className="glassmorphism rounded-2xl p-6 space-y-6 border border-indigo-200/30"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 shadow-lg">
                    <MapPin className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-sm font-semibold text-foreground">Location</span>
                </div>
                <div className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 text-white font-bold text-sm shadow-lg">
                  {locationName}
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 shadow-lg">
                    <QrCode className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-sm font-semibold text-foreground">Slot ID</span>
                </div>
                <span className="text-xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
                  {slotId}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 shadow-lg">
                    <Clock className="h-5 w-5 text-white" />
                  </div>
                  <span className="text-sm font-semibold text-foreground">Booked At</span>
                </div>
                <span className="text-sm font-medium text-muted-foreground">{bookingTime}</span>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8, duration: 0.6 }}
              className="glassmorphism border-2 border-indigo-200/50 rounded-2xl p-8 text-center"
            >
              <p className="text-sm text-muted-foreground mb-6 font-medium">
                Show this QR code at the entrance
              </p>
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="flex justify-center p-4 bg-white rounded-xl shadow-lg"
              >
                <QRCodeSVG value={`${slotId}-${Date.now().toString(36)}`} size={180} />
              </motion.div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1, duration: 0.6 }}
              className="glassmorphism rounded-2xl p-6 border border-amber-200/50"
            >
              <p className="font-bold mb-4 text-foreground flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-500" />
                Important Instructions:
              </p>
              <ul className="space-y-3 text-muted-foreground">
                <li className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-gradient-to-r from-indigo-500 to-blue-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-white">1</span>
                  </div>
                  Show this QR code at the parking entrance
                </li>
                <li className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-gradient-to-r from-emerald-500 to-teal-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-white">2</span>
                  </div>
                  Your slot is reserved for 15 minutes
                </li>
                <li className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-white">3</span>
                  </div>
                  Scan QR code again at exit for payment
                </li>
                <li className="flex items-start gap-3">
                  <div className="h-6 w-6 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <span className="text-xs font-bold text-white">4</span>
                  </div>
                  Parking rate: ₹20/hour
                </li>
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 1.2, duration: 0.6 }}
              className="grid grid-cols-1 md:grid-cols-2 gap-4"
            >
              {!navigationCompleted && (
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    onClick={() => setIsNavigating(true)}
                    className="w-full h-14 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 hover:from-blue-600 hover:to-indigo-600 text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    Navigate to Slot
                  </Button>
                </motion.div>
              )}
              {navigationCompleted && onProceedToPayment && (
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    onClick={onProceedToPayment}
                    className="w-full h-14 rounded-xl bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    Proceed to Payment
                  </Button>
                </motion.div>
              )}
              <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                <Button
                  onClick={() => window.location.reload()} // Temporary: reload to restart flow
                  className="w-full h-14 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 hover:from-indigo-600 hover:to-blue-600 text-white font-bold text-lg shadow-lg hover:shadow-xl transition-all duration-300"
                >
                  Book Another Spot
                </Button>
              </motion.div>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Visual Navigation Map Card */}
      <motion.div
        initial={{ opacity: 0, x: 50 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3, duration: 0.6 }}
      >
        <Card className="glassmorphism border border-white/20 shadow-premium h-full">
          <CardHeader className="pb-6">
            <div className="flex items-center gap-3">
              <div className="p-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 shadow-lg">
                <Navigation className="h-6 w-6 text-white" />
              </div>
              <div>
                <CardTitle className="text-2xl font-bold text-foreground">Navigate to Your Spot</CardTitle>
                <CardDescription className="text-base">Follow the path to reach your parking spot</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5, duration: 0.6 }}
              className="glassmorphism rounded-2xl p-8 border border-indigo-200/30"
            >
              <div className="text-center mb-6">
                <p className="text-lg font-bold text-foreground">Level {level} - Section {section}</p>
                <p className="text-sm text-muted-foreground mt-2">Slot {slotNum}</p>
              </div>

              {/* Parking Layout Visualization */}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.7, duration: 0.6 }}
                className="relative glassmorphism rounded-2xl p-6 border-2 border-indigo-200/50 shadow-inner"
              >
                {/* Entrance Marker */}
                <motion.div
                  initial={{ y: -20, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.9, duration: 0.5 }}
                  className="absolute left-1/2 -translate-x-1/2 -top-3 z-10"
                >
                  <div className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 shadow-lg">
                    <ArrowRight className="h-4 w-4 rotate-90" />
                    ENTRANCE
                  </div>
                </motion.div>

                {/* Orthogonal Path SVG */}
                {isNavigating && (
                  <svg
                    className="absolute inset-0 w-full h-full z-0 pointer-events-none"
                    viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
                    preserveAspectRatio="none"
                  >
                    {/* Path polyline */}
                    <polyline
                      points={pathPoints}
                      stroke="url(#pathGradient)"
                      strokeWidth="6"
                      fill="none"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      className="drop-shadow-lg"
                    />

                    {/* Directional arrows along the path */}
                    {arrows.map((arrow, index) => (
                      <text
                        key={index}
                        x={arrow.x}
                        y={arrow.y}
                        fontSize="12"
                        fill="#ef4444"
                        textAnchor="middle"
                        dominantBaseline="middle"
                        transform={`rotate(${arrow.rotation} ${arrow.x} ${arrow.y})`}
                        className="font-bold"
                      >
                        {arrow.arrow}
                      </text>
                    ))}

                    {/* Gradient definitions */}
                    <defs>
                      <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                        <stop offset="0%" stopColor="#10b981" />
                        <stop offset="50%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#8b5cf6" />
                      </linearGradient>
                    </defs>
                  </svg>
                )}

                {/* Animated Orange Dot */}
                {isNavigating && path.length > 1 && (
                  <motion.div
                    className="absolute z-20 w-4 h-4 bg-orange-500 rounded-full shadow-lg"
                    initial={{ x: path[0].x * (LANE_SPACING / 2) - 8, y: path[0].y * (LANE_SPACING / 2) - 8 }}
                    animate={{
                      x: path.map(p => p.x * (LANE_SPACING / 2) - 8),
                      y: path.map(p => p.y * (LANE_SPACING / 2) - 8),
                    }}
                    transition={{
                      duration: 3,
                      ease: "linear",
                      repeat: 0,
                    }}
                  />
                )}

                {/* Parking Sections */}
                <div className="grid grid-cols-3 gap-6 mt-16 relative z-10">
                  {sections.map((sec, secIndex) => (
                    <motion.div
                      key={sec}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 1.3 + secIndex * 0.1, duration: 0.5 }}
                      className="space-y-3"
                    >
                      <div className="text-center">
                        <span className="text-sm font-bold glassmorphism px-3 py-2 rounded-xl text-foreground shadow-sm">
                          Section {sec}
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {Array.from({ length: slotsPerSection }).map((_, idx) => {
                          const slotNumber = (idx + 1).toString().padStart(2, "0");
                          const isYourSpot = sec === section && slotNumber === slotNum;

                          return (
                            <motion.div
                              key={idx}
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ delay: 1.5 + secIndex * 0.1 + idx * 0.02, duration: 0.3 }}
                              className={cn(
                                "aspect-square rounded-xl flex items-center justify-center text-[10px] font-bold transition-all duration-300 shadow-sm",
                                isYourSpot
                                  ? "bg-gradient-to-r from-indigo-500 to-blue-500 text-white shadow-premium border-2 border-indigo-300 relative animate-pulse"
                                  : "glassmorphism border border-gray-200/50 text-muted-foreground hover:border-gray-300"
                              )}
                            >
                              {isYourSpot && (
                                <>
                                  <motion.div
                                    initial={{ scale: 0 }}
                                    animate={{ scale: 1 }}
                                    transition={{ delay: 2, duration: 0.4, type: "spring" }}
                                    className="absolute inset-0 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-xl animate-ping opacity-30"
                                  />
                                  <Car className="h-4 w-4 relative z-10" />
                                </>
                              )}
                              {!isYourSpot && slotNumber}
                            </motion.div>
                          );
                        })}
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Legend */}
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 2.2, duration: 0.6 }}
                  className="flex items-center justify-center gap-6 mt-6 pt-6 border-t border-indigo-200/30 relative z-10"
                >
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-4 bg-gradient-to-r from-indigo-500 to-blue-500 rounded-lg animate-pulse shadow-lg" />
                    <span className="text-sm font-semibold text-foreground">Your Spot</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="h-4 w-4 glassmorphism border border-gray-200/50 rounded-lg shadow-sm" />
                    <span className="text-sm font-semibold text-muted-foreground">Other Slots</span>
                  </div>
                </motion.div>
              </motion.div>

              {/* Direction Instructions */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 2.4, duration: 0.6 }}
                className="mt-8 space-y-4"
              >
                <div className="flex items-start gap-4 text-sm">
                  <div className="h-8 w-8 rounded-xl bg-gradient-to-r from-emerald-400 to-teal-500 flex items-center justify-center flex-shrink-0 shadow-lg">
                    <span className="text-sm font-bold text-white">1</span>
                  </div>
                  <p className="text-muted-foreground font-medium leading-relaxed">Enter from main entrance</p>
                </div>
                <div className="flex items-start gap-4 text-sm">
                  <div className="h-8 w-8 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 flex items-center justify-center flex-shrink-0 shadow-lg">
                    <span className="text-sm font-bold text-white">2</span>
                  </div>
                  <p className="text-muted-foreground font-medium leading-relaxed">Go to Level {level}</p>
                </div>
                <div className="flex items-start gap-4 text-sm">
                  <div className="h-8 w-8 rounded-xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center flex-shrink-0 shadow-lg">
                    <span className="text-sm font-bold text-white">3</span>
                  </div>
                  <p className="text-muted-foreground font-medium leading-relaxed">Navigate to Section {section}</p>
                </div>
                <div className="flex items-start gap-4 text-sm">
                  <div className="h-8 w-8 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 flex items-center justify-center flex-shrink-0 shadow-lg">
                    <Car className="h-4 w-4 text-white" />
                  </div>
                  <p className="text-foreground font-bold leading-relaxed">Park at Slot {slotNum}</p>
                </div>
              </motion.div>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
};
