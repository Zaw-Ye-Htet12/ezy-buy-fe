'use client';

import { useState, useMemo } from 'react';
import { Clock, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

// ─── Types ──────────────────────────────────────────────────────────────────

interface TimeSlot {
  id: string;
  label: string;
  time: string; // ISO-ish for display
}

interface TimeSlotPickerProps {
  selectedSlotId: string | null;
  onSelect: (slotId: string) => void;
}

// ─── Slot Generation ────────────────────────────────────────────────────────

/**
 * Generates realistic time slots for Today only.
 * Slots are 30-minute windows between 09:00 and 20:00.
 * Past slots for today are excluded.
 */
function generateSlots(): { date: Date; label: string; slots: TimeSlot[] }[] {
  const days: { date: Date; label: string; slots: TimeSlot[] }[] = [];
  const now = new Date();

  // Only generate for d = 0 (Today)
  const d = 0;
  const date = new Date(now);
  date.setDate(date.getDate() + d);
  date.setHours(0, 0, 0, 0);

  const dayLabel = 'Today';

  const slots: TimeSlot[] = [];

  // Add "Immediate" option
  slots.push({
    id: 'immediate',
    label: 'Immediate / Pick up now',
    time: now.toISOString(),
  });

  // Generate 30-minute slots from 09:00 to 19:30 (last slot starts at 19:30)
  for (let hour = 9; hour < 20; hour++) {
    for (const min of [0, 30]) {
      const slotStart = new Date(date);
      slotStart.setHours(hour, min, 0, 0);

      // Skip slots that are in the past (plus a 30-minute buffer for preparation)
      if (slotStart.getTime() <= now.getTime() + 30 * 60 * 1000) {
        continue;
      }

      const endMin = min + 30;
      const endHour = endMin >= 60 ? hour + 1 : hour;
      const endMinNorm = endMin >= 60 ? 0 : endMin;

      const formatTime = (h: number, m: number) => {
        const period = h >= 12 ? 'PM' : 'AM';
        const h12 = h % 12 === 0 ? 12 : h % 12;
        return `${h12}:${String(m).padStart(2, '0')} ${period}`;
      };

      const id = `${date.toISOString().split('T')[0]}_${String(hour).padStart(2, '0')}${String(min).padStart(2, '0')}`;
      const label = `${formatTime(hour, min)} – ${formatTime(endHour, endMinNorm)}`;

      slots.push({ id, label, time: slotStart.toISOString() });
    }
  }

  days.push({ date, label: dayLabel, slots });

  return days;
}

// ─── Component ──────────────────────────────────────────────────────────────

export function TimeSlotPicker({ selectedSlotId, onSelect }: TimeSlotPickerProps) {
  const days = useMemo(() => generateSlots(), []);
  const [activeDayIndex, setActiveDayIndex] = useState(0);

  const activeDay = days[activeDayIndex];

  return (
    <div className="space-y-4">
      <div className="bg-amber-50 dark:bg-amber-950/30 border border-amber-100 dark:border-amber-900/50 rounded-xl p-3 flex items-start gap-3">
        <Clock className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
        <div>
          <p className="text-xs font-semibold text-amber-800 dark:text-amber-400">
            Same-Day Pickup Only
          </p>
          <p className="text-[10px] text-amber-700/80 dark:text-amber-500/80 mt-0.5 leading-relaxed">
            To ensure product availability, we only accept pickup orders for today. Stock is not guaranteed for future dates.
          </p>
        </div>
      </div>

      {/* Time Slots Grid */}
      {activeDay && activeDay.slots.length > 0 ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[240px] overflow-y-auto pr-1 custom-scrollbar">
          {activeDay.slots.map((slot) => {
            const isSelected = selectedSlotId === slot.id;
            return (
              <button
                key={slot.id}
                type="button"
                onClick={() => onSelect(slot.id)}
                className={cn(
                  'flex items-center justify-center gap-2 py-2.5 px-3 rounded-lg text-xs font-semibold border transition-all duration-200',
                  isSelected
                    ? 'border-brand-primary bg-brand-primary/10 text-brand-primary ring-1 ring-brand-primary/20'
                    : 'border-gray-100 dark:border-gray-800 text-gray-600 dark:text-gray-400 hover:border-brand-primary/30 hover:bg-brand-primary/5'
                )}
              >
                {isSelected ? (
                  <Check className="h-3 w-3 shrink-0" />
                ) : (
                  <Clock className="h-3 w-3 shrink-0 opacity-40" />
                )}
                {slot.label}
              </button>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-8 bg-gray-50 dark:bg-muted/30 rounded-xl border border-gray-100 dark:border-gray-800 border-dashed">
          <Clock className="h-8 w-8 text-gray-300 mx-auto mb-2" />
          <p className="text-sm text-gray-500 font-medium">No more slots available today.</p>
          <p className="text-xs text-gray-400 mt-1">Please try again tomorrow morning.</p>
        </div>
      )}
    </div>
  );
}
