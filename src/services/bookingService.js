/**
 * bookingService.js
 * Handles all booking-related Supabase operations.
 */

import { supabase } from '../lib/supabase';

/**
 * Creates a booking record and decrements event available_tickets.
 *
 * @param {Object} params
 * @param {string} params.userId
 * @param {string} params.eventId
 * @param {string} params.fullName
 * @param {string} params.email
 * @param {string} params.phone
 * @param {string} params.studentId
 * @param {number} params.qty
 * @param {number} params.totalPrice
 * @param {string} params.paymentId
 * @param {string} params.qrCodeData  - JSON string to encode in QR
 * @returns {Promise<{ data, error }>}
 */
export const createBooking = async ({
  userId,
  eventId,
  fullName,
  email,
  phone,
  studentId,
  qty,
  totalPrice,
  paymentId,
  qrCodeData,
}) => {
  // 1. Insert booking row
  const { data, error } = await supabase
    .from('bookings')
    .insert({
      user_id:      userId,
      event_id:     eventId,
      full_name:    fullName,
      email,
      phone,
      student_id:   studentId,
      qty,
      total_price:  totalPrice,
      payment_id:   paymentId || null,
      qr_code_data: qrCodeData,
      status:       'confirmed',
    })
    .select()
    .single();

  if (error) return { data: null, error };

  // 2. Decrement available_tickets on the event
  await supabase.rpc('decrement_tickets', { event_id: eventId, amount: qty })
    .then(({ error: rpcErr }) => {
      if (rpcErr) {
        // Fallback: manual update
        return supabase
          .from('events')
          .select('available_tickets')
          .eq('id', eventId)
          .single()
          .then(({ data: ev }) => {
            if (ev) {
              return supabase
                .from('events')
                .update({ available_tickets: Math.max(0, ev.available_tickets - qty) })
                .eq('id', eventId);
            }
          });
      }
    });

  return { data, error: null };
};

/**
 * Fetch all bookings for a user, joined with event details.
 */
export const getUserBookings = async (userId) => {
  const { data, error } = await supabase
    .from('bookings')
    .select(`
      *,
      events (
        id, title, department, date, time, venue, price, image_url
      )
    `)
    .eq('user_id', userId)
    .order('created_at', { ascending: false });

  return { data, error };
};
