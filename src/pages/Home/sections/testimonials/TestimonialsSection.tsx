import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import {
  TestimonialGlobe,
  type GlobeTestimonial,
} from "../../../../components/ui/testimonial-globe";
import { PATHS } from "../../../../routes/paths";

// Ordered east to west so autoplay turns smoothly with the globe.
const ASTRO_REVIEWS: GlobeTestimonial[] = [
  {
    id: "sydney",
    quote:
      "I run a small design studio and check my weekly transit and Panchang timing here. Clear, grounded, and zero superstition.",
    name: "Vikramaditya Rao",
    role: "Nakshatra Finder",
    city: "Sydney",
    country: "AU",
    lat: -33.87,
    lng: 151.21,
    image: "/images/reviewers/vikram.jpg",
    rating: 5,
    tone: 1,
  },
  {
    id: "singapore",
    quote:
      "The 36-Guna breakdown and Mangal Dosha explanation gave both families complete clarity and peace of mind.",
    name: "Meera Kulkarni",
    role: "Kundli Matching",
    city: "Singapore",
    country: "SG",
    lat: 1.28,
    lng: 103.83,
    image: "/images/reviewers/meera.jpg",
    rating: 5,
    tone: 2,
  },
  {
    id: "bengaluru",
    quote:
      "Accurate calculations down to the Pada and birth star. Fast, clean, and effortless to read.",
    name: "Ananya Verma",
    role: "Numerology Report",
    city: "Bengaluru",
    country: "IN",
    lat: 12.97,
    lng: 77.59,
    image: "/images/reviewers/ananya.jpg",
    rating: 5,
    tone: 3,
  },
  {
    id: "jaipur",
    quote:
      "Finally an astrology platform that explains planetary houses in plain, grounded language without confusing jargon.",
    name: "Aarav Sharma",
    role: "Free Kundli",
    city: "Jaipur",
    country: "IN",
    lat: 26.91,
    lng: 75.79,
    image: "/images/reviewers/aarav.jpg",
    rating: 5,
    tone: 4,
  },
  {
    id: "kochi",
    quote:
      "I check the live Tithi, Abhijit Muhurat, and Rahu Kaal every morning before scheduling important client calls.",
    name: "Priya Nair",
    role: "Today's Panchang",
    city: "Kochi",
    country: "IN",
    lat: 9.93,
    lng: 76.27,
    image: "/images/reviewers/priya.jpg",
    rating: 5,
    tone: 5,
  },
  {
    id: "ahmedabad",
    quote:
      "Seeing my Vimshottari Mahadasha and Antardasha timeline laid out cleanly helped me plan my career transition.",
    name: "Rohan Desai",
    role: "Dasha Calculator",
    city: "Ahmedabad",
    country: "IN",
    lat: 23.02,
    lng: 72.57,
    image: "/images/reviewers/rohan.jpg",
    rating: 5,
    tone: 1,
  },
  {
    id: "london",
    quote:
      "We compared our Lagna charts and Ashtakoota score in minutes. The remedies and notes were practical and reassuring.",
    name: "Rhea Kapoor",
    role: "Love & Synastry",
    city: "London",
    country: "GB",
    lat: 51.51,
    lng: -0.13,
    image: "/images/reviewers/meera.jpg",
    rating: 5,
    tone: 2,
  },
  {
    id: "toronto",
    quote:
      "The relocation score and planetary lines helped me choose my new city with confidence. Everything feels thoughtfully built.",
    name: "Kabir Mehta",
    role: "Relocation Score",
    city: "Toronto",
    country: "CA",
    lat: 43.65,
    lng: -79.38,
    image: "/images/reviewers/aarav.jpg",
    rating: 4,
    tone: 3,
  },
  {
    id: "san-francisco",
    quote:
      "Cleanest Vedic astrology experience on the web—daily horoscope, Tithi, and Dasha all calculated accurately in one place.",
    name: "Devika Iyer",
    role: "Daily Horoscope",
    city: "San Francisco",
    country: "US",
    lat: 37.78,
    lng: -122.42,
    image: "/images/reviewers/priya.jpg",
    rating: 5,
    tone: 4,
  },
];

export default function TestimonialsSection() {
  return (
    <TestimonialGlobe
      id="reviews"
      items={ASTRO_REVIEWS}
      eyebrow="Trusted Around the World"
      heading="Real Stories From Seekers & Families."
      caption="Explore verified Kundli, Panchang, and Dasha readings across cities."
      autoplay
      interval={3600}
      action={
        <Link
          to={PATHS.services.kundli}
          className="btn-brand inline-flex items-center gap-2 rounded-lg px-4 py-2 text-xs font-semibold transition-all"
        >
          <span>Get Your Free Kundli</span>
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      }
    />
  );
}
