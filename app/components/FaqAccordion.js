'use client';

import { useState } from 'react';

const QUESTIONS = [
  {
    id: 'gpai',
    question: 'What are the GPAI countries?',
    items: [
      { name: 'Australia', flag: '🇦🇺' },
      { name: 'Canada', flag: '🇨🇦' },
      { name: 'European Union', flag: '🇪🇺' },
      { name: 'France', flag: '🇫🇷' },
      { name: 'Germany', flag: '🇩🇪' },
      { name: 'India', flag: '🇮🇳' },
      { name: 'Italy', flag: '🇮🇹' },
      { name: 'Japan', flag: '🇯🇵' },
      { name: 'Mexico', flag: '🇲🇽' },
      { name: 'New Zealand', flag: '🇳🇿' },
      { name: 'Republic of Korea', flag: '🇰🇷' },
      { name: 'Singapore', flag: '🇸🇬' },
      { name: 'Slovenia', flag: '🇸🇮' },
      { name: 'Spain', flag: '🇪🇸' },
      { name: 'United Kingdom', flag: '🇬🇧' },
      { name: 'United States', flag: '🇺🇸' }
    ]
  },
  {
    id: 'oecd',
    question: 'What are the OECD countries?',
    items: [
      { name: 'Australia', flag: '🇦🇺' },
      { name: 'Austria', flag: '🇦🇹' },
      { name: 'Belgium', flag: '🇧🇪' },
      { name: 'Canada', flag: '🇨🇦' },
      { name: 'Chile', flag: '🇨🇱' },
      { name: 'Colombia', flag: '🇨🇴' },
      { name: 'Costa Rica', flag: '🇨🇷' },
      { name: 'Czech Republic', flag: '🇨🇿' },
      { name: 'Denmark', flag: '🇩🇰' },
      { name: 'Estonia', flag: '🇪🇪' },
      { name: 'Finland', flag: '🇫🇮' },
      { name: 'France', flag: '🇫🇷' },
      { name: 'Germany', flag: '🇩🇪' },
      { name: 'Greece', flag: '🇬🇷' },
      { name: 'Hungary', flag: '🇭🇺' },
      { name: 'Iceland', flag: '🇮🇸' },
      { name: 'Ireland', flag: '🇮🇪' },
      { name: 'Israel', flag: '🇮🇱' },
      { name: 'Italy', flag: '🇮🇹' },
      { name: 'Japan', flag: '🇯🇵' },
      { name: 'Korea', flag: '🇰🇷' },
      { name: 'Latvia', flag: '🇱🇻' },
      { name: 'Lithuania', flag: '🇱🇹' },
      { name: 'Luxembourg', flag: '🇱🇺' },
      { name: 'Mexico', flag: '🇲🇽' },
      { name: 'Netherlands', flag: '🇳🇱' },
      { name: 'New Zealand', flag: '🇳🇿' },
      { name: 'Norway', flag: '🇳🇴' },
      { name: 'Poland', flag: '🇵🇱' },
      { name: 'Portugal', flag: '🇵🇹' },
      { name: 'Slovak Republic', flag: '🇸🇰' },
      { name: 'Slovenia', flag: '🇸🇮' },
      { name: 'Spain', flag: '🇪🇸' },
      { name: 'Sweden', flag: '🇸🇪' },
      { name: 'Switzerland', flag: '🇨🇭' },
      { name: 'Türkiye', flag: '🇹🇷' },
      { name: 'United Kingdom', flag: '🇬🇧' },
      { name: 'United States', flag: '🇺🇸' }
    ]
  },
  {
    id: 'eu27',
    question: 'What are the EU27 countries?',
    items: [
      { name: 'Austria', flag: '🇦🇹' },
      { name: 'Belgium', flag: '🇧🇪' },
      { name: 'Bulgaria', flag: '🇧🇬' },
      { name: 'Croatia', flag: '🇭🇷' },
      { name: 'Cyprus', flag: '🇨🇾' },
      { name: 'Czech Republic', flag: '🇨🇿' },
      { name: 'Denmark', flag: '🇩🇰' },
      { name: 'Estonia', flag: '🇪🇪' },
      { name: 'Finland', flag: '🇫🇮' },
      { name: 'France', flag: '🇫🇷' },
      { name: 'Germany', flag: '🇩🇪' },
      { name: 'Greece', flag: '🇬🇷' },
      { name: 'Hungary', flag: '🇭🇺' },
      { name: 'Ireland', flag: '🇮🇪' },
      { name: 'Italy', flag: '🇮🇹' },
      { name: 'Latvia', flag: '🇱🇻' },
      { name: 'Lithuania', flag: '🇱🇹' },
      { name: 'Luxembourg', flag: '🇱🇺' },
      { name: 'Malta', flag: '🇲🇹' },
      { name: 'Netherlands', flag: '🇳🇱' },
      { name: 'Poland', flag: '🇵🇱' },
      { name: 'Portugal', flag: '🇵🇹' },
      { name: 'Romania', flag: '🇷🇴' },
      { name: 'Slovakia', flag: '🇸🇰' },
      { name: 'Slovenia', flag: '🇸🇮' },
      { name: 'Spain', flag: '🇪🇸' },
      { name: 'Sweden', flag: '🇸🇪' }
    ]
  }
];

export default function FaqAccordion() {
  const [faqOpen, setFaqOpen] = useState(false);
  const [openQuestion, setOpenQuestion] = useState(null);

  const toggleMain = () => {
    setFaqOpen((prev) => !prev);
    if (faqOpen) setOpenQuestion(null);
  };

  const toggleQuestion = (id) => {
    setFaqOpen(true);
    setOpenQuestion((prev) => (prev === id ? null : id));
  };

  const containerClass = faqOpen ? 'faq open' : 'faq closed';

  return (
    <section className={containerClass}>
      <button className="faq-toggle" onClick={toggleMain} aria-expanded={faqOpen}>
        <span>FAQ: Who are the GPAI, OECD, and EU27 countries?</span>
        <span className="faq-caret">{faqOpen ? '−' : '+'}</span>
      </button>
      <div className={`faq-body ${faqOpen ? 'open' : 'closed'}`} aria-hidden={!faqOpen}>
        {QUESTIONS.map((q) => {
          const open = openQuestion === q.id;
          return (
            <div className={`faq-item ${open ? 'open' : 'closed'}`} key={q.id}>
              <button className="faq-question" onClick={() => toggleQuestion(q.id)} aria-expanded={open}>
                <span>{q.question}</span>
                <span className="faq-caret">{open ? '−' : '+'}</span>
              </button>
              <ul className={`faq-list ${open ? 'open' : 'closed'}`} aria-hidden={!open}>
                {q.items.map((item) => (
                  <li key={item.name}>
                    <span className="faq-flag">{item.flag}</span>
                    <span>{item.name}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
