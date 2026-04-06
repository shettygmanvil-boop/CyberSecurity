import { motion } from 'framer-motion';
import './SMSSimulation.css';

export default function SMSSimulation({ data }) {
  return (
    <motion.div className="sms-client" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
      <div className="sms-contact-bar">
        <div className="sms-contact-avatar">🏦</div>
        <div>
          <div className="sms-contact-name">{data.from}</div>
          <div className="sms-contact-sub">Short code · Bank</div>
        </div>
      </div>
      <div className="sms-bubbles">
        {data.messages.map((msg, i) => (
          <motion.div
            key={i}
            className="sms-bubble incoming"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.3 }}
          >
            {msg.text}
          </motion.div>
        ))}
      </div>
      <div className="sms-input-bar">
        <input className="sms-input" type="text" placeholder="Type a message..." />
        <button className="sms-send">Send</button>
      </div>
    </motion.div>
  );
}
