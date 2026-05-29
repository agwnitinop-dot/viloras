"use client";

import { useState } from "react";

type Props = {
  title: string;
  location: string;
  price: string;
  rating: string;
  image: string;
};

export default function PropertyCard({
  title,
  location,
  price,
  rating,
  image,
}: Props) {
  const [open, setOpen] = useState(false);

  return (
    <>
      {/* CARD */}
      <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl overflow-hidden shadow-lg hover:scale-[1.03] hover:shadow-2xl transition duration-300">

        {/* IMAGE */}
        <div className="relative">
          <img
            src={image}
            alt={title}
            className="w-full h-52 object-cover"
          />

          {/* Gradient Overlay */}
          <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>

          {/* Title */}
          <div className="absolute bottom-3 left-4">
            <h2 className="text-lg font-semibold">{title}</h2>
            <p className="text-sm text-gray-300">{location}</p>
          </div>
        </div>

        {/* CONTENT */}
        <div className="p-4">
          <div className="flex justify-between items-center">
            <span className="font-bold text-lg">{price}</span>
            <span className="text-yellow-400">⭐ {rating}</span>
          </div>

          <button
            onClick={() => setOpen(true)}
            className="mt-4 w-full bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 py-2 rounded-xl font-semibold transition"
          >
            Book Now
          </button>
        </div>
      </div>

      {/* MODAL */}
      {open && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50">

          {/* BOX */}
          <div className="bg-white/10 backdrop-blur-lg border border-white/20 rounded-2xl w-full max-w-md p-6 relative shadow-2xl animate-fadeIn">

            {/* CLOSE */}
            <button
              onClick={() => setOpen(false)}
              className="absolute top-3 right-3 text-gray-400 hover:text-white text-lg"
            >
              ✕
            </button>

            {/* TITLE */}
            <h2 className="text-xl font-semibold">{title}</h2>
            <p className="text-gray-400 mb-4">{location}</p>

            {/* FORM */}
            <div className="space-y-4">

              {/* DATES */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs text-gray-400">Check-in</label>
                  <input
                    type="date"
                    className="w-full p-2 rounded bg-white/10 border border-white/20 mt-1 text-white"
                  />
                </div>

                <div>
                  <label className="text-xs text-gray-400">Check-out</label>
                  <input
                    type="date"
                    className="w-full p-2 rounded bg-white/10 border border-white/20 mt-1 text-white"
                  />
                </div>
              </div>

              {/* GUESTS */}
              <div>
                <label className="text-xs text-gray-400">Guests</label>
                <input
                  type="number"
                  placeholder="1"
                  className="w-full p-2 rounded bg-white/10 border border-white/20 mt-1 text-white"
                />
              </div>

              {/* TOTAL */}
              <div className="flex justify-between text-sm mt-2">
                <span className="text-gray-400">Total</span>
                <span className="font-bold">₹20,000</span>
              </div>

              {/* BUTTON */}
              <button className="w-full bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 py-2 rounded-xl font-semibold mt-2 transition">
                Confirm Booking
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
