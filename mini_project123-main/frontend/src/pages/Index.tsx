import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { AuthForm } from "@/components/AuthForm";
import { LocationSelector } from "@/components/LocationSelector";
import { ParkingGridWithNavigation } from "@/components/ParkingGridWithNavigation";
import { BookingConfirmation } from "@/components/BookingConfirmation";
import { PlacesList } from "@/components/PlacesList";
import { CarNavigation } from "@/components/CarNavigation";
import { NavigateToPlace } from "@/components/NavigateToPlace";
import { NavigateToMyCar } from "@/components/NavigateToMyCar";
import Payment from "@/components/Payment";
import { Car, ArrowLeft, Zap, Shield, Clock, Sparkles } from "lucide-react";
import heroImage from "@/assets/parking-hero.jpg";
import { Place } from "@/data/places";

type AppState = "landing" | "auth" | "location" | "places" | "navigate" | "parking" | "navigation" | "confirmation" | "payment";

const Index = () => {
  const [appState, setAppState] = useState<AppState>("landing");
  const [selectedLocation, setSelectedLocation] = useState<string>("");
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [bookedSlot, setBookedSlot] = useState<string>("");
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleGetStarted = () => {
    setAppState("auth");
  };

  const handleAuthSuccess = () => {
    setAppState("location");
  };

  const handleSelectLocation = (location: string) => {
    setSelectedLocation(location);
    setAppState("places");
  };

  const handleSelectPlace = (place: Place) => {
    setSelectedPlace(place);
    setAppState("navigate");
  };

  const handleArrivedAtPlace = () => {
    setAppState("parking");
  };

  const handleBookSlot = (slotId: string) => {
    setBookedSlot(slotId);
    setAppState("confirmation");
  };

  const handleNavigateToCar = () => {
    setAppState("navigation");
  };

  const handleReset = () => {
    setAppState("location");
    setSelectedLocation("");
    setSelectedPlace(null);
    setBookedSlot("");
  };

  const handleGoToPayment = () => {
    setAppState("payment");
  };

  const getPreviousState = (currentState: AppState): AppState | null => {
    switch (currentState) {
      case 'auth': return 'landing';
      case 'location': return 'auth';
      case 'places': return 'location';
      case 'navigate': return 'places';
      case 'parking': return 'navigate';
      case 'confirmation': return 'parking';
      case 'payment': return 'confirmation';
      case 'navigation': return 'confirmation';
      default: return null;
    }
  };

  const handleBack = () => {
    const prevState = getPreviousState(appState);
    if (prevState) {
      setAppState(prevState);
    }
  };

  const handleBackToPlaces = () => {
    setAppState("places");
  };

  const handleBackToLocation = () => {
    setAppState("location");
  };

  if (appState === "landing") {
    return (
      <div className="min-h-screen bg-background">
        {/* Fixed Navbar */}
        <motion.nav
          initial={{ y: -100 }}
          animate={{ y: 0 }}
          transition={{ duration: 0.6 }}
          className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
            isScrolled
              ? 'glassmorphism shadow-premium'
              : 'bg-transparent'
          }`}
        >
          <div className="container mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <motion.div
                className="flex items-center gap-3"
                whileHover={{ scale: 1.05 }}
                transition={{ type: "spring", stiffness: 400, damping: 10 }}
              >
                <div className="p-2 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 shadow-lg">
                  <Car className="h-6 w-6 text-white" />
                </div>
                <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                  SmartPark
                </span>
              </motion.div>

              <div className="hidden md:flex items-center gap-8">
                <a href="#features" className="text-foreground/80 hover:text-foreground transition-colors font-medium">
                  Features
                </a>
                <a href="#about" className="text-foreground/80 hover:text-foreground transition-colors font-medium">
                  About
                </a>
              </div>
            </div>
          </div>
        </motion.nav>

        {/* Hero Section */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1 }}
          className="relative h-screen flex items-center justify-center overflow-hidden"
        >
          <div
            className="absolute inset-0 bg-cover bg-center"
            style={{
              backgroundImage: `url(${heroImage})`,
            }}
          >
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-900/90 via-blue-900/80 to-background/70" />
          </div>

          <div className="relative z-10 text-center px-4 max-w-5xl mx-auto">
            <motion.div
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.2, duration: 0.8 }}
              className="inline-flex items-center gap-2 glassmorphism text-indigo-300 px-6 py-3 rounded-full text-sm font-semibold mb-8 shadow-lg"
            >
              <Sparkles className="h-4 w-4" />
              Smart Parking Made Simple
            </motion.div>

            <motion.h1
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4, duration: 0.8 }}
              className="text-5xl md:text-7xl lg:text-8xl font-bold mb-8 bg-gradient-to-r from-white via-indigo-200 to-blue-200 bg-clip-text text-transparent leading-tight"
            >
              Find & Book Your Perfect Parking Spot
            </motion.h1>

            <motion.p
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6, duration: 0.8 }}
              className="text-xl md:text-2xl text-indigo-100 mb-12 max-w-3xl mx-auto leading-relaxed"
            >
              Real-time availability, instant booking, and seamless payments for hassle-free parking
            </motion.p>

            <motion.button
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.8, duration: 0.8 }}
              whileHover={{ scale: 1.05, boxShadow: "0 25px 50px -12px hsl(249 85% 65% / 0.5)" }}
              whileTap={{ scale: 0.95 }}
              onClick={handleGetStarted}
              className="px-10 py-5 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 text-white text-xl font-bold shadow-2xl hover:shadow-3xl transition-all duration-300 animate-float"
            >
              Get Started
            </motion.button>
          </div>
        </motion.div>

        {/* Features Section */}
        <motion.section
          id="features"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="py-24 px-4 bg-gradient-to-b from-background via-indigo-50/30 to-background"
        >
          <div className="max-w-7xl mx-auto">
            <motion.h2
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.6 }}
              viewport={{ once: true }}
              className="text-4xl md:text-5xl font-bold text-center mb-16 bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent"
            >
              Why Choose SmartPark?
            </motion.h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 lg:gap-12">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3, duration: 0.6 }}
                viewport={{ once: true }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="group glassmorphism rounded-2xl p-8 shadow-glass hover:shadow-premium transition-all duration-500 border border-white/20"
              >
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-r from-emerald-400 to-teal-500 flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Clock className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Real-Time Updates</h3>
                <p className="text-muted-foreground leading-relaxed text-lg">
                  See live parking availability and book instantly without waiting in queues
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.4, duration: 0.6 }}
                viewport={{ once: true }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="group glassmorphism rounded-2xl p-8 shadow-glass hover:shadow-premium transition-all duration-500 border border-white/20"
              >
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-r from-indigo-500 to-blue-500 flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Car className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Easy Navigation</h3>
                <p className="text-muted-foreground leading-relaxed text-lg">
                  Get turn-by-turn directions to your exact parking spot with interactive maps
                </p>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5, duration: 0.6 }}
                viewport={{ once: true }}
                whileHover={{ y: -10, scale: 1.02 }}
                className="group glassmorphism rounded-2xl p-8 shadow-glass hover:shadow-premium transition-all duration-500 border border-white/20"
              >
                <div className="h-16 w-16 rounded-2xl bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 transition-transform duration-300">
                  <Shield className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-2xl font-bold mb-4 text-foreground">Secure Payments</h3>
                <p className="text-muted-foreground leading-relaxed text-lg">
                  Pay seamlessly with UPI, cards, or digital wallets with bank-level security
                </p>
              </motion.div>
            </div>
          </div>
        </motion.section>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
      className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-blue-50"
    >
      <motion.header
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ duration: 0.6 }}
        className="glassmorphism border-b border-white/20 sticky top-0 z-40 shadow-glass"
      >
        <div className="container mx-auto px-6 py-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {appState !== "landing" && (
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleBack}
                className="p-2 rounded-xl glassmorphism text-foreground hover:bg-white/20 transition-all duration-300 shadow-glass"
              >
                <ArrowLeft className="h-5 w-5" />
              </motion.button>
            )}
            <motion.div
              className="flex items-center gap-3"
              whileHover={{ scale: 1.05 }}
              transition={{ type: "spring", stiffness: 400, damping: 10 }}
            >
              <div className="p-2.5 rounded-xl bg-gradient-to-r from-indigo-500 to-blue-500 shadow-lg">
                <Car className="h-6 w-6 text-white" />
              </div>
              <span className="text-2xl font-bold bg-gradient-to-r from-indigo-600 to-blue-600 bg-clip-text text-transparent">
                SmartPark
              </span>
            </motion.div>
          </div>
          {appState !== "auth" && (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={handleReset}
              className="px-4 py-2 rounded-xl glassmorphism text-foreground font-medium hover:bg-white/20 transition-all duration-300 shadow-glass"
            >
              New Booking
            </motion.button>
          )}
        </div>
      </motion.header>

      <main className="container mx-auto px-6 py-12">
        <motion.div
          key={appState}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.4 }}
        >
          {appState === "auth" && <AuthForm onAuthSuccess={handleAuthSuccess} />}
          {appState === "location" && (
            <LocationSelector onSelectLocation={handleSelectLocation} />
          )}
          {appState === "places" && (
            <PlacesList
              category={selectedLocation as 'malls' | 'hotels' | 'colleges' | 'temples'}
              onSelectPlace={handleSelectPlace}
              onBack={handleBackToPlaces}
            />
          )}
          {appState === "navigate" && selectedPlace && (
            <NavigateToPlace
              destination={{
                lat: selectedPlace.lat,
                lng: selectedPlace.lng,
                name: selectedPlace.name
              }}
              onBack={handleBackToLocation}
              onArrived={handleArrivedAtPlace}
            />
          )}
          {appState === "parking" && (
            <ParkingGridWithNavigation location={selectedLocation} onBookSlot={handleBookSlot} />
          )}
          {appState === "navigation" && (
            <NavigateToMyCar />
          )}
          {appState === "confirmation" && (
            <BookingConfirmation
              slotId={bookedSlot}
              location={selectedLocation}
              onReset={handleReset}
              onProceedToPayment={() => setAppState("payment")}
            />
          )}
          {appState === "payment" && (
            <Payment
              slotId={bookedSlot}
              location={selectedLocation}
              onPaymentSuccess={() => {
                // Payment successful - show final confirmation message
                alert("Payment Successful! 🎉 Thank you for your booking.");
                // Reset to landing page or show final state
                setAppState("landing");
              }}
            />
          )}
        </motion.div>
      </main>
    </motion.div>
  );
};

export default Index;
