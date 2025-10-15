import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Heart } from 'lucide-react';

interface WellnessAlertProps {
  isOpen: boolean;
  onClose: () => void;
}

const WellnessAlert: React.FC<WellnessAlertProps> = ({ isOpen, onClose }) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <>
          <motion.div
            className="fixed inset-0 bg-black/50 z-40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
          />
          
          <motion.div
            className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 p-5 bg-surface rounded-xl shadow-lg z-50 card"
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.9, opacity: 0 }}
            transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          >
            <button 
              onClick={onClose} 
              className="absolute top-2 right-2 p-1 rounded-full hover:bg-neutral/10"
            >
              <X size={18} />
            </button>
            
            <div className="flex flex-col items-center text-center">
              <div className="w-16 h-16 rounded-full bg-stressed/10 flex items-center justify-center mb-4">
                <Heart className="text-stressed" size={32} />
              </div>
              
              <h3 className="text-lg font-medium mb-2">Take a Moment for Yourself</h3>
              
              <p className="text-text/70 text-sm mb-4">
                We've noticed you've been experiencing some difficult emotions lately. Remember to be kind to yourself.
              </p>
              
              <div className="w-full grid grid-cols-2 gap-2 mb-4">
                <button className="btn btn-primary">
                  <span>Quick Breathe</span>
                </button>
                <button className="btn btn-outline">
                  <span>Meditation</span>
                </button>
              </div>
              
              <a href="#" className="text-xs text-primary hover:underline">
                Need professional support?
              </a>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
};

export default WellnessAlert;