/**
 * chatbotService.js
 * Gemini AI chatbot — context-aware campus event assistant.
 */
import { GoogleGenerativeAI } from '@google/generative-ai';
import { EVENTS } from '../data/events';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;

const SYSTEM_PROMPT = `You are CampusBot, a helpful assistant for the CampusEvents university event booking platform. Help students find events, answer questions about booking, ticket policies, and campus activities. Be friendly, concise, and helpful. If asked about specific events, refer to the events data provided. Do not answer questions unrelated to campus events.

Here are the current campus events:
${EVENTS.map((e) => `• ${e.title} | ${e.department} | ${e.category} | Date: ${e.date} | Time: ${e.time} | Venue: ${e.venue} | Price: ${e.price === 0 ? 'Free' : '₹' + e.price} | Available: ${e.availableTickets}/${e.totalTickets}`).join('\n')}

Booking policies:
- Students can book up to 5 tickets per event.
- Free events do not require payment.
- Paid events are processed through Razorpay.
- A digital QR-code ticket is generated after booking.
- Confirmation email is sent via EmailJS.
- Refunds are subject to university policy — direct users to the IT Support Helpdesk.
- Faculty can manage events via the Faculty Dashboard.
`;

let chatSession = null;

/** Start or return the existing chat session */
const getChat = () => {
  if (chatSession) return chatSession;

  const genAI = new GoogleGenerativeAI(API_KEY);
  const model = genAI.getGenerativeModel({
    model: 'gemini-2.0-flash',
    systemInstruction: SYSTEM_PROMPT,
  });

  chatSession = model.startChat({
    generationConfig: {
      temperature: 0.7,
      maxOutputTokens: 512,
    },
  });

  return chatSession;
};

/**
 * Send a message and get a response.
 * @param {string} userMessage
 * @returns {Promise<string>} bot reply text
 */
export const sendMessage = async (userMessage) => {
  if (!API_KEY || API_KEY === 'your_gemini_api_key') {
    return '⚠️ Gemini API key is not configured. Please add your key to the .env file (`VITE_GEMINI_API_KEY`).';
  }

  try {
    const chat   = getChat();
    const result = await chat.sendMessage(userMessage);
    const text   = result.response.text();
    return text;
  } catch (err) {
    console.error('Chatbot error:', err);

    // Reset session on error so next attempt starts fresh
    chatSession = null;

    if (err.message?.includes('API_KEY') || err.message?.includes('401')) {
      return '⚠️ Invalid API key. Please check your Gemini API key in .env.';
    }
    if (err.message?.includes('404') || err.message?.includes('not found')) {
      return '⚠️ Model not available. Please check your Gemini API access.';
    }
    if (err.message?.includes('429') || err.message?.includes('quota')) {
      return '⚠️ Rate limit reached. Please wait a moment and try again.';
    }
    return `Sorry, I ran into an issue: ${err.message || 'Unknown error'}. Please try again.`;
  }
};

/** Reset chat session (e.g. on logout) */
export const resetChat = () => {
  chatSession = null;
};
