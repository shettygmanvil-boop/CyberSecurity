import { motion } from 'framer-motion';
import { Lock, RefreshCw, MoreVertical, ShieldAlert } from 'lucide-react';
import './WebSimulation.css';

export default function WebSimulation({ data }) {
  return (
    <motion.div className="web-client" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      {/* Fake Browser Top Bar */}
      <div className="web-topbar">
        <div className="web-traffic-lights">
          <div className="tl tl-red"></div>
          <div className="tl tl-yellow"></div>
          <div className="tl tl-green"></div>
        </div>
        <div className="web-tabs">
          <div className="web-tab active">
            {data.tabTitle || "Login"}
          </div>
        </div>
      </div>

      {/* Fake Browser Address Bar */}
      <div className="web-address-bar-container">
        <div className="web-nav-btns">
          <button className="web-nav-btn">&#8592;</button>
          <button className="web-nav-btn">&#8594;</button>
          <button className="web-nav-btn"><RefreshCw size={14}/></button>
        </div>
        <div className="web-address-bar">
          <span className="web-ssl-icon">
            {data.isFakeSSL ? <Lock size={14} color="#ef4444" /> : <Lock size={14} color="#22c55e" />}
          </span>
          <span className="web-url">{data.url}</span>
        </div>
        <button className="web-nav-btn"><MoreVertical size={16}/></button>
      </div>

      {/* The Actual Phishing Website (Iframe) */}
      <div className="web-content">
        {data.iframeUrl ? (
          <iframe 
            src={data.iframeUrl} 
            title="Simulated Website" 
            className="phishing-iframe"
            sandbox="allow-scripts allow-same-origin" 
          />
        ) : (
          <div className="web-placeholder">
             <ShieldAlert size={40} color="#f59e0b" style={{marginBottom: 10}}/>
             <p>Website could not be loaded.</p>
             <p style={{fontSize: '0.8rem', color: 'var(--text-dim)', marginTop: 4}}>Please ensure the local phishing site is running.</p>
          </div>
        )}
      </div>
    </motion.div>
  );
}
