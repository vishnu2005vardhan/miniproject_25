import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Car, Navigation, ExternalLink, MapPin, AlertCircle } from "lucide-react";

// Google Maps API Key - Replace with your actual key
const GOOGLE_MAPS_API_KEY = "YOUR_GOOGLE_MAPS_API_KEY";

interface ParkedCarLocation {
  lat: number;
  lng: number;
  slotId: string;
  timestamp: number;
}

declare global {
  interface Window {
    google: any;
  }
}

export const NavigateToMyCar = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [directionsService, setDirectionsService] = useState<any>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<any>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [parkedLocation, setParkedLocation] = useState<ParkedCarLocation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [distance, setDistance] = useState<string>("");
  const [duration, setDuration] = useState<string>("");

  // Load Google Maps script dynamically
  const loadGoogleMapsScript = () => {
    return new Promise<void>((resolve, reject) => {
      if (window.google) {
        resolve();
        return;
      }

      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=geometry,directions`;
      script.async = true;
      script.defer = true;

      script.onload = () => resolve();
      script.onerror = () => reject(new Error("Failed to load Google Maps script"));

      document.head.appendChild(script);
    });
  };

  // Get user's current location
  const getUserLocation = (): Promise<{ lat: number; lng: number }> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error("Geolocation is not supported by this browser"));
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          });
        },
        (error) => {
          reject(new Error("Unable to retrieve your location"));
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 300000, // 5 minutes
        }
      );
    });
  };

  // Get parked car location from localStorage
  const getParkedLocation = (): ParkedCarLocation | null => {
    try {
      const stored = localStorage.getItem("smartpark_parked_car");
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.error("Error retrieving parked location:", error);
      return null;
    }
  };

  // Initialize map and directions
  const initializeMap = async () => {
    try {
      await loadGoogleMapsScript();

      const parkedLoc = getParkedLocation();
      if (!parkedLoc) {
        setError("No parked car location found. Please book a parking spot first.");
        setIsLoading(false);
        return;
      }

      setParkedLocation(parkedLoc);

      if (!mapRef.current) return;

      // Create map
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        zoom: 17,
        center: { lat: parkedLoc.lat, lng: parkedLoc.lng },
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
        styles: [
          {
            featureType: "poi",
            elementType: "labels",
            stylers: [{ visibility: "off" }],
          },
        ],
      });

      // Create directions service and renderer
      const directionsServiceInstance = new window.google.maps.DirectionsService();
      const directionsRendererInstance = new window.google.maps.DirectionsRenderer({
        map: mapInstance,
        suppressMarkers: true, // We'll add custom markers
        polylineOptions: {
          strokeColor: "#10b981", // Green for walking
          strokeWeight: 6,
          strokeOpacity: 0.8,
        },
        panel: null, // Remove the text directions panel
      });

      setMap(mapInstance);
      setDirectionsService(directionsServiceInstance);
      setDirectionsRenderer(directionsRendererInstance);

      // Get user location and show walking directions
      const userLoc = await getUserLocation();
      setUserLocation(userLoc);
      showWalkingDirections(userLoc, { lat: parkedLoc.lat, lng: parkedLoc.lng }, directionsServiceInstance, directionsRendererInstance, mapInstance);

    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to initialize map");
      setIsLoading(false);
    }
  };

  // Show walking directions with custom markers
  const showWalkingDirections = (
    origin: { lat: number; lng: number },
    dest: { lat: number; lng: number },
    service: any,
    renderer: any,
    mapInstance: any
  ) => {
    const request = {
      origin,
      destination: dest,
      travelMode: window.google.maps.TravelMode.WALKING,
      unitSystem: window.google.maps.UnitSystem.METRIC,
    };

    service.route(request, (result: any, status: any) => {
      if (status === window.google.maps.DirectionsStatus.OK) {
        renderer.setDirections(result);

        // Extract distance and duration
        const route = result.routes[0];
        if (route && route.legs && route.legs[0]) {
          const leg = route.legs[0];
          setDistance(leg.distance.text);
          setDuration(leg.duration.text);
        }

        // Add custom markers
        // User location marker (blue)
        new window.google.maps.Marker({
          position: origin,
          map: mapInstance,
          title: "Your Location",
          icon: {
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: "#3b82f6",
            fillOpacity: 1,
            strokeColor: "#ffffff",
            strokeWeight: 3,
          },
        });

        // Parked car marker (green car icon)
        new window.google.maps.Marker({
          position: dest,
          map: mapInstance,
          title: "Your Parked Car",
          icon: {
            path: "M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z",
            scale: 1.5,
            fillColor: "#10b981",
            fillOpacity: 1,
            strokeColor: "#ffffff",
            strokeWeight: 2,
            anchor: new window.google.maps.Point(12, 24),
          },
        });

        // Fit bounds to show both points
        const bounds = new window.google.maps.LatLngBounds();
        bounds.extend(origin);
        bounds.extend(dest);
        mapInstance.fitBounds(bounds);

        // Add some padding
        const listener = window.google.maps.event.addListener(mapInstance, "idle", () => {
          if (mapInstance.getZoom() > 18) mapInstance.setZoom(18);
          window.google.maps.event.removeListener(listener);
        });

        setIsLoading(false);
      } else {
        setError("Unable to calculate walking directions");
        setIsLoading(false);
      }
    });
  };

  // Open Google Maps app for walking navigation
  const openGoogleMapsApp = () => {
    if (parkedLocation) {
      const url = `https://www.google.com/maps/dir/?api=1&destination=${parkedLocation.lat},${parkedLocation.lng}&travelmode=walking`;
      window.open(url, "_blank");
    }
  };

  // Refresh directions
  const refreshDirections = () => {
    if (userLocation && parkedLocation) {
      setIsLoading(true);
      showWalkingDirections(userLocation, { lat: parkedLocation.lat, lng: parkedLocation.lng }, directionsService, directionsRenderer, map);
    }
  };

  useEffect(() => {
    initializeMap();
  }, []);

  if (!parkedLocation && !isLoading) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="min-h-screen flex items-center justify-center p-4"
      >
        <Card className="w-full max-w-md mx-auto">
          <CardContent className="pt-6">
            <div className="text-center">
              <AlertCircle className="h-16 w-16 text-yellow-500 mx-auto mb-4" />
              <h2 className="text-2xl font-bold mb-2">No Parked Car Found</h2>
              <p className="text-muted-foreground mb-6">
                You haven't parked your car yet. Please book a parking spot first.
              </p>
              <Button onClick={() => window.location.reload()} className="w-full">
                Go Back
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen p-4"
    >
      <Card className="w-full max-w-5xl mx-auto">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Car className="h-8 w-8 text-green-600" />
            <div>
              <CardTitle className="text-3xl font-bold">Navigate to Your Car</CardTitle>
              <CardDescription className="text-lg">
                Find your parked car with walking directions
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Parked Car Info */}
          {parkedLocation && (
            <div className="flex items-center justify-center gap-4 p-4 bg-green-50 rounded-xl border border-green-200">
              <Car className="h-8 w-8 text-green-600" />
              <div className="text-center">
                <div className="text-lg font-semibold text-green-800">Parking Slot: {parkedLocation.slotId}</div>
                <div className="text-sm text-green-600">
                  Parked on {new Date(parkedLocation.timestamp).toLocaleDateString()} at{" "}
                  {new Date(parkedLocation.timestamp).toLocaleTimeString()}
                </div>
              </div>
            </div>
          )}

          {/* Route Info */}
          {!isLoading && !error && (distance || duration) && (
            <div className="flex items-center justify-center gap-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{distance}</div>
                <div className="text-sm text-blue-600">Walking Distance</div>
              </div>
              <div className="w-px h-12 bg-blue-200"></div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{duration}</div>
                <div className="text-sm text-blue-600">Walking Time</div>
              </div>
            </div>
          )}

          {/* Map Container */}
          <div className="relative">
            <div
              ref={mapRef}
              className="w-full h-96 rounded-xl shadow-lg border border-gray-200"
              style={{ minHeight: "400px" }}
            />

            {isLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-80 rounded-xl">
                <div className="text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-500 mx-auto mb-4"></div>
                  <p className="text-gray-600">Loading map and calculating walking route...</p>
                </div>
              </div>
            )}

            {error && (
              <div className="absolute inset-0 flex items-center justify-center bg-white bg-opacity-90 rounded-xl">
                <div className="text-center text-red-600">
                  <MapPin className="h-12 w-12 mx-auto mb-4" />
                  <p className="font-medium">{error}</p>
                  <p className="text-sm mt-2">Please check your location permissions and try again.</p>
                </div>
              </div>
            )}
          </div>

          {/* Legend */}
          {!isLoading && !error && (
            <div className="flex flex-wrap gap-6 justify-center">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 rounded-full bg-blue-500 border-2 border-white shadow-sm"></div>
                <span className="text-sm font-medium">Your Location</span>
              </div>
              <div className="flex items-center gap-2">
                <Car className="w-4 h-4 text-green-500" />
                <span className="text-sm font-medium">Your Parked Car</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-1 bg-green-500 rounded"></div>
                <span className="text-sm font-medium">Walking Route</span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button
              onClick={refreshDirections}
              variant="outline"
              className="flex items-center gap-2 px-6 py-3"
              disabled={isLoading}
            >
              <Navigation className="h-4 w-4" />
              Refresh Route
            </Button>

            <Button
              onClick={openGoogleMapsApp}
              className="flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600"
            >
              <ExternalLink className="h-4 w-4" />
              Open in Google Maps
            </Button>
          </div>

          {/* Instructions */}
          <div className="text-center text-sm text-gray-600 space-y-2">
            <p>🗺️ Blue marker shows your current location</p>
            <p>🚗 Green car icon shows your parked vehicle</p>
            <p>🟢 Green route shows the walking path</p>
            <p>📱 Use "Open in Google Maps" for turn-by-turn walking directions</p>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
};
