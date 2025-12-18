import React, { useState } from 'react';
import { AlertTriangle, Phone, MessageCircle, X, ExternalLink, Heart, Shield } from 'lucide-react';
import { CRISIS_HELPLINES } from '../utils/constants';

interface EmergencySupportProps {
  onClose: () => void;
}

const EmergencySupport: React.FC<EmergencySupportProps> = ({ onClose }) => {
  const [showContactForm, setShowContactForm] = useState(false);
  const [trustedContact, setTrustedContact] = useState('');
  const [message, setMessage] = useState('');

  const handleContactTrusted = () => {
    if (trustedContact && message) {
      // In a real implementation, this would send an email/SMS
      console.log('Emergency contact alert sent to:', trustedContact);
      alert(`Alert sent to ${trustedContact}: "${message}"`);
      setShowContactForm(false);
      setTrustedContact('');
      setMessage('');
    }
  };

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-background border border-stressed/30 rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="sticky top-0 bg-stressed/10 border-b border-stressed/20 p-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-stressed/20 rounded-full">
              <Shield size={24} className="text-stressed" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-text">We're Here for You</h2>
              <p className="text-sm text-text/70">You don't have to face this alone</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 hover:bg-surface/80 rounded-full transition-colors"
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Important Notice */}
          <div className="bg-stressed/5 border border-stressed/20 rounded-xl p-4">
            <div className="flex items-start gap-3">
              <AlertTriangle size={20} className="text-stressed mt-0.5 flex-shrink-0" />
              <div className="text-sm">
                <p className="font-medium text-text mb-2">If you're in immediate danger:</p>
                <ul className="space-y-1 text-text/80">
                  <li>• Call emergency services (911 in US)</li>
                  <li>• Go to your nearest emergency room</li>
                  <li>• Call the crisis helplines below</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Crisis Helplines */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Phone size={18} className="text-primary" />
              Crisis Helplines
            </h3>
            <div className="space-y-3">
              {CRISIS_HELPLINES.map((helpline, index) => (
                <div 
                  key={index}
                  className="card hover:shadow-lg transition-all duration-300"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h4 className="font-medium text-text mb-1">{helpline.name}</h4>
                      <p className="text-sm text-text/70 mb-2">{helpline.description}</p>
                      <p className="text-primary font-semibold">{helpline.phone}</p>
                    </div>
                    <a 
                      href={helpline.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="p-2 hover:bg-surface/80 rounded-full transition-colors flex-shrink-0"
                      aria-label="Visit website"
                    >
                      <ExternalLink size={18} className="text-primary" />
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Contact Trusted Person */}
          <div>
            <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
              <Heart size={18} className="text-secondary" />
              Reach Out to Someone You Trust
            </h3>
            
            {!showContactForm ? (
              <button 
                onClick={() => setShowContactForm(true)}
                className="btn btn-primary w-full flex items-center justify-center gap-2"
              >
                <MessageCircle size={18} />
                Send Alert to Trusted Contact
              </button>
            ) : (
              <div className="card space-y-4">
                <div>
                  <label className="block text-sm font-medium text-text/70 mb-2">
                    Trusted Contact (Email or Phone)
                  </label>
                  <input
                    type="text"
                    value={trustedContact}
                    onChange={(e) => setTrustedContact(e.target.value)}
                    placeholder="friend@example.com or +1234567890"
                    className="w-full p-3 border border-neutral/20 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 bg-surface/50"
                  />
                </div>
                
                <div>
                  <label className="block text-sm font-medium text-text/70 mb-2">
                    Your Message
                  </label>
                  <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="I need support right now. Can we talk?"
                    rows={3}
                    className="w-full p-3 border border-neutral/20 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary/50 bg-surface/50"
                  />
                </div>

                <div className="flex gap-2">
                  <button 
                    onClick={handleContactTrusted}
                    disabled={!trustedContact || !message}
                    className="btn btn-primary flex-1 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    Send Alert
                  </button>
                  <button 
                    onClick={() => {
                      setShowContactForm(false);
                      setTrustedContact('');
                      setMessage('');
                    }}
                    className="btn btn-outline"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Self-Care Resources */}
          <div>
            <h3 className="text-lg font-semibold mb-4">Immediate Self-Care Steps</h3>
            <div className="card space-y-3 text-sm text-text/80">
              <p>✓ Take slow, deep breaths for 2 minutes</p>
              <p>✓ Step outside or look at nature if possible</p>
              <p>✓ Drink a glass of water</p>
              <p>✓ Call or message a friend or family member</p>
              <p>✓ Write down your feelings in a journal</p>
              <p>✓ Listen to calming music</p>
            </div>
          </div>

          {/* Professional Help */}
          <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
            <h4 className="font-medium text-text mb-2">Consider Professional Support</h4>
            <p className="text-sm text-text/70 mb-3">
              Mental health professionals can provide ongoing support and treatment.
            </p>
            <a
              href="https://www.psychologytoday.com/us/therapists"
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:underline text-sm flex items-center gap-1"
            >
              Find a therapist near you
              <ExternalLink size={14} />
            </a>
          </div>
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-surface/80 backdrop-blur-sm border-t border-neutral/20 p-4 text-center">
          <p className="text-sm text-text/70">
            You matter. Your life has value. Help is available.
          </p>
        </div>
      </div>
    </div>
  );
};

export default EmergencySupport;
