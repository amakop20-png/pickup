import { useState } from 'react';
import './FaqSection.css';

const FAQ_ITEMS = [
  {
    id: 'put-bags-out',
    question: 'When should I put my bags out?',
    answer:
      'Place your tied waste bags outside your gate by 6:30 AM on your scheduled pickup day, or the evening before after your 7:00 PM reminder.',
  },
  {
    id: 'miss-pickup',
    question: 'What if I miss my pickup day?',
    answer:
      'You can report a missed pickup from your street page or customer portal to request a catch-up collection, or wait for your regular weekly pickup.',
  },
  {
    id: 'get-reminders',
    question: 'How do I get reminders before a pickup?',
    answer:
      'Select your Port Harcourt street and submit your phone number once. We send an evening reminder at 7:00 PM before every collection.',
  },
  {
    id: 'bag-types',
    question: 'How should household waste be bagged?',
    answer:
      'Use sturdy tied black or green waste bags. Keep clean plastic bottles and cans in a separate tied bag when possible.',
  },
];

function FaqSection({ onOpenReport }) {
  const [openId, setOpenId] = useState(null);

  const toggleItem = (id) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="faq-section" aria-labelledby="faq-heading">
      <div className="faq-inner">
        <div className="faq-left">
          <span className="section-pill section-pill--teal">NEED HELP?</span>
          <h2 id="faq-heading" className="faq-title">
            Common
            <br />
            questions.
          </h2>
          <p className="faq-intro">
            Quick answers about weekly doorstep collection across Port Harcourt.
          </p>
        </div>

        <div className="faq-list">
          {FAQ_ITEMS.map((item) => {
            const isOpen = openId === item.id;
            return (
              <div
                key={item.id}
                className={`faq-item${isOpen ? ' faq-item--open' : ''}`}
              >
                <button
                  type="button"
                  id={`faq-trigger-${item.id}`}
                  className="faq-trigger"
                  onClick={() => toggleItem(item.id)}
                  aria-expanded={isOpen}
                  aria-controls={`faq-panel-${item.id}`}
                >
                  <span>{item.question}</span>
                  <span className="faq-icon" aria-hidden="true">
                    {isOpen ? '−' : '+'}
                  </span>
                </button>

                <div
                  id={`faq-panel-${item.id}`}
                  role="region"
                  aria-labelledby={`faq-trigger-${item.id}`}
                  className="faq-answer-wrap"
                >
                  <div className="faq-answer">
                    <p>{item.answer}</p>
                    {item.id === 'miss-pickup' && onOpenReport && (
                      <button
                        type="button"
                        className="faq-report-btn"
                        onClick={onOpenReport}
                      >
                        Report a missed pickup →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FaqSection;
