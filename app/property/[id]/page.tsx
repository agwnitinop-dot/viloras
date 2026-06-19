"use client";

import { useState, use, useEffect } from "react";
import { logger } from "@/lib/logger";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useUser, SignInButton } from "@clerk/nextjs";
import { supabase } from "@/lib/supabase";
import { convertLegacyPriceToINR, formatINR, formatMoney, readCurrencyPreference, readLanguagePreference, subscribeToPreferenceChanges, type CurrencyCode } from "@/lib/preferences";
import PropertyCalendar from "@/components/PropertyCalendar";

declare global {
  interface Window { Razorpay: any; }
}

const properties = [
  {
    id: 0,
    title: "Luxury Beachfront Villa",
    location: "Miami, Florida, United States",
    price: 320, rating: 4.97, reviews: 128, guests: 8, bedrooms: 4, beds: 5, baths: 3,
    description: "Wake up to breathtaking ocean views in this stunning beachfront villa. Featuring floor-to-ceiling windows, a private infinity pool, and direct beach access, this is the ultimate luxury escape. The open-plan living area flows seamlessly to a sprawling terrace perfect for sunset dining.",
    images: [
      "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=1200&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
    ],
    amenities: [
      { icon: "🏊", label: "Private pool" }, { icon: "🌊", label: "Beachfront" },
      { icon: "🍳", label: "Full kitchen" }, { icon: "📶", label: "Fast WiFi" },
      { icon: "🚗", label: "Free parking" }, { icon: "❄️", label: "Air conditioning" },
      { icon: "🖥️", label: "Smart TV" }, { icon: "🧺", label: "Washer & dryer" },
      { icon: "🔥", label: "BBQ grill" }, { icon: "🏋️", label: "Gym access" },
    ],
    host: { name: "Sarah", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80", joined: "2019", totalReviews: 342, superhost: true },
    reviewList: [
      { name: "James", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&q=80", date: "March 2026", text: "Absolutely stunning property! The views are even better in person. Sarah was incredibly responsive and the villa was spotless.", rating: 5 },
      { name: "Priya", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&q=80", date: "February 2026", text: "One of the best stays of my life. The pool area is magical at sunset. Would 100% come back!", rating: 5 },
      { name: "Marcus", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&q=80", date: "January 2026", text: "Perfect for our family vacation. Plenty of space, great location, and the beach is right there.", rating: 5 },
    ],
  },
  {
    id: 1,
    title: "Modern Penthouse Suite",
    location: "Manhattan, New York, United States",
    price: 450, rating: 4.95, reviews: 214, guests: 4, bedrooms: 2, beds: 2, baths: 2,
    description: "Experience New York City like never before from this jaw-dropping penthouse suite. Panoramic skyline views, designer interiors, and a rooftop terrace make this an unforgettable urban escape. Steps from Central Park and the finest dining in the city.",
    images: [
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=1200&q=80",
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
      "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=800&q=80",
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=800&q=80",
    ],
    amenities: [
      { icon: "🌆", label: "Skyline view" }, { icon: "🏙️", label: "Rooftop terrace" },
      { icon: "🍳", label: "Full kitchen" }, { icon: "📶", label: "Fast WiFi" },
      { icon: "🚪", label: "Doorman" }, { icon: "❄️", label: "Air conditioning" },
      { icon: "🖥️", label: "Smart TV" }, { icon: "🧺", label: "Washer & dryer" },
      { icon: "🛗", label: "Private elevator" }, { icon: "🔒", label: "24/7 security" },
    ],
    host: { name: "Michael", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80", joined: "2018", totalReviews: 521, superhost: true },
    reviewList: [
      { name: "Emma", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&q=80", date: "April 2026", text: "The views are absolutely insane! Waking up to the NYC skyline every morning was surreal.", rating: 5 },
      { name: "David", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&q=80", date: "March 2026", text: "Luxury at its finest. Every detail was perfect. Michael was a fantastic host.", rating: 5 },
      { name: "Aisha", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80", date: "February 2026", text: "Perfect location, stunning apartment. Will definitely be back!", rating: 5 },
    ],
  },
  {
    id: 2,
    title: "Malibu Beach House",
    location: "Malibu, California, United States",
    price: 580, rating: 4.99, reviews: 87, guests: 6, bedrooms: 3, beds: 4, baths: 2,
    description: "This iconic Malibu beach house sits directly on the sand with unobstructed Pacific Ocean views. Celebrity-worthy interiors, a wraparound deck, and private beach access make this the ultimate California dream.",
    images: [
      "https://images.unsplash.com/photo-1493809842364-78817add7ffb?w=1200&q=80",
      "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
    ],
    amenities: [
      { icon: "🌊", label: "Private beach" }, { icon: "🌅", label: "Ocean view" },
      { icon: "🍳", label: "Gourmet kitchen" }, { icon: "📶", label: "Fast WiFi" },
      { icon: "🚗", label: "2 car garage" }, { icon: "❄️", label: "Air conditioning" },
      { icon: "🔥", label: "Fire pit" }, { icon: "🛶", label: "Kayaks included" },
      { icon: "🐾", label: "Pet friendly" }, { icon: "🎵", label: "Sound system" },
    ],
    host: { name: "Jessica", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80", joined: "2020", totalReviews: 189, superhost: true },
    reviewList: [
      { name: "Ryan", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&q=80", date: "April 2026", text: "Dreams do come true! This place is everything the photos promise and more.", rating: 5 },
      { name: "Sofia", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&q=80", date: "March 2026", text: "Absolutely perfect. We saw dolphins on our first morning! Jessica was so helpful.", rating: 5 },
      { name: "Tom", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&q=80", date: "February 2026", text: "This is now our annual family tradition. Best beach house in Malibu, period.", rating: 5 },
    ],
  },
  {
    id: 3,
    title: "Mountain Retreat Cabin",
    location: "Aspen, Colorado, United States",
    price: 275, rating: 4.93, reviews: 156, guests: 6, bedrooms: 3, beds: 4, baths: 2,
    description: "Cozy mountain cabin surrounded by pine trees with stunning views of the Rockies. Perfect for skiing, hiking, and relaxing by the fireplace after an adventure-filled day.",
    images: [
      "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?w=1200&q=80",
      "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
    ],
    amenities: [
      { icon: "🏔️", label: "Mountain view" }, { icon: "🔥", label: "Fireplace" },
      { icon: "🍳", label: "Full kitchen" }, { icon: "📶", label: "Fast WiFi" },
      { icon: "🎿", label: "Ski-in/out" }, { icon: "❄️", label: "Heated floors" },
      { icon: "🛁", label: "Hot tub" }, { icon: "🪵", label: "Wood burning stove" },
      { icon: "🚗", label: "Garage parking" }, { icon: "🏋️", label: "Gym access" },
    ],
    host: { name: "Robert", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80", joined: "2017", totalReviews: 289, superhost: true },
    reviewList: [
      { name: "Lisa", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&q=80", date: "March 2026", text: "The most magical cabin experience. Waking up to snow-capped mountains was breathtaking.", rating: 5 },
      { name: "Chris", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&q=80", date: "February 2026", text: "Perfect ski trip base. Robert was incredibly helpful with local recommendations.", rating: 5 },
      { name: "Anna", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80", date: "January 2026", text: "Cozy, luxurious and perfectly located. We'll be back every winter!", rating: 5 },
    ],
  },
  {
    id: 4,
    title: "Tuscany Countryside Villa",
    location: "Florence, Italy",
    price: 390, rating: 4.98, reviews: 203, guests: 8, bedrooms: 4, beds: 5, baths: 3,
    description: "Beautiful Tuscan villa surrounded by vineyards and olive groves with breathtaking countryside views. Wake up to rolling hills, enjoy wine from the estate, and experience la dolce vita at its finest.",
    images: [
      "https://images.unsplash.com/photo-1568605114967-8130f3a36994?w=1200&q=80",
      "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
    ],
    amenities: [
      { icon: "🍷", label: "Wine cellar" }, { icon: "🌿", label: "Vineyard views" },
      { icon: "🏊", label: "Private pool" }, { icon: "📶", label: "Fast WiFi" },
      { icon: "🚗", label: "Free parking" }, { icon: "❄️", label: "Air conditioning" },
      { icon: "🍳", label: "Gourmet kitchen" }, { icon: "🌴", label: "Garden" },
      { icon: "🔥", label: "Outdoor fireplace" }, { icon: "🎵", label: "Sound system" },
    ],
    host: { name: "Marco", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80", joined: "2016", totalReviews: 445, superhost: true },
    reviewList: [
      { name: "Sophie", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&q=80", date: "April 2026", text: "A dream come true! The vineyard views are stunning and Marco was the perfect host.", rating: 5 },
      { name: "James", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&q=80", date: "March 2026", text: "La dolce vita! This villa exceeded every expectation. The wine cellar alone is worth the trip.", rating: 5 },
      { name: "Aria", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80", date: "February 2026", text: "Magical! Sunsets over the Tuscan hills from the pool are something I will never forget.", rating: 5 },
    ],
  },
  {
    id: 5,
    title: "Tokyo City Loft",
    location: "Shibuya, Tokyo",
    price: 210, rating: 4.91, reviews: 312, guests: 4, bedrooms: 2, beds: 2, baths: 1,
    description: "Stylish modern loft in the heart of Tokyo with stunning city views and easy access to everything Shibuya has to offer. Perfect blend of Japanese minimalism and modern luxury.",
    images: [
      "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?w=1200&q=80",
      "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
    ],
    amenities: [
      { icon: "🌆", label: "City view" }, { icon: "🍳", label: "Full kitchen" },
      { icon: "📶", label: "Ultra-fast WiFi" }, { icon: "❄️", label: "Air conditioning" },
      { icon: "🖥️", label: "Smart TV" }, { icon: "🧺", label: "Washer" },
      { icon: "🚇", label: "Near subway" }, { icon: "🏪", label: "Convenience store" },
      { icon: "🔒", label: "Smart lock" }, { icon: "☕", label: "Coffee machine" },
    ],
    host: { name: "Yuki", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&q=80", joined: "2019", totalReviews: 678, superhost: true },
    reviewList: [
      { name: "Alex", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&q=80", date: "April 2026", text: "Perfect Tokyo base! Yuki was incredibly helpful with restaurant recommendations.", rating: 5 },
      { name: "Maria", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80", date: "March 2026", text: "Clean, modern and so well located. Everything in Tokyo is accessible from here.", rating: 5 },
      { name: "Kevin", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&q=80", date: "February 2026", text: "Loved every moment! The city views at night are absolutely breathtaking.", rating: 5 },
    ],
  },
  {
    id: 6,
    title: "Santorini Cave Suite",
    location: "Oia, Greece",
    price: 620, rating: 4.99, reviews: 94, guests: 2, bedrooms: 1, beds: 1, baths: 1,
    description: "Breathtaking cave suite carved into the cliffs of Santorini with iconic white and blue views. Watch the world-famous Oia sunset from your private terrace. A once-in-a-lifetime romantic escape.",
    images: [
      "https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=1200&q=80",
      "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
    ],
    amenities: [
      { icon: "🌅", label: "Sunset view" }, { icon: "🏊", label: "Infinity pool" },
      { icon: "🍾", label: "Welcome champagne" }, { icon: "📶", label: "Fast WiFi" },
      { icon: "❄️", label: "Air conditioning" }, { icon: "🛁", label: "Outdoor jacuzzi" },
      { icon: "🍳", label: "Kitchenette" }, { icon: "🌊", label: "Sea view" },
      { icon: "🔒", label: "Private entrance" }, { icon: "🏛️", label: "Cave architecture" },
    ],
    host: { name: "Nikos", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&q=80", joined: "2018", totalReviews: 234, superhost: true },
    reviewList: [
      { name: "Claire", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&q=80", date: "April 2026", text: "The most romantic place I have ever stayed. The sunset views are literally unreal!", rating: 5 },
      { name: "Ahmed", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=60&q=80", date: "March 2026", text: "Santorini magic! Nikos thought of every detail. The champagne welcome was a perfect touch.", rating: 5 },
      { name: "Luna", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80", date: "February 2026", text: "A dream honeymoon destination. We will cherish these memories forever.", rating: 5 },
    ],
  },
  {
    id: 7,
    title: "Bali Jungle Treehouse",
    location: "Ubud, Bali",
    price: 185, rating: 4.94, reviews: 178, guests: 2, bedrooms: 1, beds: 1, baths: 1,
    description: "Magical treehouse nestled in the Bali jungle with the sound of nature all around you. Wake up to birdsong, meditate on your private deck, and immerse yourself in the healing energy of Ubud.",
    images: [
      "https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=1200&q=80",
      "https://images.unsplash.com/photo-1507089947367-19c1da9775ae?w=800&q=80",
      "https://images.unsplash.com/photo-1560448204-e02f11c3d0e2?w=800&q=80",
      "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80",
      "https://images.unsplash.com/photo-1522708323590-d24dbb6b0267?w=800&q=80",
    ],
    amenities: [
      { icon: "🌴", label: "Jungle view" }, { icon: "🧘", label: "Yoga deck" },
      { icon: "🍳", label: "Kitchenette" }, { icon: "📶", label: "WiFi" },
      { icon: "❄️", label: "Fan cooling" }, { icon: "🌿", label: "Organic garden" },
      { icon: "🚿", label: "Outdoor shower" }, { icon: "🐦", label: "Bird watching" },
      { icon: "🏊", label: "Pool access" }, { icon: "🛵", label: "Scooter rental" },
    ],
    host: { name: "Made", avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&q=80", joined: "2020", totalReviews: 312, superhost: true },
    reviewList: [
      { name: "Sara", avatar: "https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=60&q=80", date: "April 2026", text: "Pure magic! Waking up in the jungle canopy is an experience unlike anything else.", rating: 5 },
      { name: "Tom", avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=60&q=80", date: "March 2026", text: "Made is the most thoughtful host. The treehouse exceeded every expectation.", rating: 5 },
      { name: "Mei", avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&q=80", date: "February 2026", text: "A spiritual experience! The sounds of the jungle at night are so peaceful.", rating: 5 },
    ],
  },
];

const amenityIcons: Record<string, string> = {
  Pool: "🏊",
  Beachfront: "🌊",
  WiFi: "📶",
  Parking: "🚗",
  AC: "❄️",
  Kitchen: "🍳",
  Gym: "🏋️",
  "Hot tub": "🛁",
  "Pet friendly": "🐾",
  "Ocean view": "🌅",
};

function formatReviewDate(date?: string) {
  if (!date) return "Recent stay";
  return new Date(date).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function avatarFor(name: string) {
  return `https://ui-avatars.com/api/?name=${encodeURIComponent(name)}&background=1a1a1a&color=c9a96e`;
}

type DetailAmenity = { icon: string; label: string };
type DetailReview = { name: string; avatar: string; date: string; text: string; rating: number };
type PropertyDetail = {
  id: number;
  title: string;
  location: string;
  price: number;
  rating: number;
  reviews: number;
  guests: number;
  bedrooms: number;
  beds: number;
  baths: number;
  description: string;
  images: string[];
  amenities: DetailAmenity[];
  host: { name: string; avatar: string; joined: string; totalReviews: number; superhost: boolean };
  reviewList: DetailReview[];
};

function toPropertyDetail(data: any, reviews: any[]): PropertyDetail {
  const primaryImage = String(data.image || "");
  const hostName = data.host_name || "Host";
  const loadedImages = data.gallery_images && data.gallery_images.length > 0
    ? data.gallery_images
    : [primaryImage];

  const reviewList: DetailReview[] = reviews.map((r) => {
    const name = r.user_name || "Guest";
    return {
      name,
      avatar: avatarFor(name),
      date: formatReviewDate(r.created_at),
      text: r.text || "",
      rating: Math.max(1, Math.min(5, Math.round(Number(r.rating) || 5))),
    };
  });
  const amenities: DetailAmenity[] = Array.isArray(data.amenities)
    ? data.amenities.map((label: string) => ({ icon: amenityIcons[label] || "✦", label }))
    : [];

  return {
    id: data.id,
    title: data.title || "Untitled property",
    location: data.location || "",
    price: Number(data.price) || 0,
    rating: Number(data.rating) || 0,
    reviews: Number(data.reviews) || reviewList.length,
    guests: Number(data.guests) || 1,
    bedrooms: Number(data.bedrooms) || 1,
    beds: Number(data.beds) || 1,
    baths: Number(data.baths) || 1,
    description: data.description || "",
    images: loadedImages.length > 0 ? loadedImages : [primaryImage],
    amenities,
    host: {
      name: hostName,
      avatar: avatarFor(hostName),
      joined: "2026",
      totalReviews: reviewList.length,
      superhost: false,
    },
    reviewList,
  };
}

export default function PropertyPage({ params }: { params: Promise<{ id: string }> }) {
  const { id: rawId } = use(params);
  const id = parseInt(rawId);

  const { user, isSignedIn } = useUser();
  const router = useRouter();

  const [property, setProperty] = useState<PropertyDetail | null>(null);
  const [propertyLoading, setPropertyLoading] = useState(true);
  const [activeImg, setActiveImg] = useState(0);
  const [disabledDates, setDisabledDates] = useState<Set<string>>(new Set());
  const [checkIn, setCheckIn] = useState("");
  const [checkOut, setCheckOut] = useState("");
  const [guests, setGuests] = useState(1);
  const [wishlist, setWishlist] = useState(false);
  const [showAllAmenities, setShowAllAmenities] = useState(false);
  const [showGallery, setShowGallery] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [bookingError, setBookingError] = useState("");
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [paymentId, setPaymentId] = useState("");
  const [mapMode, setMapMode] = useState<"roadmap" | "satellite">("roadmap");
  const [currency, setCurrency] = useState<CurrencyCode>("INR");
  const [language, setLanguage] = useState("English");

  useEffect(() => {
    const syncPreferences = () => {
      setCurrency(readCurrencyPreference());
      setLanguage(readLanguagePreference());
    };
    syncPreferences();
    const unsubscribe = subscribeToPreferenceChanges(syncPreferences);
    return unsubscribe;
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function fetchProperty() {
      setPropertyLoading(true);
      const todayStr = new Date().toISOString().split("T")[0];
      const [propertyRes, reviewsRes, availabilityRes] = await Promise.all([
        supabase.from("properties").select("*").eq("id", id).single(),
        supabase.from("reviews").select("*").eq("property_id", id).order("created_at", { ascending: false }),
        supabase.from("availability_calendar")
          .select("date")
          .eq("property_id", id)
          .in("status", ["blocked", "booked"])
          .gte("date", todayStr)
      ]);
      if (!cancelled) {
        setProperty(propertyRes.data ? toPropertyDetail(propertyRes.data, reviewsRes.data || []) : null);
        if (availabilityRes.data) {
          setDisabledDates(new Set(availabilityRes.data.map((row: any) => row.date)));
        }
        setActiveImg(0);
        setPropertyLoading(false);
      }
    }
    fetchProperty();
    return () => { cancelled = true; };
  }, [id]);

  if (propertyLoading) {
    return (
      <div style={{ background: "#080808", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#c9a96e", letterSpacing: 2 }}>Loading property...</div>
      </div>
    );
  }

  if (!property) {
    return (
      <div style={{ background: "#080808", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontFamily: "'DM Sans', sans-serif" }}>
        Property not found
      </div>
    );
  }

  const loadedProperty = property;
  const today = new Date().toISOString().split("T")[0];
  const nights = checkIn && checkOut
    ? Math.max(1, Math.round((new Date(checkOut).getTime() - new Date(checkIn).getTime()) / 86400000))
    : 5;
  const subtotal = property.price * nights;
  const taxes = Math.round(subtotal * 0.05);
  const total = subtotal + taxes;
  const mapQuery = encodeURIComponent(`${property.title}, ${property.location}`);
  const embedMapUrl = `https://maps.google.com/maps?q=${mapQuery}&t=${mapMode === "satellite" ? "k" : "m"}&z=13&ie=UTF8&iwloc=&output=embed`;
  const directionsUrl = `https://www.google.com/maps/search/?api=1&query=${mapQuery}`;
  const totalINR = convertLegacyPriceToINR(total);
  const unitPriceDisplay = formatMoney(convertLegacyPriceToINR(property.price, currency), currency);
  const subtotalDisplay = formatMoney(convertLegacyPriceToINR(subtotal, currency), currency);
  const taxesDisplay = formatMoney(convertLegacyPriceToINR(taxes, currency), currency);
  const totalDisplay = formatMoney(convertLegacyPriceToINR(total, currency), currency);

  const isRangeInvalid = (startStr: string, endStr: string) => {
    let current = new Date(startStr);
    const target = new Date(endStr);
    while (current < target) {
      const y = current.getFullYear();
      const m = String(current.getMonth() + 1).padStart(2, "0");
      const d = String(current.getDate()).padStart(2, "0");
      const dateStr = `${y}-${m}-${d}`;
      if (disabledDates.has(dateStr)) {
        return true;
      }
      current.setDate(current.getDate() + 1);
    }
    return false;
  };

  function handleReserveClick() {
    setBookingError("");
    if (!isSignedIn) { setBookingError("Please sign in to make a booking!"); return; }
    if (!checkIn || !checkOut) { setBookingError("Please select check-in and check-out dates!"); return; }
    if (new Date(checkIn) >= new Date(checkOut)) { setBookingError("Check-out must be after check-in!"); return; }
    if (new Date(checkIn) < new Date()) { setBookingError("Check-in date cannot be in the past!"); return; }
    if (isRangeInvalid(checkIn, checkOut)) { setBookingError("Selected dates contain unavailable nights."); return; }
    setShowPaymentModal(true);
  }

  async function handleRazorpayPayment() {
    setBookingLoading(true);
    try {
      const res = await fetch("/api/razorpay", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amount: totalINR, currency: "INR", receipt: `booking_${Date.now()}` }),
      });
      const { orderId } = await res.json();

      const script = document.createElement("script");
      script.src = "https://checkout.razorpay.com/v1/checkout.js";
      document.body.appendChild(script);

      script.onload = () => {
        const rzp = new window.Razorpay({
          key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
          amount: totalINR * 100,
          currency: "INR",
          name: "Vilora's",
          description: `${loadedProperty.title} - ${nights} nights`,
          order_id: orderId,
          prefill: {
            name: `${user?.firstName || ""} ${user?.lastName || ""}`.trim(),
            email: user?.emailAddresses?.[0]?.emailAddress,
          },
          theme: { color: "#c9a96e" },
          handler: async (response: any) => {
              logger.info('✅ Payment successful, payment ID:', response.razorpay_payment_id);
              setPaymentId(response.razorpay_payment_id);
              await saveBooking(response.razorpay_payment_id);
            },
          modal: { ondismiss: () => setBookingLoading(false) },
        });
        rzp.open();
        setShowPaymentModal(false);
        setBookingLoading(false);
      };
    } catch {
      setBookingError("Payment failed. Please try again.");
      setBookingLoading(false);
    }
  }

  async function saveBooking(razorpayPaymentId: string) {
    try {
      // ── Step 1: Create booking via existing /api/bookings endpoint ──
      logger.info("📝 Calling /api/bookings to create booking…");
      const response = await fetch("/api/bookings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          property_id: id,
          user_id: user?.id,
          user_email: user?.emailAddresses?.[0]?.emailAddress,
          user_name: user?.fullName,
          property_title: property?.title,
          property_image: property?.images?.[0] || null,
          check_in: checkIn,
          check_out: checkOut,
          guests,
          nights,
          price_per_night: property ? convertLegacyPriceToINR(property.price) : 0,
          subtotal: convertLegacyPriceToINR(subtotal),
          taxes: convertLegacyPriceToINR(taxes),
          total: totalINR,
          total_price: totalINR,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        logger.error("❌ Booking API returned non-OK status:", response.status, errorData);
        setBookingError(errorData?.error || "Booking failed. Please contact support.");
        return;
      }

      const result = await response.json();

      if (result.success) {
        logger.info("✅ Booking inserted successfully");

        // ── Step 2: Dispatch confirmation email via /api/send-email ──
        const guestEmail = user?.emailAddresses?.[0]?.emailAddress;
        const guestName = user?.fullName || "Guest";

        logger.info("📧 Calling send-email API for:", guestEmail);

        try {
          const emailRes = await fetch("/api/send-email", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              guestEmail,
              guestName,
              propertyTitle: property?.title,
              propertyLocation: property?.location,
              checkIn,
              checkOut,
              guests,
              nights,
              total: totalINR,
              totalINR,
              paymentId: razorpayPaymentId,
            }),
          });

          const emailResult = await emailRes.json();

          if (emailResult.success) {
            logger.info("✅ Email queued successfully, ID:", emailResult.id);
          } else {
            logger.error("⚠️ Email API returned error:", emailResult.error);
          }
        } catch (emailErr) {
          // Email failure should NOT block the booking confirmation
          logger.error("⚠️ Email dispatch failed (non-blocking):", emailErr);
        }

        // ── Step 3: Show confirmation screen only after email processing ──
        setShowPaymentModal(false);
        setBookingSuccess(true);
      } else {
        logger.error("❌ Booking creation failed:", result.error);
        setBookingError(result.error || "Booking could not be completed. Please try again.");
      }
    } catch (err) {
      logger.error("❌ saveBooking failed:", err);
      setBookingError("Network error — payment was successful but booking save failed. Please contact support.");
    }
  }

  // SUCCESS SCREEN
  if (bookingSuccess) {
    return (
      <div style={{ background: "#080808", minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:wght@300;400;500&family=DM+Sans:wght@400;500;600&display=swap'); @keyframes spin { to { transform: rotate(360deg); } }`}</style>
        <div style={{ textAlign: "center", padding: 48, background: "#0f0f0f", border: "1px solid rgba(201,169,110,0.25)", borderRadius: 24, maxWidth: 480, width: "90%" }}>
          <div style={{ fontSize: 64, marginBottom: 20 }}>✅</div>
          <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 36, fontWeight: 300, color: "#fff", marginBottom: 10 }}>Payment Successful!</h2>
          <p style={{ color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans', sans-serif", fontSize: 14, marginBottom: 6 }}>{property.title}</p>
          <p style={{ color: "rgba(255,255,255,0.4)", fontFamily: "'DM Sans', sans-serif", fontSize: 14, marginBottom: 6 }}>{checkIn} → {checkOut} · {nights} nights · {guests} guest{guests > 1 ? "s" : ""}</p>
          <p style={{ color: "#c9a96e", fontFamily: "'Cormorant Garamond', serif", fontSize: 26, marginBottom: 8 }}>{formatINR(totalINR)} paid</p>
          {paymentId && <p style={{ color: "rgba(255,255,255,0.2)", fontFamily: "'DM Sans', sans-serif", fontSize: 11, marginBottom: 32, letterSpacing: 1 }}>Payment ID: {paymentId}</p>}
          <div style={{ display: "flex", gap: 12, justifyContent: "center", flexWrap: "wrap" }}>
            <button onClick={() => router.push("/dashboard")}
              style={{ background: "linear-gradient(135deg, #c9a96e, #a07840)", color: "#080808", border: "none", borderRadius: 40, padding: "12px 28px", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "'DM Sans', sans-serif", letterSpacing: 1.5, textTransform: "uppercase" }}>
              View My Bookings
            </button>
            <button onClick={() => router.push("/")}
              style={{ background: "transparent", color: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 40, padding: "12px 28px", fontSize: 12, cursor: "pointer", fontFamily: "'DM Sans', sans-serif" }}>
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <main style={{ fontFamily: "'Cormorant Garamond', serif", background: "#080808", minHeight: "100vh", color: "#fff" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;0,500;0,600;1,300;1,400;1,500&family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500;9..40,600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-thumb { background: #c9a96e; border-radius: 2px; }

        /* DATE INPUT STYLES */
        input[type="date"] { color-scheme: dark; }
        input[type="date"]::-webkit-calendar-picker-indicator { filter: invert(1) opacity(0.7); cursor: pointer; width: 16px; height: 16px; }
        input[type="date"]::-webkit-datetime-edit { color: rgba(255,255,255,0.85); }
        input[type="date"]::-webkit-datetime-edit-fields-wrapper { color: rgba(255,255,255,0.85); }
        input[type="date"]::-webkit-datetime-edit-text { color: rgba(201,169,110,0.4); }
        input[type="date"]::-webkit-datetime-edit-month-field:focus,
        input[type="date"]::-webkit-datetime-edit-day-field:focus,
        input[type="date"]::-webkit-datetime-edit-year-field:focus { background: rgba(201,169,110,0.15); border-radius: 3px; outline: none; color: #fff; }

        .gold { background: linear-gradient(135deg, #c9a96e, #f0d898, #a07840); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .section-label { font-family: 'DM Sans', sans-serif; font-size: 10px; letter-spacing: 4px; text-transform: uppercase; color: #c9a96e; }
        .nav { position: sticky; top: 0; z-index: 100; background: rgba(8,8,8,0.95); backdrop-filter: blur(24px); border-bottom: 1px solid rgba(201,169,110,0.1); padding: 0 56px; }
        .nav-inner { max-width: 1440px; margin: 0 auto; display: flex; align-items: center; justify-content: space-between; height: 74px; }
        .brand { display: flex; align-items: center; gap: 10px; text-decoration: none; }
        .brand-circle { width: 34px; height: 34px; background: linear-gradient(135deg, #c9a96e, #a07840); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-family: 'Cormorant Garamond', serif; font-size: 18px; font-style: italic; font-weight: 600; color: #080808; }
        .brand-name { font-family: 'DM Sans', sans-serif; font-size: 13px; font-weight: 600; letter-spacing: 5px; text-transform: uppercase; background: linear-gradient(135deg, #c9a96e, #f0d898); -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text; }
        .btn-gold { background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; border: none; border-radius: 12px; padding: 16px; font-size: 15px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; transition: all 0.3s; width: 100%; margin-top: 14px; letter-spacing: 0.5px; }
        .btn-gold:hover { opacity: 0.9; box-shadow: 0 8px 24px rgba(201,169,110,0.35); transform: translateY(-1px); }
        .btn-gold:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }
        .btn-outline-sm { background: transparent; color: rgba(255,255,255,0.6); border: 1px solid rgba(255,255,255,0.12); border-radius: 40px; padding: 9px 18px; font-size: 12px; cursor: pointer; font-family: 'DM Sans', sans-serif; letter-spacing: 0.5px; transition: all 0.3s; display: flex; align-items: center; gap: 6px; }
        .btn-outline-sm:hover { border-color: #c9a96e; color: #c9a96e; }
        .btn-show-more { background: transparent; border: 1px solid rgba(201,169,110,0.3); border-radius: 10px; padding: 12px 24px; color: #c9a96e; font-size: 13px; font-family: 'DM Sans', sans-serif; cursor: pointer; margin-top: 16px; transition: all 0.3s; letter-spacing: 0.5px; }
        .btn-show-more:hover { background: rgba(201,169,110,0.08); }
        .photo-grid { display: grid; grid-template-columns: 1fr 1fr; grid-template-rows: 260px 260px; gap: 10px; border-radius: 20px; overflow: hidden; cursor: pointer; }
        .photo-main { grid-row: 1 / 3; overflow: hidden; }
        .photo-main img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s; }
        .photo-main:hover img { transform: scale(1.04); }
        .photo-side-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .photo-thumb { overflow: hidden; position: relative; }
        .photo-thumb img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s; display: block; }
        .photo-thumb:hover img { transform: scale(1.06); }
        .show-all-btn { position: absolute; bottom: 12px; right: 12px; background: rgba(8,8,8,0.85); backdrop-filter: blur(8px); border: 1px solid rgba(201,169,110,0.3); border-radius: 8px; padding: 6px 14px; font-size: 11px; font-family: 'DM Sans', sans-serif; color: #c9a96e; cursor: pointer; letter-spacing: 0.5px; }
        .gallery-overlay { position: fixed; inset: 0; background: rgba(4,4,4,0.97); z-index: 1000; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; }
        .gallery-close { position: absolute; top: 24px; right: 24px; background: rgba(201,169,110,0.1); border: 1px solid rgba(201,169,110,0.2); color: #c9a96e; font-size: 18px; cursor: pointer; border-radius: 50%; width: 44px; height: 44px; display: flex; align-items: center; justify-content: center; }
        .gallery-arrow { background: rgba(201,169,110,0.1); border: 1px solid rgba(201,169,110,0.2); color: #c9a96e; font-size: 22px; cursor: pointer; border-radius: 50%; width: 52px; height: 52px; display: flex; align-items: center; justify-content: center; transition: all 0.2s; flex-shrink: 0; }
        .gallery-arrow:hover { background: rgba(201,169,110,0.2); }
        .content-wrap { max-width: 1440px; margin: 0 auto; padding: 48px 56px 100px; display: flex; gap: 72px; align-items: flex-start; }
        .content-left { flex: 1; min-width: 0; }
        .divider { border: none; border-top: 1px solid rgba(255,255,255,0.05); margin: 28px 0; }
        .highlight-item { display: flex; gap: 16px; align-items: flex-start; margin-bottom: 22px; }
        .highlight-icon { width: 40px; height: 40px; border-radius: 50%; background: rgba(201,169,110,0.08); border: 1px solid rgba(201,169,110,0.15); display: flex; align-items: center; justify-content: center; font-size: 16px; flex-shrink: 0; }
        .amenity-item { display: flex; align-items: center; gap: 14px; padding: 14px 0; border-bottom: 1px solid rgba(255,255,255,0.04); }
        .rating-bar-wrap { display: grid; grid-template-columns: 1fr 1fr; gap: 10px 48px; margin-bottom: 32px; }
        .rating-bar-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .rating-bar-bg { flex: 1; height: 3px; background: rgba(255,255,255,0.08); border-radius: 2px; }
        .rating-bar-fill { height: 100%; background: linear-gradient(135deg, #c9a96e, #f0d898); border-radius: 2px; }
        .review-card { padding: 24px 0; border-bottom: 1px solid rgba(255,255,255,0.05); }
        .booking-card { width: 400px; position: sticky; top: 88px; flex-shrink: 0; }
        .booking-box { background: #0d0d0d; border: 1px solid rgba(201,169,110,0.15); border-radius: 20px; padding: 28px; box-shadow: 0 24px 64px rgba(0,0,0,0.5); }
        .date-box { border: 1px solid rgba(201,169,110,0.2); border-radius: 12px; overflow: hidden; margin-bottom: 12px; background: rgba(255,255,255,0.02); }
        .date-row { display: grid; grid-template-columns: 1fr 1fr; border-bottom: 1px solid rgba(201,169,110,0.1); }
        .date-field { padding: 14px 16px; cursor: pointer; transition: background 0.2s; }
        .date-field:hover { background: rgba(201,169,110,0.05); }
        .date-field:first-child { border-right: 1px solid rgba(201,169,110,0.1); }
        .date-label { font-family: 'DM Sans', sans-serif; font-size: 9px; letter-spacing: 2px; text-transform: uppercase; color: rgba(201,169,110,0.7); margin-bottom: 8px; }
        .date-input { background: transparent; border: none; outline: none; color: #fff; font-family: 'DM Sans', sans-serif; font-size: 13px; width: 100%; cursor: pointer; }
        .guests-field { padding: 14px 16px; }
        .price-row { display: flex; justify-content: space-between; align-items: center; margin-bottom: 12px; font-family: 'DM Sans', sans-serif; font-size: 14px; }
        .price-row-underline { text-decoration: underline; color: rgba(255,255,255,0.5); text-underline-offset: 3px; cursor: pointer; }
        .total-row { display: flex; justify-content: space-between; font-family: 'DM Sans', sans-serif; font-size: 16px; font-weight: 600; padding-top: 16px; border-top: 1px solid rgba(201,169,110,0.1); }
        .host-card { background: #0d0d0d; border: 1px solid rgba(201,169,110,0.12); border-radius: 18px; padding: 22px; margin-top: 16px; display: flex; align-items: center; gap: 14px; }
        .trust-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; margin-top: 16px; }
        .trust-item { background: rgba(201,169,110,0.04); border: 1px solid rgba(201,169,110,0.08); border-radius: 12px; padding: 12px 14px; display: flex; align-items: center; gap: 8px; }
        .map-frame-wrap { border: 1px solid rgba(201,169,110,0.18); border-radius: 18px; overflow: hidden; background: #0d0d0d; box-shadow: 0 24px 60px rgba(0,0,0,0.38); }
        .map-toolbar { display: flex; justify-content: space-between; align-items: center; gap: 10px; padding: 12px; background: rgba(201,169,110,0.06); border-bottom: 1px solid rgba(201,169,110,0.12); flex-wrap: wrap; }
        .map-toggle { background: transparent; border: 1px solid rgba(201,169,110,0.25); color: rgba(255,255,255,0.62); font-family: 'DM Sans', sans-serif; font-size: 11px; letter-spacing: 1px; text-transform: uppercase; border-radius: 999px; padding: 8px 14px; cursor: pointer; transition: all 0.2s; }
        .map-toggle.active { color: #080808; background: linear-gradient(135deg, #c9a96e, #a07840); border-color: transparent; }
        .map-cta { text-decoration: none; border: 1px solid rgba(201,169,110,0.32); color: #c9a96e; font-family: 'DM Sans', sans-serif; font-size: 11px; letter-spacing: 1px; text-transform: uppercase; border-radius: 999px; padding: 8px 14px; }
        .map-embed { width: 100%; height: 320px; border: 0; display: block; }
        .error-box { background: rgba(220,50,50,0.08); border: 1px solid rgba(220,50,50,0.2); border-radius: 10px; padding: 12px 16px; margin-top: 12px; font-family: 'DM Sans', sans-serif; font-size: 13px; color: #e07070; line-height: 1.5; }
        .signin-box { background: rgba(201,169,110,0.06); border: 1px solid rgba(201,169,110,0.15); border-radius: 10px; padding: 14px 18px; margin-top: 12px; text-align: center; }

        /* PAYMENT MODAL */
        .modal-overlay { position: fixed; inset: 0; background: rgba(0,0,0,0.85); backdrop-filter: blur(8px); z-index: 500; display: flex; align-items: center; justify-content: center; padding: 24px; }
        .modal-box { background: #0f0f0f; border: 1px solid rgba(201,169,110,0.25); border-radius: 24px; padding: 40px; max-width: 460px; width: 100%; box-shadow: 0 40px 100px rgba(0,0,0,0.8); }
        .modal-row { display: flex; justify-content: space-between; padding: 12px 0; border-bottom: 1px solid rgba(255,255,255,0.04); font-family: 'DM Sans', sans-serif; font-size: 14px; }
        .pay-btn { width: 100%; background: linear-gradient(135deg, #c9a96e, #a07840); color: #080808; border: none; border-radius: 40px; padding: 16px; font-size: 14px; font-weight: 700; cursor: pointer; font-family: 'DM Sans', sans-serif; letter-spacing: 1.5px; text-transform: uppercase; margin-top: 24px; transition: all 0.3s; display: flex; align-items: center; justify-content: center; gap: 10px; }
        .pay-btn:hover { box-shadow: 0 8px 28px rgba(201,169,110,0.4); transform: translateY(-1px); }
        .pay-btn:disabled { opacity: 0.4; cursor: not-allowed; transform: none; }
        .cancel-btn { width: 100%; background: transparent; color: rgba(255,255,255,0.3); border: none; padding: 12px; font-size: 13px; cursor: pointer; font-family: 'DM Sans', sans-serif; margin-top: 8px; }
        .cancel-btn:hover { color: rgba(255,255,255,0.6); }

        @keyframes spin { to { transform: rotate(360deg); } }

        @media (max-width: 900px) {
          .content-wrap { flex-direction: column; padding: 24px; }
          .booking-card { width: 100%; position: static; }
          .photo-grid { grid-template-columns: 1fr; grid-template-rows: 300px; }
          .photo-main { grid-row: auto; }
          .nav { padding: 0 24px; }
          .rating-bar-wrap { grid-template-columns: 1fr; }
        }

        /* CUSTOM CALENDAR & REACT-DAY-PICKER STYLES */
        @keyframes fadeInScale {
          from { opacity: 0; transform: scale(0.97); }
          to { opacity: 1; transform: scale(1); }
        }
        .calendar-popover {
          position: absolute;
          top: 100%;
          left: 0;
          right: 0;
          background: #0f0f0f;
          border: 1px solid rgba(201,169,110,0.25);
          border-radius: 16px;
          padding: 16px;
          margin-top: 8px;
          z-index: 200;
          box-shadow: 0 16px 48px rgba(0,0,0,0.85);
          animation: fadeInScale 0.2s cubic-bezier(0.16, 1, 0.3, 1);
          display: flex;
          flex-direction: column;
          align-items: center;
        }
        .rdp {
          --rdp-cell-size: 38px;
          --rdp-accent-color: #c9a96e;
          --rdp-background-color: rgba(201, 169, 110, 0.15);
          --rdp-accent-color-transparent: rgba(201, 169, 110, 0.08);
          margin: 0;
          color: #fff;
          font-family: 'DM Sans', sans-serif;
        }
        .rdp-months {
          justify-content: center;
        }
        .rdp-caption_label {
          font-family: 'Cormorant Garamond', serif;
          font-size: 15px;
          font-weight: 500;
          color: #fff;
          text-transform: capitalize;
        }
        .rdp-nav_button {
          color: #c9a96e;
          background: transparent;
          border: 1px solid rgba(201,169,110,0.2);
          border-radius: 50%;
          width: 26px;
          height: 26px;
          display: flex;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: all 0.2s;
        }
        .rdp-nav_button:hover {
          background: rgba(201,169,110,0.1);
          border-color: #c9a96e;
        }
        .rdp-head_cell {
          font-family: 'DM Sans', sans-serif;
          font-size: 10px;
          font-weight: 600;
          letter-spacing: 1px;
          text-transform: uppercase;
          color: rgba(255,255,255,0.4);
          padding-bottom: 6px;
        }
        .rdp-day {
          font-family: 'DM Sans', sans-serif;
          font-size: 11.5px;
          color: #fff;
          border-radius: 50%;
          transition: all 0.15s;
          cursor: pointer;
        }
        .rdp-day:hover:not(.rdp-day_disabled) {
          background: rgba(201,169,110,0.2) !important;
          color: #fff;
        }
        .rdp-day_selected {
          background: linear-gradient(135deg, #c9a96e, #a07840) !important;
          color: #080808 !important;
          font-weight: 600;
        }
        .rdp-day_range_middle {
          background: rgba(201,169,110,0.12) !important;
          color: #fff !important;
          border-radius: 0 !important;
        }
        .rdp-day_range_start {
          border-top-left-radius: 50% !important;
          border-bottom-left-radius: 50% !important;
          background: linear-gradient(135deg, #c9a96e, #a07840) !important;
          color: #080808 !important;
        }
        .rdp-day_range_end {
          border-top-right-radius: 50% !important;
          border-bottom-right-radius: 50% !important;
          background: linear-gradient(135deg, #c9a96e, #a07840) !important;
          color: #080808 !important;
        }
        .rdp-day_disabled {
          color: rgba(255,255,255,0.15) !important;
          cursor: not-allowed;
          text-decoration: line-through;
          opacity: 1;
        }
        .rdp-day_today {
          border: 1px solid rgba(201,169,110,0.4);
          font-weight: 600;
        }
        .calendar-footer {
          display: flex;
          justify-content: space-between;
          width: 100%;
          margin-top: 12px;
          padding-top: 12px;
          border-top: 1px solid rgba(255,255,255,0.05);
        }
        .calendar-footer-btn {
          background: transparent;
          border: none;
          color: rgba(255,255,255,0.5);
          font-family: 'DM Sans', sans-serif;
          font-size: 11px;
          letter-spacing: 1px;
          text-transform: uppercase;
          cursor: pointer;
          padding: 6px 12px;
          transition: all 0.2s;
        }
        .calendar-footer-btn:hover {
          color: #c9a96e;
        }
      `}</style>

      {/* PAYMENT MODAL */}
      {showPaymentModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowPaymentModal(false)}>
          <div className="modal-box">
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 24 }}>
              <div style={{ width: 40, height: 40, background: "linear-gradient(135deg, #c9a96e, #a07840)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center" }}>
                <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 20, fontStyle: "italic", fontWeight: 600, color: "#080808" }}>V</span>
              </div>
              <div>
                <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 22, color: "#fff" }}>Confirm & Pay</p>
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)" }}>Secure payment via Razorpay</p>
              </div>
            </div>

            {/* Summary */}
            <div style={{ background: "#161616", borderRadius: 14, padding: "16px 18px", marginBottom: 20 }}>
              <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, marginBottom: 4 }}>{property.title}</p>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)", letterSpacing: 1, marginBottom: 12 }}>{property.location}</p>
              <div style={{ display: "flex", gap: 20 }}>
                {[{ label: "Check In", value: checkIn }, { label: "Check Out", value: checkOut }, { label: "Guests", value: String(guests) }].map(d => (
                  <div key={d.label}>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 9, letterSpacing: 2, color: "rgba(255,255,255,0.3)", textTransform: "uppercase" }}>{d.label}</p>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "#fff" }}>{d.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Price */}
            <div className="modal-row">
              <span style={{ color: "rgba(255,255,255,0.5)" }}>{unitPriceDisplay} × {nights} nights</span>
              <span style={{ color: "rgba(255,255,255,0.8)" }}>{subtotalDisplay}</span>
            </div>
            <div className="modal-row">
              <span style={{ color: "rgba(255,255,255,0.5)" }}>Taxes</span>
              <span style={{ color: "rgba(255,255,255,0.8)" }}>{taxesDisplay}</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", padding: "16px 0 0", fontFamily: "'DM Sans', sans-serif", fontSize: 16, fontWeight: 600 }}>
              <span>Total (INR)</span>
              <span style={{ color: "#c9a96e" }}>{totalDisplay}</span>
            </div>
            <button className="pay-btn" onClick={handleRazorpayPayment} disabled={bookingLoading}>
              {bookingLoading
                ? <div style={{ width: 16, height: 16, border: "2px solid #080808", borderTopColor: "transparent", borderRadius: "50%", animation: "spin 0.8s linear infinite" }} />
                : <>💳 Pay {formatINR(totalINR)} via Razorpay</>}
            </button>
            <button className="cancel-btn" onClick={() => setShowPaymentModal(false)}>Cancel</button>

            <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 16 }}>
              {["🔒 Secure", "⚡ Instant", "🛡️ Protected"].map(b => (
                <span key={b} style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.2)" }}>{b}</span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* NAVBAR */}
      <nav className="nav">
        <div className="nav-inner">
          <Link href="/" className="brand">
            <div className="brand-circle">V</div>
            <span className="brand-name">Vilora's</span>
          </Link>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => setWishlist(!wishlist)} className="btn-outline-sm">
              {wishlist ? "❤️" : "🤍"} Save
            </button>
            <button className="btn-outline-sm" onClick={() => {
              if (navigator.share) { navigator.share({ title: property.title, url: window.location.href }); }
              else { navigator.clipboard.writeText(window.location.href); alert("Link copied!"); }
            }}>🔗 Share</button>
          </div>
        </div>
      </nav>

      {/* PHOTO SECTION */}
      <div style={{ maxWidth: 1440, margin: "0 auto", padding: "32px 56px 0" }}>
        <Link href="/" style={{ display: "inline-flex", alignItems: "center", gap: 8, color: "rgba(255,255,255,0.4)", textDecoration: "none", fontFamily: "'DM Sans', sans-serif", fontSize: 13, marginBottom: 20, transition: "color 0.2s" }}
          onMouseEnter={e => e.currentTarget.style.color = "#c9a96e"}
          onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.4)"}>
          ← Back to listings
        </Link>

        <h1 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: "clamp(28px, 4vw, 46px)", fontWeight: 400, marginBottom: 10, lineHeight: 1.1 }}>{property.title}</h1>
        <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap", marginBottom: 24, fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>
          <span style={{ display: "flex", alignItems: "center", gap: 4 }}><span style={{ color: "#c9a96e" }}>★</span><strong>{property.rating}</strong></span>
          <span style={{ color: "rgba(255,255,255,0.2)" }}>·</span>
          <span style={{ color: "rgba(255,255,255,0.5)", textDecoration: "underline", cursor: "pointer", textUnderlineOffset: "3px" }}>{property.reviews} reviews</span>
          <span style={{ color: "rgba(255,255,255,0.2)" }}>·</span>
          {property.host.superhost && <span style={{ color: "#c9a96e" }}>🏅 Superhost</span>}
          <span style={{ color: "rgba(255,255,255,0.2)" }}>·</span>
          <span style={{ color: "rgba(255,255,255,0.5)" }}>{property.location}</span>
        </div>

        <div className="photo-grid" onClick={() => setShowGallery(true)}>
          <div className="photo-main"><img src={property.images[0]} alt={property.title} /></div>
          <div style={{ display: "grid", gridTemplateRows: "1fr 1fr", gap: 10 }}>
            <div className="photo-side-grid">
              {property.images.slice(1, 3).map((img, i) => <div key={i} className="photo-thumb"><img src={img} alt="" /></div>)}
            </div>
            <div className="photo-side-grid">
              {property.images.slice(3, 5).map((img, i) => (
                <div key={i} className="photo-thumb" style={{ position: "relative" }}>
                  <img src={img} alt="" />
                  {i === 1 && <button className="show-all-btn">Show all photos</button>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* GALLERY */}
      {showGallery && (
        <div className="gallery-overlay">
          <button className="gallery-close" onClick={() => setShowGallery(false)}>✕</button>
          <div style={{ display: "flex", alignItems: "center", gap: 20, width: "100%", maxWidth: 920 }}>
            <button className="gallery-arrow" onClick={() => setActiveImg(Math.max(0, activeImg - 1))}>‹</button>
            <img src={property.images[activeImg]} alt="" style={{ flex: 1, maxHeight: "72vh", objectFit: "contain", borderRadius: 16 }} />
            <button className="gallery-arrow" onClick={() => setActiveImg(Math.min(property.images.length - 1, activeImg + 1))}>›</button>
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            {property.images.map((img, i) => (
              <img key={i} src={img} alt="" onClick={() => setActiveImg(i)}
                style={{ width: 64, height: 64, objectFit: "cover", borderRadius: 10, cursor: "pointer", opacity: activeImg === i ? 1 : 0.4, border: activeImg === i ? "2px solid #c9a96e" : "2px solid transparent", transition: "all 0.2s" }} />
            ))}
          </div>
          <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.3)", marginTop: 14, letterSpacing: 2 }}>{activeImg + 1} / {property.images.length}</p>
        </div>
      )}

      {/* MAIN CONTENT */}
      <div className="content-wrap">
        <div className="content-left">

          {/* Host */}
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 28 }}>
            <div>
              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 26, fontWeight: 400, marginBottom: 6 }}>Hosted by {property.host.name}</h2>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.35)", letterSpacing: "0.3px" }}>
                {property.guests} guests · {property.bedrooms} bedrooms · {property.beds} beds · {property.baths} baths
              </p>
            </div>
            <img src={property.host.avatar} alt={property.host.name} style={{ width: 56, height: 56, borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(201,169,110,0.3)" }} />
          </div>

          <hr className="divider" />

          {/* Highlights */}
          <div style={{ marginBottom: 28 }}>
            {[
              { icon: "🏅", title: `${property.host.name} is a Superhost`, desc: "Superhosts are experienced, highly rated hosts committed to providing great stays." },
              { icon: "📍", title: "Great location", desc: "95% of recent guests gave the location a 5-star rating." },
              { icon: "🔑", title: "Seamless check-in", desc: "100% of recent guests gave the check-in process a 5-star rating." },
            ].map(h => (
              <div key={h.title} className="highlight-item">
                <div className="highlight-icon">{h.icon}</div>
                <div>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500, marginBottom: 3 }}>{h.title}</p>
                  <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.35)", lineHeight: 1.6 }}>{h.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <hr className="divider" />
          <div style={{ marginBottom: 28 }}>
            <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 18, lineHeight: 1.85, color: "rgba(255,255,255,0.75)", fontWeight: 300 }}>{property.description}</p>
          </div>

          <hr className="divider" />
          <div style={{ marginBottom: 28 }}>
            <span className="section-label" style={{ display: "block", marginBottom: 20 }}>What this place offers</span>
            {(showAllAmenities ? property.amenities : property.amenities.slice(0, 6)).map(a => (
              <div key={a.label} className="amenity-item">
                <span style={{ fontSize: 20 }}>{a.icon}</span>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, color: "rgba(255,255,255,0.7)" }}>{a.label}</span>
              </div>
            ))}
            <button className="btn-show-more" onClick={() => setShowAllAmenities(!showAllAmenities)}>
              {showAllAmenities ? "Show less" : `Show all ${property.amenities.length} amenities`}
            </button>
          </div>

          <hr className="divider" />
          <div style={{ marginBottom: 32 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 28 }}>
              <span style={{ color: "#c9a96e", fontSize: 18 }}>★</span>
              <h2 style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 28, fontWeight: 400 }}>{property.rating} · {property.reviews} reviews</h2>
            </div>
            <div className="rating-bar-wrap">
              {[["Cleanliness", 4.9], ["Accuracy", 4.8], ["Check-in", 5.0], ["Communication", 4.9], ["Location", 4.7], ["Value", 4.6]].map(([label, val]) => (
                <div key={String(label)} className="rating-bar-row">
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.4)", minWidth: 110 }}>{label}</span>
                  <div className="rating-bar-bg"><div className="rating-bar-fill" style={{ width: `${(Number(val) / 5) * 100}%` }} /></div>
                  <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.5)", minWidth: 24 }}>{val}</span>
                </div>
              ))}
            </div>
            {property.reviewList.map(r => (
              <div key={r.name} className="review-card">
                <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
                  <img src={r.avatar} alt={r.name} style={{ width: 42, height: 42, borderRadius: "50%", objectFit: "cover", border: "1px solid rgba(201,169,110,0.2)" }} />
                  <div>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500, marginBottom: 2 }}>{r.name}</p>
                    <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.3)" }}>{r.date}</p>
                  </div>
                  <div style={{ marginLeft: "auto", color: "#c9a96e", fontSize: 12 }}>{"★".repeat(r.rating)}</div>
                </div>
                <p style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 17, lineHeight: 1.7, color: "rgba(255,255,255,0.65)", fontWeight: 300 }}>{r.text}</p>
              </div>
            ))}
          </div>

          <hr className="divider" />
          <div>
            <span className="section-label" style={{ display: "block", marginBottom: 8 }}>Where you'll be</span>
            <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.35)", marginBottom: 20 }}>{property.location}</p>
            <div className="map-frame-wrap">
              <div className="map-toolbar">
                <div style={{ display: "flex", gap: 8 }}>
                  <button className={`map-toggle ${mapMode === "roadmap" ? "active" : ""}`} onClick={() => setMapMode("roadmap")}>Roadmap</button>
                  <button className={`map-toggle ${mapMode === "satellite" ? "active" : ""}`} onClick={() => setMapMode("satellite")}>Satellite</button>
                </div>
                <a className="map-cta" href={directionsUrl} target="_blank" rel="noreferrer">
                  Open directions ↗
                </a>
              </div>
              <iframe
                title={`${property.title} location map`}
                loading="lazy"
                allowFullScreen
                referrerPolicy="no-referrer-when-downgrade"
                className="map-embed"
                src={embedMapUrl}
              />
            </div>
          </div>
        </div>

        {/* BOOKING CARD */}
        <div className="booking-card">
          <div className="booking-box">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 22 }}>
              <div>
                <span style={{ fontFamily: "'Cormorant Garamond', serif", fontSize: 32, fontWeight: 500 }} className="gold">{unitPriceDisplay}</span>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 13, color: "rgba(255,255,255,0.3)", marginLeft: 6 }}>/night</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: 5, fontFamily: "'DM Sans', sans-serif", fontSize: 13 }}>
                <span style={{ color: "#c9a96e" }}>★</span>
                <span style={{ color: "rgba(255,255,255,0.6)" }}>{property.rating}</span>
                <span style={{ color: "rgba(255,255,255,0.25)" }}>·</span>
                <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 12 }}>{property.reviews} reviews</span>
              </div>
            </div>

            <PropertyCalendar
              checkIn={checkIn}
              checkOut={checkOut}
              onChange={(start, end) => {
                setCheckIn(start);
                setCheckOut(end);
              }}
              disabledDates={disabledDates}
              guests={guests}
              setGuests={setGuests}
              maxGuests={property.guests}
            />

            {isSignedIn ? (
              <button className="btn-gold" onClick={handleReserveClick} disabled={bookingLoading}>
                {bookingLoading ? "⏳ Processing..." : "Reserve Now"}
              </button>
            ) : (
              <SignInButton mode="modal">
                <button className="btn-gold">Sign in to Reserve</button>
              </SignInButton>
            )}

            {bookingError && <div className="error-box">⚠️ {bookingError}</div>}

            {!isSignedIn && (
              <div className="signin-box">
                <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.35)" }}>Sign in to book this property instantly</p>
              </div>
            )}

            <p style={{ textAlign: "center", fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.25)", marginTop: 12 }}>You won't be charged yet</p>

            <div style={{ marginTop: 22, paddingTop: 22, borderTop: "1px solid rgba(201,169,110,0.08)" }}>
              <div className="price-row">
                <span className="price-row-underline">{unitPriceDisplay} × {nights} nights</span>
                <span style={{ color: "rgba(255,255,255,0.7)" }}>{subtotalDisplay}</span>
              </div>
              <div className="price-row">
                <span className="price-row-underline">Taxes</span>
                <span style={{ color: "rgba(255,255,255,0.7)" }}>{taxesDisplay}</span>
              </div>
              <div className="total-row">
                <span>Total</span>
                <span className="gold">{totalDisplay}</span>
              </div>
            </div>
          </div>

          <div className="host-card">
            <img src={property.host.avatar} alt={property.host.name} style={{ width: 52, height: 52, borderRadius: "50%", objectFit: "cover", border: "2px solid rgba(201,169,110,0.25)", flexShrink: 0 }} />
            <div style={{ flex: 1 }}>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 500, marginBottom: 3 }}>Hosted by {property.host.name}</p>
              <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.3)", marginBottom: 4 }}>Member since {property.host.joined} · {property.host.totalReviews} reviews</p>
              {property.host.superhost && <p style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "#c9a96e" }}>🏅 Superhost</p>}
            </div>
            <button style={{ background: "transparent", border: "1px solid rgba(201,169,110,0.25)", borderRadius: 40, padding: "8px 16px", color: "#c9a96e", fontSize: 12, fontFamily: "'DM Sans', sans-serif", cursor: "pointer", flexShrink: 0, transition: "all 0.2s" }}
              onMouseEnter={e => e.currentTarget.style.background = "rgba(201,169,110,0.1)"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
              Contact
            </button>
          </div>

          <div className="trust-grid">
            {[{ icon: "🛡️", label: "Vilora's Cover" }, { icon: "💳", label: "Secure Payment" }, { icon: "🔄", label: "Free Cancellation" }, { icon: "⚡", label: "Instant Confirm" }].map(b => (
              <div key={b.label} className="trust-item">
                <span style={{ fontSize: 16 }}>{b.icon}</span>
                <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, color: "rgba(255,255,255,0.35)" }}>{b.label}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <footer style={{ borderTop: "1px solid rgba(201,169,110,0.08)", padding: "24px 56px", background: "#050505", display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 26, height: 26, background: "linear-gradient(135deg, #c9a96e, #a07840)", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Cormorant Garamond', serif", fontSize: 14, fontStyle: "italic", color: "#080808" }}>V</div>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 11, fontWeight: 600, letterSpacing: 4, textTransform: "uppercase", background: "linear-gradient(135deg, #c9a96e, #f0d898)", WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent" }}>Vilora's</span>
          <span style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.2)", marginLeft: 8 }}>© 2026 Vilora's, Inc.</span>
        </div>
        <div style={{ display: "flex", gap: 24 }}>
          {["Privacy", "Terms", "Sitemap", `🌐 ${language}`, "₹ INR"].map(l => (
            <a key={l} href="#" style={{ fontFamily: "'DM Sans', sans-serif", fontSize: 12, color: "rgba(255,255,255,0.2)", textDecoration: "none" }}
              onMouseEnter={e => e.currentTarget.style.color = "#c9a96e"}
              onMouseLeave={e => e.currentTarget.style.color = "rgba(255,255,255,0.2)"}>{l}</a>
          ))}
        </div>
      </footer>
    </main>
  );
}
