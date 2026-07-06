/**
 * emailService.js
 * ─────────────────────────────────────────────────────────────────────
 * Centralised EmailJS wrapper for CampusEvents.
 *
 * Templates configured in EmailJS dashboard:
 *
 *  Template 1 – General Notification  (VITE_EMAILJS_TEMPLATE_NOTIFY)
 *    Variables: to_name, message, event_name, to_email
 *
 *  Template 2 – Booking Confirmation  (VITE_EMAILJS_TEMPLATE_BOOKING)
 *    Variables: to_name, event_name, event_date, venue,
 *               qty, total_paid, booking_id, to_email
 *
 * Usage:
 *   import { sendBookingConfirmation, sendNotification } from '../services/emailService';
 *   await sendBookingConfirmation({ ... });
 * ─────────────────────────────────────────────────────────────────────
 */

import emailjs from '@emailjs/browser';

// ── Config from .env ────────────────────────────────────────────────
const PUBLIC_KEY   = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;
const SERVICE_ID   = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const TMPL_NOTIFY  = import.meta.env.VITE_EMAILJS_TEMPLATE_NOTIFY;
const TMPL_BOOKING = import.meta.env.VITE_EMAILJS_TEMPLATE_BOOKING;

// Initialise EmailJS once (safe to call multiple times)
emailjs.init({ publicKey: PUBLIC_KEY });

// ── Helper ──────────────────────────────────────────────────────────
const send = async (templateId, templateParams) => {
  try {
    const response = await emailjs.send(SERVICE_ID, templateId, templateParams);
    console.log('[EmailJS] sent:', response.status, response.text);
    return { success: true };
  } catch (error) {
    console.error('[EmailJS] error:', error);
    return { success: false, error };
  }
};

// ── Template 2: Booking Confirmation ────────────────────────────────
/**
 * Sends the booking confirmation email to the attendee.
 *
 * @param {Object} params
 * @param {string} params.toEmail      - Recipient's email address
 * @param {string} params.toName       - Recipient's full name
 * @param {string} params.eventName    - Event title
 * @param {string} params.eventDate    - Formatted event date string
 * @param {string} params.venue        - Venue name
 * @param {number} params.qty          - Number of tickets booked
 * @param {string|number} params.total - Total amount paid (0 = "Free")
 * @param {string} params.bookingId    - Booking reference ID
 */
export const sendBookingConfirmation = async ({
  toEmail,
  toName,
  eventName,
  eventDate,
  venue,
  qty,
  total,
  bookingId,
}) => {
  return send(TMPL_BOOKING, {
    to_email:   toEmail,
    to_name:    toName,
    event_name: eventName,
    event_date: eventDate,
    venue:      venue,
    qty:        String(qty),
    total_paid: total === 0 ? 'Free' : `₹${total}`,
    booking_id: bookingId,
  });
};

// ── Template 1: General Notification ────────────────────────────────
/**
 * Sends a general notification email (e.g. event update, cancellation).
 *
 * @param {Object} params
 * @param {string} params.toEmail   - Recipient's email address
 * @param {string} params.toName    - Recipient's full name
 * @param {string} params.message   - Main message body
 * @param {string} params.eventName - Event title for the "Regarding" block
 */
export const sendNotification = async ({
  toEmail,
  toName,
  message,
  eventName,
}) => {
  return send(TMPL_NOTIFY, {
    to_email:   toEmail,
    to_name:    toName,
    message:    message,
    event_name: eventName,
  });
};
