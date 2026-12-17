export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export const HOME_FAQS: FaqEntry[] = [
  {
    id: "free-tools",
    question: "Are the tools really free?",
    answer:
      "Yes. You can generate your Kundli, check Kundli Matching, read your daily horoscope, and view today's Panchang without paying or creating an account. Live one-on-one consultations with a pandit are optional.",
  },
  {
    id: "calculation-accuracy",
    question: "How accurate are the calculations?",
    answer:
      "Our charts and Panchang timings are computed using astronomical ephemeris data with the Lahiri (Chitrapaksha) ayanamsa. Results depend on the accuracy of the birth date, time, and place you enter.",
  },
  {
    id: "exact-birth-time",
    question: "Do I need exact birth time?",
    answer:
      "An exact birth time is needed for an accurate Ascendant (Lagna), house cusps, and Dasha periods. If you do not know your birth time, you can still explore Moon-sign horoscopes and daily Panchang timings.",
  },
  {
    id: "data-privacy",
    question: "Is my data private?",
    answer:
      "Yes. Birth details entered into the free calculators stay in your browser session and are not sold or shared publicly. Conversations with a pandit are kept confidential.",
  },
 
];
