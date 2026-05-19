
-- Slot mappings: slot letter -> room id
CREATE TABLE public.slot_mappings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  slot TEXT NOT NULL,
  room_id TEXT NOT NULL,
  label TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (slot, room_id)
);

-- Manual blocks: temporary overrides (seminars, events, exams)
CREATE TABLE public.manual_blocks (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  room_id TEXT NOT NULL,
  starts_at TIMESTAMPTZ NOT NULL,
  ends_at TIMESTAMPTZ NOT NULL,
  reason TEXT NOT NULL DEFAULT 'Reserved',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (ends_at > starts_at)
);

CREATE INDEX idx_manual_blocks_room ON public.manual_blocks(room_id);
CREATE INDEX idx_manual_blocks_window ON public.manual_blocks(starts_at, ends_at);

ALTER TABLE public.slot_mappings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.manual_blocks ENABLE ROW LEVEL SECURITY;

-- Public read (this app has no per-user auth; admin writes go via server functions using service role)
CREATE POLICY "Anyone can view slot mappings"
  ON public.slot_mappings FOR SELECT
  USING (true);

CREATE POLICY "Anyone can view manual blocks"
  ON public.manual_blocks FOR SELECT
  USING (true);

-- Seed initial slot mappings from the spec
INSERT INTO public.slot_mappings (slot, room_id, label) VALUES
  ('A', 'TP1-201', 'Slot A'),
  ('B', 'TP1-202', 'Slot B'),
  ('C', 'TP1-201', 'Slot C'),
  ('E', 'TP1-105', 'Slot E'),
  ('F', 'TP1-201', 'Slot F'),
  ('G', 'TP1-105', 'Slot G'),
  ('P17', 'TP1-114', 'Embedded Systems Lab'),
  ('P18', 'TP1-114', 'Embedded Systems Lab');
