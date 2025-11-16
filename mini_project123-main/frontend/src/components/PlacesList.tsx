import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MapPin, Star, Navigation, ArrowLeft, Building2, Hotel, GraduationCap, Church } from "lucide-react";
import { placesData, Place } from "@/data/places";

interface PlacesListProps {
  category: 'malls' | 'hotels' | 'colleges' | 'temples';
  onSelectPlace: (place: Place) => void;
  onBack: () => void;
}

const categoryConfig = {
  malls: {
    title: "Shopping Malls",
    icon: Building2,
    color: "from-blue-500 to-indigo-500",
    bgColor: "from-blue-50 to-indigo-50"
  },
  hotels: {
    title: "Hotels",
    icon: Hotel,
    color: "from-green-500 to-teal-500",
    bgColor: "from-green-50 to-teal-50"
  },
  colleges: {
    title: "Colleges",
    icon: GraduationCap,
    color: "from-purple-500 to-pink-500",
    bgColor: "from-purple-50 to-pink-50"
  },
  temples: {
    title: "Temples",
    icon: Church,
    color: "from-orange-500 to-red-500",
    bgColor: "from-orange-50 to-red-50"
  }
};

export const PlacesList = ({ category, onSelectPlace, onBack }: PlacesListProps) => {
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const config = categoryConfig[category];
  const places = placesData[category];
  const Icon = config.icon;

  const handlePlaceSelect = (place: Place) => {
    setSelectedPlace(place);
    onSelectPlace(place);
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className={`inline-flex items-center gap-3 p-4 rounded-2xl bg-gradient-to-r ${config.bgColor} border border-white/50 shadow-lg`}>
          <div className={`p-3 rounded-xl bg-gradient-to-r ${config.color} shadow-lg`}>
            <Icon className="h-8 w-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
              {config.title}
            </h1>
            <p className="text-gray-600">Choose your destination</p>
          </div>
        </div>
      </div>

      {/* Back Button */}
      <div className="flex justify-start">
        <Button
          onClick={onBack}
          variant="outline"
          size="lg"
          className="flex items-center gap-2 px-6 py-3 hover:bg-gray-50 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Categories
        </Button>
      </div>

      {/* Places Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {places.map((place, index) => (
          <Card
            key={place.id}
            className="group cursor-pointer hover:shadow-xl transition-all duration-300 border border-gray-200 hover:border-gray-300 bg-white/80 backdrop-blur-sm"
            onClick={() => handlePlaceSelect(place)}
          >
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <CardTitle className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors line-clamp-2">
                    {place.name}
                  </CardTitle>
                  <CardDescription className="text-sm text-gray-600 mt-1 line-clamp-2">
                    {place.address}
                  </CardDescription>
                </div>
                <div className={`p-2 rounded-lg bg-gradient-to-r ${config.color} shadow-md`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              {/* Rating and Distance */}
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1">
                  <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                  <span className="text-sm font-medium text-gray-700">
                    {place.rating}
                  </span>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {place.distance}
                </Badge>
              </div>

              {/* Navigate Button */}
              <Button
                className={`w-full flex items-center gap-2 bg-gradient-to-r ${config.color} hover:opacity-90 transition-opacity`}
                size="lg"
              >
                <Navigation className="h-4 w-4" />
                Navigate Here
                <MapPin className="h-4 w-4 ml-auto" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Selected Place Info */}
      {selectedPlace && (
        <div className="fixed bottom-6 left-6 right-6 md:left-auto md:right-6 md:w-96 z-50">
          <Card className="bg-white shadow-2xl border-2 border-blue-200">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg bg-gradient-to-r ${config.color}`}>
                  <Icon className="h-5 w-5 text-white" />
                </div>
                <div className="flex-1">
                  <h3 className="font-bold text-gray-900">{selectedPlace.name}</h3>
                  <p className="text-sm text-gray-600">{selectedPlace.distance}</p>
                </div>
                <Button size="sm" className="bg-green-500 hover:bg-green-600">
                  <Navigation className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Stats */}
      <div className="text-center text-gray-600">
        <p className="text-sm">
          Showing {places.length} {config.title.toLowerCase()} in Chennai area
        </p>
      </div>
    </div>
  );
};
