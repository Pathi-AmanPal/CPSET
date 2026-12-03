export interface TimelineEvent {
  id: string;
  title: string;
  date: string;
  time?: string;
  posterUrl: string;
  shortDescription: string;
  fullDescription: string;
  registrationUrl?: string;
  venue?: string;
  speaker?: string;
  contact?: string;
  organizers?: string[];
  placement?: 'above' | 'below';
  tag?: string;
  category?: string;
  status?: 'upcoming' | 'ongoing' | 'concluded';
  isPast?: boolean;
  /**
   * Optional custom horizontal attachment point on the timeline (0 to 100%).
   * If omitted, it will automatically distribute across the timeline.
   */
  attachmentXPercent?: number;
}

export interface TimelineAttachmentPoint {
  eventId: string;
  x: number; // pixel coordinate relative to timeline canvas
  y: number; // pixel coordinate relative to timeline canvas
}

export interface EventTimelineCardsProps {
  events: TimelineEvent[];
  /**
   * Relative vertical position of the timeline thread (0 to 1, default 0.5 for vertical center).
   */
  timelinePosition?: number;
  /**
   * Callback when an event card is clicked. If not handled, built-in modal opens.
   */
  onSelectEvent?: (event: TimelineEvent) => void;
  /**
   * Custom attachment points override from external timeline provider.
   */
  customAttachments?: Record<string, { x: number; y: number }>;
  /**
   * Optional real-time wave sampler function provided by the timeline thread.
   * Returns normalized thread Y coordinate (in GL space, e.g. ~0.5) for a given normalized X (0 to 1).
   */
  waveSampler?: (x: number, index?: number) => number;
  /**
   * Enable dynamic fluid strings that wave and undulate in real time with the flow of the main timeline.
   * Default: true.
   */
  dynamicStrings?: boolean;
  className?: string;
}
