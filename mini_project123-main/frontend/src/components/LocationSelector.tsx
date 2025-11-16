import { MapPin, Building2, Church, GraduationCap, Hotel } from "lucide-react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";

interface LocationSelectorProps {
  onSelectLocation: (location: string) => void;
}

const locations = [
  {
    id: "malls",
    name: "Shopping Mall",
    icon: Building2,
    description: "Multi-level parking with 500+ spots",
    available: 87,
  },
  {
    id: "temples",
    name: "Temple",
    icon: Church,
    description: "Visitor parking area",
    available: 43,
  },
  {
    id: "colleges",
    name: "College Campus",
    icon: GraduationCap,
    description: "Student & faculty parking",
    available: 124,
  },
  {
    id: "hotels",
    name: "Hotel",
    icon: Hotel,
    description: "Guest parking facility",
    available: 32,
  },
];

export const LocationSelector = ({ onSelectLocation }: LocationSelectorProps) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
      className="w-full max-w-7xl mx-auto"
    >
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2, duration: 0.6 }}
        className="mb-12 text-center"
      >
        <h2 className="text-4xl md:text-5xl font-bold mb-4 bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
          Select Parking Location
        </h2>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Choose your destination to find available parking spots
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {locations.map((location, index) => {
          const Icon = location.icon;
          return (
            <motion.div
              key={location.id}
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1, duration: 0.6 }}
              whileHover={{ y: -8, scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Card
                className="cursor-pointer glassmorphism border border-white/20 shadow-glass hover:shadow-premium transition-all duration-500 group h-full"
                onClick={() => onSelectLocation(location.id)}
              >
                <CardHeader className="text-center pb-4">
                  <motion.div
                    className="mx-auto mb-6 h-20 w-20 rounded-2xl bg-gradient-to-r from-indigo-500 to-blue-500 flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300"
                    whileHover={{ rotate: 5 }}
                  >
                    <Icon className="h-10 w-10 text-white" />
                  </motion.div>
                  <CardTitle className="text-2xl font-bold text-foreground mb-2">{location.name}</CardTitle>
                  <CardDescription className="text-base">{location.description}</CardDescription>
                </CardHeader>
                <CardContent className="text-center pt-0">
                  <motion.div
                    className="flex items-center justify-center gap-3 glassmorphism px-4 py-3 rounded-xl border border-emerald-200/50"
                    whileHover={{ scale: 1.05 }}
                  >
                    <MapPin className="h-5 w-5 text-emerald-600" />
                    <span className="text-sm font-bold text-emerald-700">
                      {location.available} spots available
                    </span>
                  </motion.div>
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>
    </motion.div>
  );
};
