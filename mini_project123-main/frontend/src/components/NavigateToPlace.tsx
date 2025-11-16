import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Navigation, ExternalLink, ArrowLeft } from "lucide-react";

// Google Maps API Key - Replace with your actual key
const GOOGLE_MAPS_API_KEY = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || "YOUR_GOOGLE_MAPS_API_KEY";

interface NavigateToPlaceProps {
  destination: {
    lat: number;
    lng: number;
    name: string;
  };
  onBack: () => void;
  onArrived: () => void;
}

declare global {
  interface Window {
    google: any;
  }
}

export const NavigateToPlace = ({ destination, onBack, onArrived }: NavigateToPlaceProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [directionsService, setDirectionsService] = useState<any>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<any>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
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

  // Initialize map and directions
  const initializeMap = async () => {
    try {
      await loadGoogleMapsScript();

      if (!mapRef.current) return;

      // Create map
      const mapInstance = new window.google.maps.Map(mapRef.current, {
        zoom: 15,
        center: destination,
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
          strokeColor: "#2563eb",
          strokeWeight: 6,
          strokeOpacity: 0.8,
        },
        panel: null, // Remove the text directions panel
      });

      setMap(mapInstance);
      setDirectionsService(directionsServiceInstance);
      setDirectionsRenderer(directionsRendererInstance);

      // Get user location and show directions
      const userLoc = await getUserLocation();
      setUserLocation(userLoc);
      showDirections(userLoc, destination, directionsServiceInstance, directionsRendererInstance, mapInstance);

    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to initialize map");
      setIsLoading(false);
    }
  };

  // Show directions with custom markers
  const showDirections = (
    origin: { lat: number; lng: number },
    dest: { lat: number; lng: number },
    service: any,
    renderer: any,
    mapInstance: any
  ) => {
    const request = {
      origin,
      destination: dest,
      travelMode: window.google.maps.TravelMode.DRIVING,
      drivingOptions: {
        departureTime: new Date(),
        trafficModel: 'best_guess'
      },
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

        // Destination marker (red)
        new window.google.maps.Marker({
          position: dest,
          map: mapInstance,
          title: destination.name,
          icon: {
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 10,
            fillColor: "#ef4444",
            fillOpacity: 1,
            strokeColor: "#ffffff",
            strokeWeight: 3,
          },
        });

        // Fit bounds to show both points
        const bounds = new window.google.maps.LatLngBounds();
        bounds.extend(origin);
        bounds.extend(dest);
        mapInstance.fitBounds(bounds);

        // Add some padding
        const listener = window.google.maps.event.addListener(mapInstance, "idle", () => {
          if (mapInstance.getZoom() > 16) mapInstance.setZoom(16);
          window.google.maps.event.removeListener(listener);
        });

        setIsLoading(false);
      } else {
        setError("Unable to calculate directions");
        setIsLoading(false);
      }
    });
  };

  // Open Google Maps app for turn-by-turn navigation
  const openGoogleMapsApp = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${destination.lat},${destination.lng}`;
    window.open(url, "_blank");
  };

  // Refresh directions
  const refreshDirections = () => {
    if (userLocation) {
      setIsLoading(true);
      showDirections(userLocation, destination, directionsService, directionsRenderer, map);
    }
  };

  useEffect(() => {
    initializeMap();
  }, []);

  return (
    <Card className="w-full max-w-5xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Button
              onClick={onBack}
              className="flex items-center gap-2"
            >
              <ArrowLeft className="h-4 w-4" />
              Back
            </Button>
            <div>
              <CardTitle className="text-2xl font-bold flex items-center gap-2">
                <Navigation className="h-6 w-6 text-blue-600" />
                Navigating to: {destination.name}
              </CardTitle>
              <CardDescription className="text-base mt-1">
                Follow the route to reach your destination
              </CardDescription>
            </div>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Route Info */}
        {!isLoading && !error && (distance || duration) && (
          <div className="flex items-center justify-center gap-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{distance}</div>
              <div className="text-sm text-blue-600">Distance</div>
            </div>
            <div className="w-px h-12 bg-blue-200"></div>
            <div className="text-center">
              <div className="text-2xl font-bold text-blue-600">{duration}</div>
              <div className="text-sm text-blue-600">Duration</div>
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
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                <p className="text-gray-600">Loading map and calculating route...</p>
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
              <div className="w-4 h-4 rounded-full bg-red-500 border-2 border-white shadow-sm"></div>
              <span className="text-sm font-medium">Destination</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-1 bg-blue-500 rounded"></div>
              <span className="text-sm font-medium">Driving Route</span>
            </div>
          </div>
        )}

        {/* Place Diagram */}
        <div className="flex justify-center">
          <div className="relative">
            <div className="w-64 h-32 border-4 border-gray-400 bg-gray-100 rounded-lg flex items-center justify-center shadow-lg">
              <div className="text-center">
                <div className="text-2xl font-bold text-gray-600 mb-1">{destination.name}</div>
                <div className="text-sm text-gray-500">Selected Destination</div>
              </div>
            </div>
            {/* Simple building outline */}
            <div className="absolute -top-2 -left-2 w-68 h-36 border-2 border-gray-300 rounded-lg bg-transparent"></div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={refreshDirections}
            disabled={isLoading}
            className="flex items-center gap-2 px-6 py-3"
          >
            <Navigation className="h-4 w-4" />
            Refresh Route
          </Button>

          <Button
            onClick={openGoogleMapsApp}
            className="flex items-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600"
          >
            <ExternalLink className="h-4 w-4" />
            Open in Google Maps
          </Button>

          <Button
            onClick={onArrived}
            className="flex items-center gap-2 px-6 py-3 bg-green-500 hover:bg-green-600"
          >
            <MapPin className="h-4 w-4" />
            I've Arrived
          </Button>
        </div>

        {/* Instructions */}
        <div className="text-center text-sm text-gray-600 space-y-2">
          <p>🗺️ Blue marker shows your current location</p>
          <p>🔴 Red marker shows your destination</p>
          <p>🛣️ Blue route shows the driving path</p>
          <p>📱 Use "Open in Google Maps" for turn-by-turn navigation</p>
        </div>
      </CardContent>
    </Card>
  );
};
