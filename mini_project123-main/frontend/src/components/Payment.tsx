import { useState } from "react";
import { motion } from "framer-motion";
import { CreditCard, CheckCircle, Smartphone, Loader2, Edit3, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

// Interface for Payment component props
interface PaymentProps {
  slotId: string;
  location: string;
  onPaymentSuccess: () => void; // Callback when payment completes
}

const Payment = ({ slotId, location, onPaymentSuccess }: PaymentProps) => {
  const [upiId, setUpiId] = useState<string>("");
  const [selectedUPI, setSelectedUPI] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [upiIdEntered, setUpiIdEntered] = useState(false);
  const [isEditingUpiId, setIsEditingUpiId] = useState(false);

  // Hardcoded amount for demo (can be passed as prop later)
  const amount = 150;

  // UPI options with their display names and icons
  const upiOptions = [
    { id: "phonepe", name: "PhonePe", icon: "📱" },
    { id: "gpay", name: "Google Pay", icon: "🎯" },
    { id: "paytm", name: "Paytm", icon: "💰" },
  ];

  // Validate UPI ID format
  const isValidUpiId = (upi: string) => {
    return upi.includes('@') && upi.length > 3;
  };

  // Handle UPI ID entry and continue
  const handleUpiIdContinue = () => {
    if (isValidUpiId(upiId)) {
      setUpiIdEntered(true);
    }
  };

  // Handle UPI selection and start payment process
  const handleUPIPayment = (upiId: string) => {
    setSelectedUPI(upiId);
    setIsProcessing(true);

    // Simulate payment processing for 5 seconds
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);

      // Call success callback after showing success message
      setTimeout(() => {
        onPaymentSuccess();
      }, 3000); // Show success for 3 seconds before proceeding
    }, 5000);
  };

  // Handle wallet payment
  const handleWalletPayment = () => {
    setSelectedUPI("wallet");
    setIsProcessing(true);

    // Simulate payment processing for 5 seconds
    setTimeout(() => {
      setIsProcessing(false);
      setIsSuccess(true);

      // Call success callback after showing success message
      setTimeout(() => {
        onPaymentSuccess();
      }, 3000); // Show success for 3 seconds before proceeding
    }, 5000);
  };

  // Reset to selection screen (for demo purposes)
  const handleReset = () => {
    setSelectedUPI(null);
    setIsProcessing(false);
    setIsSuccess(false);
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="max-w-md mx-auto bg-white rounded-2xl shadow-xl p-8 border border-gray-100"
    >
      {/* Header */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
          className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full mb-4 shadow-lg"
        >
          <CreditCard className="h-8 w-8 text-white" />
        </motion.div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Complete Payment</h2>
        <p className="text-gray-600">Choose your preferred UPI app</p>
      </div>

      {/* UPI ID Entry */}
      {!upiIdEntered && !isProcessing && !isSuccess && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="space-y-4"
        >
          <h3 className="text-lg font-semibold text-gray-900 text-center mb-6">Enter UPI ID</h3>
          <div className="space-y-4">
            <Input
              type="text"
              placeholder="Enter your UPI ID (example: name@upi)"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="w-full h-12 text-lg border-2 border-gray-300 focus:border-blue-500 rounded-lg px-4"
            />
            <Button
              onClick={handleUpiIdContinue}
              disabled={!isValidUpiId(upiId)}
              className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Continue
            </Button>
          </div>
        </motion.div>
      )}

      {/* Payment Details with UPI ID */}
      {upiIdEntered && !selectedUPI && !isProcessing && !isSuccess && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3, duration: 0.5 }}
          className="bg-gray-50 rounded-xl p-6 border border-gray-200 mb-6"
        >
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Payment Summary</h3>
            <Button
              onClick={() => setIsEditingUpiId(true)}
              variant="ghost"
              size="sm"
              className="text-blue-600 hover:text-blue-800"
            >
              <Edit3 className="h-4 w-4 mr-1" />
              Edit
            </Button>
          </div>
          <div className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-gray-600">UPI ID:</span>
              <span className="font-medium text-gray-900">{upiId}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Location:</span>
              <span className="font-medium text-gray-900 capitalize">{location}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-gray-600">Slot ID:</span>
              <span className="font-medium text-gray-900">{slotId}</span>
            </div>
            <div className="border-t border-gray-300 pt-3 flex justify-between items-center">
              <span className="text-lg font-semibold text-gray-900">Total Amount:</span>
              <span className="text-2xl font-bold text-blue-600">₹{amount}</span>
            </div>
          </div>
        </motion.div>
      )}

      {/* Edit UPI ID Modal */}
      {isEditingUpiId && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
        >
          <div className="bg-white rounded-xl p-6 m-4 max-w-sm w-full">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Edit UPI ID</h3>
            <Input
              type="text"
              placeholder="Enter your UPI ID"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              className="w-full h-12 text-lg border-2 border-gray-300 focus:border-blue-500 rounded-lg px-4 mb-4"
            />
            <div className="flex gap-3">
              <Button
                onClick={() => setIsEditingUpiId(false)}
                variant="outline"
                className="flex-1"
              >
                Cancel
              </Button>
              <Button
                onClick={() => {
                  if (isValidUpiId(upiId)) {
                    setIsEditingUpiId(false);
                  }
                }}
                disabled={!isValidUpiId(upiId)}
                className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
              >
                Save
              </Button>
            </div>
          </div>
        </motion.div>
      )}

      {/* Payment Methods Selection */}
      {upiIdEntered && !selectedUPI && !isProcessing && !isSuccess && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.4, duration: 0.5 }}
          className="space-y-4"
        >
          <h3 className="text-lg font-semibold text-gray-900 text-center mb-6">Choose Payment Method</h3>

          {/* SmartPark Wallet */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.5, duration: 0.3 }}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            <Button
              onClick={handleWalletPayment}
              className="w-full h-16 bg-white hover:bg-gray-50 border-2 border-gray-200 hover:border-blue-300 text-gray-900 font-medium rounded-xl transition-all duration-300 shadow-sm hover:shadow-md flex items-center justify-start px-6"
            >
              <Wallet className="h-6 w-6 mr-4 text-green-600" />
              <div className="text-left">
                <div className="text-lg font-medium">SmartPark Wallet</div>
                <div className="text-sm text-gray-600">Use balance from in-app wallet</div>
              </div>
            </Button>
          </motion.div>

          {/* UPI Apps */}
          {upiOptions.map((option, index) => (
            <motion.div
              key={option.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.6 + index * 0.1, duration: 0.3 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Button
                onClick={() => handleUPIPayment(option.id)}
                className="w-full h-16 bg-white hover:bg-gray-50 border-2 border-gray-200 hover:border-blue-300 text-gray-900 font-medium rounded-xl transition-all duration-300 shadow-sm hover:shadow-md flex items-center justify-start px-6"
              >
                <span className="text-2xl mr-4">{option.icon}</span>
                <span className="text-lg">{option.name}</span>
              </Button>
            </motion.div>
          ))}
        </motion.div>
      )}

      {/* Processing Animation */}
      {isProcessing && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="text-center py-8"
        >
          <motion.div
            animate={{ rotate: 360 }}
            transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
            className="inline-flex items-center justify-center w-16 h-16 bg-blue-100 rounded-full mb-4"
          >
            <Loader2 className="h-8 w-8 text-blue-600" />
          </motion.div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Processing Payment</h3>
          <p className="text-gray-600 mb-4">Please wait while we process your payment...</p>
          <div className="flex items-center justify-center">
            {selectedUPI === "wallet" ? (
              <>
                <Wallet className="h-6 w-6 text-green-600 mr-2" />
                <span className="text-sm text-gray-600">Processing wallet payment</span>
              </>
            ) : (
              <>
                <Smartphone className="h-6 w-6 text-blue-600 mr-2" />
                <span className="text-sm text-gray-600">Redirecting to {upiOptions.find(opt => opt.id === selectedUPI)?.name}</span>
              </>
            )}
          </div>
        </motion.div>
      )}

      {/* Success Message */}
      {isSuccess && (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.3 }}
          className="text-center py-8"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
            className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4"
          >
            <CheckCircle className="h-8 w-8 text-green-600" />
          </motion.div>
          <h3 className="text-xl font-semibold text-green-900 mb-2">✅ Payment Successful!</h3>
          <p className="text-green-700 mb-2">Amount Paid: ₹{amount}</p>
          <p className="text-green-700">Thank you for your booking 🙏</p>
        </motion.div>
      )}

      {/* Integration Notes */}
      <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
        <h4 className="text-sm font-semibold text-blue-900 mb-2">💡 Integration Notes:</h4>
        <ul className="text-xs text-blue-800 space-y-1">
          <li>• This is a simulated UPI payment flow for demo purposes</li>
          <li>• To connect with real UPI gateway: Replace simulation with actual UPI intent calls</li>
          <li>• Add proper error handling and payment verification</li>
          <li>• Integrate with backend for payment confirmation</li>
        </ul>
      </div>
    </motion.div>
  );
};

export default Payment;
