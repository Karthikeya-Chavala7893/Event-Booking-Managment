/**
 * eventService.js
 * Faculty CRUD operations on the events table.
 */
import { supabase } from '../lib/supabase';

/** Fetch all events with booking counts */
export const getEvents = async () => {
  const { data, error } = await supabase
    .from('events')
    .select('*')
    .order('date', { ascending: true });
  return { data, error };
};

/** Create a new event */
export const createEvent = async (eventData, organizerId) => {
  const { data, error } = await supabase
    .from('events')
    .insert({ ...eventData, organizer_id: organizerId, status: 'active' })
    .select()
    .single();
  return { data, error };
};

/** Update an existing event */
export const updateEvent = async (eventId, eventData) => {
  const { data, error } = await supabase
    .from('events')
    .update(eventData)
    .eq('id', eventId)
    .select()
    .single();
  return { data, error };
};

/** Delete an event */
export const deleteEvent = async (eventId) => {
  const { error } = await supabase
    .from('events')
    .delete()
    .eq('id', eventId);
  return { error };
};

/** Get events with their booking stats */
export const getEventsWithStats = async () => {
  const { data: events, error } = await supabase
    .from('events')
    .select(`
      *,
      bookings (id, qty, total_price, email, full_name)
    `)
    .order('date', { ascending: true });

  if (error) return { data: null, error };

  const enriched = events.map((ev) => {
    const bookings   = ev.bookings || [];
    const ticketsSold = bookings.reduce((s, b) => s + (b.qty || 1), 0);
    const revenue     = bookings.reduce((s, b) => s + (b.total_price || 0), 0);
    return { ...ev, ticketsSold, revenue, bookings };
  });

  return { data: enriched, error: null };
};

/** Get dashboard summary stats */
export const getDashboardStats = async () => {
  const { data: events, error: evErr } = await supabase
    .from('events').select('id, total_tickets, available_tickets, price');
  const { data: bookings, error: bkErr } = await supabase
    .from('bookings').select('id, qty, total_price');

  if (evErr || bkErr) return { data: null, error: evErr || bkErr };

  const totalEvents   = events?.length || 0;
  const totalSold     = bookings?.reduce((s, b) => s + (b.qty || 1), 0) || 0;
  const totalRevenue  = bookings?.reduce((s, b) => s + (b.total_price || 0), 0) || 0;
  const avgOccupancy  = totalEvents > 0
    ? Math.round(events.reduce((s, e) => {
        const sold = (e.total_tickets || 0) - (e.available_tickets || 0);
        return s + (e.total_tickets > 0 ? sold / e.total_tickets * 100 : 0);
      }, 0) / totalEvents)
    : 0;

  return {
    data: { totalEvents, totalSold, totalRevenue, avgOccupancy },
    error: null,
  };
};
