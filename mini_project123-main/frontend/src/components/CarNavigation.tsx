import { useEffect, useRef, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { MapPin, Navigation, ExternalLink } from "lucide-react";

// Google Maps API Key - Replace with your actual key
const GOOGLE_MAPS_API_KEY = "YOUR_GOOGLE_MAPS_API_KEY";

interface CarNavigationProps {
  parkedLocation: {
    lat: number;
    lng: number;
  };
}

declare global {
  interface Window {
    google: any;
  }
}

export const CarNavigation = ({ parkedLocation }: CarNavigationProps) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<any>(null);
  const [directionsService, setDirectionsService] = useState<any>(null);
  const [directionsRenderer, setDirectionsRenderer] = useState<any>(null);
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load Google Maps script dynamically
  const loadGoogleMapsScript = () => {
    return new Promise<void>((resolve, reject) => {
      if (window.google) {
        resolve();
        return;
      }

      const script = document.createElement("script");
      script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=geometry`;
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
        zoom: 16,
        center: parkedLocation,
        mapTypeControl: false,
        streetViewControl: false,
        fullscreenControl: false,
      });

      // Create directions service and renderer
      const directionsServiceInstance = new window.google.maps.DirectionsService();
      const directionsRendererInstance = new window.google.maps.DirectionsRenderer({
        map: mapInstance,
        suppressMarkers: true, // We'll add custom markers
        polylineOptions: {
          strokeColor: "#3b82f6",
          strokeWeight: 5,
          strokeOpacity: 0.8,
        },
      });

      setMap(mapInstance);
      setDirectionsService(directionsServiceInstance);
      setDirectionsRenderer(directionsRendererInstance);

      // Get user location and show directions
      const userLoc = await getUserLocation();
      setUserLocation(userLoc);
      showDirections(userLoc, parkedLocation, directionsServiceInstance, directionsRendererInstance, mapInstance);

    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to initialize map");
      setIsLoading(false);
    }
  };

  // Show directions with custom markers
  const showDirections = (
    origin: { lat: number; lng: number },
    destination: { lat: number; lng: number },
    service: any,
    renderer: any,
    mapInstance: any
  ) => {
    const request = {
      origin,
      destination,
      travelMode: window.google.maps.TravelMode.WALKING,
    };

    service.route(request, (result: any, status: any) => {
      if (status === window.google.maps.DirectionsStatus.OK) {
        renderer.setDirections(result);

        // Add custom markers
        // User location marker
        new window.google.maps.Marker({
          position: origin,
          map: mapInstance,
          title: "Your Location",
          icon: {
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: "#ef4444",
            fillOpacity: 1,
            strokeColor: "#ffffff",
            strokeWeight: 2,
          },
        });

        // Car location marker
        new window.google.maps.Marker({
          position: destination,
          map: mapInstance,
          title: "Your Parked Car",
          icon: {
            path: window.google.maps.SymbolPath.CIRCLE,
            scale: 8,
            fillColor: "#10b981",
            fillOpacity: 1,
            strokeColor: "#ffffff",
            strokeWeight: 2,
          },
        });

        // Fit bounds to show both points
        const bounds = new window.google.maps.LatLngBounds();
        bounds.extend(origin);
        bounds.extend(destination);
        mapInstance.fitBounds(bounds);

        setIsLoading(false);
      } else {
        setError("Unable to calculate directions");
        setIsLoading(false);
      }
    });
  };

  // Open Google Maps app for turn-by-turn navigation
  const openGoogleMapsApp = () => {
    const url = `https://www.google.com/maps/dir/?api=1&destination=${parkedLocation.lat},${parkedLocation.lng}`;
    window.open(url, "_blank");
  };

  useEffect(() => {
    initializeMap();
  }, []);

  return (
    <Card className="w-full max-w-4xl mx-auto">
      <CardHeader>
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-xl bg-gradient-to-r from-blue-500 to-indigo-500 shadow-lg">
            <Navigation className="h-6 w-6 text-white" />
          </div>
          <div>
            <CardTitle className="text-2xl font-bold">Navigate to Your Car</CardTitle>
            <CardDescription className="text-base">
              Find your parked vehicle with live directions
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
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
                <p className="text-gray-600">Loading map and getting directions...</p>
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
              <div className="w-4 h-4 rounded-full bg-red-500 border-2 border-white shadow-sm"></div>
              <span className="text-sm font-medium">Your Location</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-4 h-4 rounded-full bg-green-500 border-2 border-white shadow-sm"></div>
              <span className="text-sm font-medium">Your Parked Car</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-6 h-1 bg-blue-500 rounded"></div>
              <span className="text-sm font-medium">Walking Route</span>
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button
            onClick={initializeMap}
            variant="outline"
            className="flex items-center gap-2 px-6 py-3"
            disabled={isLoading}
          >
            <Navigation className="h-4 w-4" />
            Refresh Directions
          </Button>

          <Button
            onClick={openGoogleMapsApp}
            className="flex items-center gap-2 px-6 py-3 bg-blue-500 hover:bg-blue-600"
          >
            <ExternalLink className="h-4 w-4" />
            Open in Google Maps
          </Button>
        </div>

        {/* Instructions */}
        <div className="text-center text-sm text-gray-600 space-y-2">
          <p>📍 Your current location is shown in red</p>
          <p>🚗 Your parked car is shown in green</p>
          <p>🗺️ Blue line shows the walking path to your vehicle</p>
        </div>
      </CardContent>
    </Card>
  );
};
