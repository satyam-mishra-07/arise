export interface TimelineEntry {
  period: string;
  weight: string;
  muscle: string;
  stamina: string;
  confidence: string;
  color: string;
}

export const TIMELINE: TimelineEntry[] = [
  {
    period: '1 Month',
    weight: '+1-2 kg',
    muscle: 'Increased muscle tone, better posture',
    stamina: 'Noticeably improved endurance',
    confidence: 'Morning energy boost, workout habit locked in',
    color: '#00D4FF',
  },
  {
    period: '3 Months',
    weight: '+3-4 kg',
    muscle: 'Visible arm & shoulder definition',
    stamina: 'Can run 2-3 km without stopping',
    confidence: 'Clothes fit better, posture dramatically improved',
    color: '#00FF88',
  },
  {
    period: '6 Months',
    weight: '+5-6 kg',
    muscle: 'V-taper starting, abs visible when flexed',
    stamina: '40+ pushups, 100 squats in one go',
    confidence: 'Visible physique change, people notice',
    color: '#FFD700',
  },
  {
    period: '1 Year',
    weight: '+8 kg → 60kg',
    muscle: 'Athletic, lean build — Sung Jin-Woo mode',
    stamina: 'Elite bodyweight endurance, full transformation',
    confidence: 'Complete identity shift. Unlocked.',
    color: '#9B59FF',
  },
];
