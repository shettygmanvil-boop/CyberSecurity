import { motion } from 'framer-motion';
import './ChatSimulation.css';

export default function ChatSimulation({ data }) {
  return (
    <motion.div className="chat-client" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="chat-contact-bar">
        <div className="chat-contact-avatar">{data.contactAvatar}</div>
        <div>
          <div className="chat-contact-name">{data.contactName}</div>
          <div className="chat-contact-status">
            <span className="status-dot"></span> Online
          </div>
        </div>
      </div>
      <div className="chat-bubbles">
        <div className="chat-date-divider">Today</div>
        {data.messages.map((msg, i) => (
          <motion.div
            key={i}
            className="chat-bubble incoming"
            initial={{ opacity: 0, scale: 0.9, x: -20 }}
            animate={{ opacity: 1, scale: 1, x: 0 }}
            transition={{ delay: i * 0.8 }}
          >
            {msg.text}
          </motion.div>
        ))}
      </div>
      <div className="chat-input-bar">
        <button className="chat-attach-btn">+</button>
        <input className="chat-input" type="text" placeholder="Message..." />
        <button className="chat-send">Send</button>
      </div>
    </motion.div>
  );
}
