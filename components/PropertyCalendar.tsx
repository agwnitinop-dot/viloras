"use client";

import React, { useState, useRef, useEffect } from "react";
import { DayPicker, DateRange } from "react-day-picker";
import "react-day-picker/dist/style.css";

interface PropertyCalendarProps {
  checkIn: string;
  checkOut: string;
  onChange: (checkIn: string, checkOut: string) => void;
  disabledDates: Set<string>;
  guests: number;
  setGuests: (guests: number) => void;
  maxGuests: number;
}

export default function PropertyCalendar({
  checkIn,
  checkOut,
  onChange,
  disabledDates,
  guests,
  setGuests,
  maxGuests
}: PropertyCalendarProps) {
  const [showCalendar, setShowCalendar] = useState(false);
  const calendarRef = useRef<HTMLDivElement>(null);

  // Close calendar popover on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (calendarRef.current && !calendarRef.current.contains(event.target as Node)) {
        setShowCalendar(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Timezone-safe local parsing
  const parseDate = (str: string): Date | undefined => {
    if (!str) return undefined;
    const [y, m, d] = str.split("-").map(Number);
    return new Date(y, m - 1, d);
  };

  // Timezone-safe local formatting
  const formatDate = (date: Date | undefined): string => {
    if (!date) return "";
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  const formatDisplayDate = (dateStr: string) => {
    if (!dateStr) return "";
    const parsed = parseDate(dateStr);
    if (!parsed) return "";
    return parsed.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
  };

  // Map state values to DayPicker DateRange
  const selectedRange: DateRange | undefined = {
    from: parseDate(checkIn),
    to: parseDate(checkOut)
  };

  // Date matcher for disabled dates
  const isDateDisabled = (date: Date) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    // Disable past dates
    if (date < today) return true;

    // Disable booked/blocked dates
    const dateStr = formatDate(date);
    return disabledDates.has(dateStr);
  };

  const handleSelect = (range: DateRange | undefined) => {
    if (!range) {
      onChange("", "");
      return;
    }

    const fromStr = range.from ? formatDate(range.from) : "";
    const toStr = range.to ? formatDate(range.to) : "";

    // Verify selected range doesn't overlap booked/blocked dates
    if (range.from && range.to) {
      let hasConflict = false;
      let current = new Date(range.from);
      const target = new Date(range.to);
      while (current < target) {
        if (disabledDates.has(formatDate(current))) {
          hasConflict = true;
          break;
        }
        current.setDate(current.getDate() + 1);
      }

      if (hasConflict) {
        return;
      } else {
        onChange(fromStr, toStr);
        setShowCalendar(false); // Auto close when range is complete
      }
    } else {
      onChange(fromStr, toStr);
    }
  };

  return (
    <div style={{ position: "relative" }} ref={calendarRef}>
      <div className="date-box">
        <div className="date-row">
          <div className="date-field" onClick={() => setShowCalendar(true)}>
            <div className="date-label">Check-in</div>
            <input
              id="checkin"
              className="date-input"
              type="text"
              readOnly
              placeholder="Add date"
              value={checkIn ? formatDisplayDate(checkIn) : ""}
            />
          </div>
          <div className="date-field" onClick={() => setShowCalendar(true)}>
            <div className="date-label">Checkout</div>
            <input
              id="checkout"
              className="date-input"
              type="text"
              readOnly
              placeholder="Add date"
              value={checkOut ? formatDisplayDate(checkOut) : ""}
            />
          </div>
        </div>
        <div className="guests-field">
          <div className="date-label">Guests</div>
          <select
            value={guests}
            onChange={(e) => setGuests(Number(e.target.value))}
            style={{
              background: "transparent",
              border: "none",
              outline: "none",
              color: "#fff",
              fontFamily: "'DM Sans', sans-serif",
              fontSize: 13,
              cursor: "pointer",
              width: "100%",
            }}
          >
            {Array.from({ length: maxGuests }, (_, i) => (
              <option key={i + 1} value={i + 1} style={{ background: "#111" }}>
                {i + 1} guest{i > 0 ? "s" : ""}
              </option>
            ))}
          </select>
        </div>
      </div>

      {showCalendar && (
        <div className="calendar-popover">
          <DayPicker
            mode="range"
            selected={selectedRange}
            onSelect={handleSelect}
            disabled={isDateDisabled}
          />
          <div className="calendar-footer">
            <button
              type="button"
              className="calendar-footer-btn"
              onClick={() => onChange("", "")}
            >
              Clear dates
            </button>
            <button
              type="button"
              className="calendar-footer-btn"
              style={{ color: "#c9a96e" }}
              onClick={() => setShowCalendar(false)}
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
