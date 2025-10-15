import React, { useState, useEffect } from 'react';
import { Shield, ShieldCheck, ShieldX, Globe, Settings } from 'lucide-react';

interface SiteControlsProps {
  className?: string;
}

const SiteControls: React.FC<SiteControlsProps> = ({ className = '' }) => {
  const [currentSite, setCurrentSite] = useState<string | null>(null);
  const [sitePermission, setSitePermission] = useState<'allow' | 'deny' | 'default'>('default');
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Get current tab hostname
    if (typeof chrome !== 'undefined' && chrome.runtime) {
      chrome.runtime.sendMessage({ type: 'getCurrentTab' }, (response) => {
        if (response?.hostname) {
          setCurrentSite(response.hostname);
          
          // Check current permission for this site
          chrome.storage.local.get(['allowedSites', 'deniedSites'], (result) => {
            const allowedSites = result.allowedSites || [];
            const deniedSites = result.deniedSites || [];
            
            if (allowedSites.includes(response.hostname)) {
              setSitePermission('allow');
            } else if (deniedSites.includes(response.hostname)) {
              setSitePermission('deny');
            } else {
              setSitePermission('default');
            }
            setIsLoading(false);
          });
        } else {
          setIsLoading(false);
        }
      });
    } else {
      setIsLoading(false);
    }
  }, []);

  const updateSitePermission = (action: 'allow' | 'deny' | 'remove') => {
    if (!currentSite) return;
    
    setIsLoading(true);
    chrome.runtime.sendMessage({
      type: 'updateSitePermission',
      hostname: currentSite,
      action
    }, (response) => {
      if (response?.success) {
        if (action === 'remove') {
          setSitePermission('default');
        } else {
          setSitePermission(action);
        }
      }
      setIsLoading(false);
    });
  };

  const getPermissionIcon = () => {
    switch (sitePermission) {
      case 'allow':
        return <ShieldCheck size={16} className="text-green-500" />;
      case 'deny':
        return <ShieldX size={16} className="text-red-500" />;
      default:
        return <Shield size={16} className="text-yellow-500" />;
    }
  };

  const getPermissionText = () => {
    switch (sitePermission) {
      case 'allow':
        return 'Allowed';
      case 'deny':
        return 'Blocked';
      default:
        return 'Default';
    }
  };

  if (isLoading) {
    return (
      <div className={`card backdrop-blur-sm bg-surface/70 ${className}`}>
        <div className="flex items-center gap-2 text-sm text-text/70">
          <Settings size={16} className="animate-spin" />
          <span>Loading site permissions...</span>
        </div>
      </div>
    );
  }

  if (!currentSite) {
    return (
      <div className={`card backdrop-blur-sm bg-surface/70 ${className}`}>
        <h3 className="text-sm font-medium text-text/70 mb-3 flex items-center gap-2">
          <Globe size={16} />
          Site Controls
        </h3>
        <p className="text-xs text-text/50">Open a website to manage permissions</p>
      </div>
    );
  }

  return (
    <div className={`card backdrop-blur-sm bg-surface/70 ${className}`}>
      <h3 className="text-sm font-medium text-text/70 mb-3 flex items-center gap-2">
        <Globe size={16} />
        Site Controls
      </h3>
      
      <div className="space-y-3">
        <div className="flex items-center justify-between p-2 rounded-lg bg-surface/50">
          <div className="flex items-center gap-2">
            {getPermissionIcon()}
            <span className="text-sm font-medium">{currentSite}</span>
          </div>
          <span className="text-xs text-text/50">{getPermissionText()}</span>
        </div>
        
        <div className="flex gap-2">
          {sitePermission !== 'allow' && (
            <button
              onClick={() => updateSitePermission('allow')}
              disabled={isLoading}
              className="flex-1 btn btn-outline text-xs py-2 text-green-600 hover:text-green-700 hover:bg-green-50/10"
            >
              <ShieldCheck size={14} />
              <span>Allow</span>
            </button>
          )}
          
          {sitePermission !== 'deny' && (
            <button
              onClick={() => updateSitePermission('deny')}
              disabled={isLoading}
              className="flex-1 btn btn-outline text-xs py-2 text-red-600 hover:text-red-700 hover:bg-red-50/10"
            >
              <ShieldX size={14} />
              <span>Block</span>
            </button>
          )}
          
          {sitePermission !== 'default' && (
            <button
              onClick={() => updateSitePermission('remove')}
              disabled={isLoading}
              className="flex-1 btn btn-outline text-xs py-2"
            >
              <Shield size={14} />
              <span>Reset</span>
            </button>
          )}
        </div>
        
        <p className="text-xs text-text/50">
          Control emotion detection for this specific site
        </p>
      </div>
    </div>
  );
};

export default SiteControls;
