-- Host Availability Calendar Schema
-- Run this in your Supabase SQL editor

CREATE TABLE availability_calendar (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    property_id BIGINT REFERENCES properties(id) ON DELETE CASCADE,
    date DATE NOT NULL,
    status TEXT CHECK (status IN ('available', 'blocked', 'booked')) NOT NULL,
    custom_price NUMERIC,
    minimum_nights INTEGER,
    maximum_nights INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    UNIQUE(property_id, date)
);

CREATE INDEX idx_availability_property_date ON availability_calendar(property_id, date);
CREATE INDEX idx_availability_status ON availability_calendar(status);

-- Enable RLS
ALTER TABLE availability_calendar ENABLE ROW LEVEL SECURITY;

-- Allow read access to everyone (so public listings can check availability)
CREATE POLICY "Availability calendar is readable by everyone" 
ON availability_calendar FOR SELECT USING (true);

-- Note: Depending on your exact RLS setup for hosts, you may want to add insert/update policies here.
-- For example, allowing users to modify rows if they own the property.
-- Currently, we use server-side service keys in Next.js APIs or trust the server to validate, 
-- but if using browser Supabase clients for writes, add appropriate policies.