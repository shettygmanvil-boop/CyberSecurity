import { motion } from 'framer-motion';
import { Video, Mic, Share, Settings, PhoneOff } from 'lucide-react';
import './DeepfakeSimulation.css';

export default function DeepfakeSimulation({ data }) {
  return (
    <motion.div className="deepfake-client" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="video-main-container">
        {/* Main Video Area */}
        <div className="video-stream">
          <div className="glitch-overlay"></div>
          {data.videoUrl ? (
            <video 
              autoPlay 
              loop 
              muted 
              className="deepfake-video-elem"
              src={data.videoUrl} 
            />
          ) : (
            <div className="video-placeholder">
              <span className="contact-avatar-large">{data.contactAvatar}</span>
              <div className="contact-name-overlay">{data.contactName}</div>
            </div>
          )}
          
          <div className="video-hud">
            <span className="rec-indicator"><span className="red-dot"></span> REC</span>
            <span className="duration">02:14</span>
          </div>
        </div>

        {/* Self View Picture in Picture */}
        <div className="self-view">
          <div className="self-avatar">Agent</div>
        </div>
      </div>

      {/* Control Bar */}
      <div className="call-controls">
        <button className="control-btn"><Mic size={20} /></button>
        <button className="control-btn"><Video size={20} /></button>
        <button className="control-btn"><Share size={20} /></button>
        <button className="control-btn"><Settings size={20} /></button>
        <button className="control-btn hangup-btn"><PhoneOff size={20} /></button>
      </div>

      {/* Transcription / Subtitles */}
      <div className="transcription-box">
        {data.messages.map((msg, i) => (
          <motion.div 
            key={i} 
            className="transcription-line"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 2 }}
          >
            <strong>{msg.sender}:</strong> {msg.text}
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}
