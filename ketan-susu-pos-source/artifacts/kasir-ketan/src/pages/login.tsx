import { useState } from "react";
import { useLocation } from "wouter";
import { useAppContext } from "@/context/AppContext";
import { motion } from "framer-motion";
import { Check } from "lucide-react";

export default function Login() {
  const [pin, setPin] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState(false);
  const { login } = useAppContext();
  const [, setLocation] = useLocation();

  const handleKeyPress = (digit: string) => {
    if (error) setError(false);
    if (pin.length < 6) {
      const newPin = pin + digit;
      setPin(newPin);
      if (newPin.length === 6) {
        checkPin(newPin);
      }
    }
  };

  const handleBackspace = () => {
    if (error) setError(false);
    setPin(pin.slice(0, -1));
  };

  const checkPin = (enteredPin: string) => {
    const success = login(enteredPin, remember);
    if (success) {
      setLocation("/dashboard");
    } else {
      setError(true);
      setTimeout(() => setPin(""), 500);
    }
  };

  return (
    <div className="min-h-[100dvh] flex flex-col bg-primary text-primary-foreground max-w-md mx-auto relative overflow-hidden">
      <div className="flex-1 flex flex-col items-center justify-center px-6">
        <motion.div 
          initial={{ y: -20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          className="text-center mb-12"
        >
          <h1 className="text-3xl font-bold text-accent tracking-tight mb-2">Kasir Ketan</h1>
          <h2 className="text-xl font-medium text-white tracking-wide">Susu Amanda</h2>
        </motion.div>

        <motion.div 
          animate={error ? { x: [-10, 10, -10, 10, 0] } : {}}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <div className="flex gap-4 justify-center mb-4">
            {[...Array(6)].map((_, i) => (
              <div 
                key={i} 
                className={`w-4 h-4 rounded-full border-2 transition-all duration-200 ${
                  i < pin.length 
                    ? "bg-accent border-accent scale-110" 
                    : error ? "border-destructive" : "border-muted"
                }`} 
              />
            ))}
          </div>
          <div className="h-6 text-center">
            {error && <span className="text-destructive font-medium">PIN salah</span>}
          </div>
        </motion.div>

        <div className="w-full max-w-[280px] grid grid-cols-3 gap-4 mb-8">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              onClick={() => handleKeyPress(num.toString())}
              className="h-16 rounded-2xl bg-secondary/10 hover:bg-secondary/20 active:scale-95 transition-all text-2xl font-semibold text-white flex items-center justify-center"
            >
              {num}
            </button>
          ))}
          <div className="h-16"></div>
          <button
            onClick={() => handleKeyPress("0")}
            className="h-16 rounded-2xl bg-secondary/10 hover:bg-secondary/20 active:scale-95 transition-all text-2xl font-semibold text-white flex items-center justify-center"
          >
            0
          </button>
          <button
            onClick={handleBackspace}
            className="h-16 rounded-2xl bg-secondary/10 hover:bg-secondary/20 active:scale-95 transition-all text-xl font-semibold text-white flex items-center justify-center"
          >
            Hapus
          </button>
        </div>

        <button 
          onClick={() => setRemember(!remember)}
          className="flex items-center gap-3 text-muted-foreground hover:text-white transition-colors p-2"
        >
          <div className={`w-5 h-5 rounded flex items-center justify-center border ${remember ? "bg-accent border-accent text-primary" : "border-muted-foreground"}`}>
            {remember && <Check size={14} strokeWidth={3} />}
          </div>
          <span className="text-sm font-medium">Ingat saya</span>
        </button>
      </div>
      
      <div className="py-6 text-center text-muted-foreground text-xs font-medium">
        v1.0.0
      </div>
    </div>
  );
}
