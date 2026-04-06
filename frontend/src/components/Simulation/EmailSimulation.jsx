import { motion } from 'framer-motion';
import './EmailSimulation.css';

export default function EmailSimulation({ data }) {
  return (
    <motion.div
      className="email-client"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.4 }}
    >
      {/* Email Header */}
      <div className="email-header">
        <div className="email-from-row">
          <span className="email-avatar">{data.from.charAt(0).toUpperCase()}</span>
          <div>
            <div className="email-from">{data.fromDisplay}</div>
            <div className="email-to">To: you@company.com</div>
          </div>
          <div className="email-time">Just now</div>
        </div>
        <div className="email-subject">{data.subject}</div>
      </div>

      {/* Email Body */}
      <div className="email-body">
        {data.body.split('\n').map((line, i) => (
          <p key={i} className={line.startsWith('➡️') ? 'email-link-line' : ''}>
            {line || <br />}
          </p>
        ))}
      </div>

      {/* Fake toolbar */}
      <div className="email-toolbar">
        <button className="email-tool-btn reply">↩ Reply</button>
        <button className="email-tool-btn forward">↪ Forward</button>
        <button className="email-tool-btn delete">🗑 Delete</button>
        <button className="email-tool-btn report">🚩 Report</button>
      </div>
    </motion.div>
  );
}
