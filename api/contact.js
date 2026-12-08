// Backend function: receives the contact form and saves it in MongoDB.
// Vercel runs this file automatically at the address /api/contact

const { MongoClient } = require('mongodb');

// Keep one database connection and reuse it between requests (faster)
let clientPromise = null;

function getCollection() {
  if (!clientPromise) {
    const client = new MongoClient(process.env.MONGODB_URI);
    clientPromise = client.connect().catch(function (error) {
      clientPromise = null; // try again on the next request
      throw error;
    });
  }
  return clientPromise.then(function (client) {
    return client.db('dbltech').collection('messages');
  });
}

const SERVICES = ['Web Development', 'Cloud Solutions', 'Cybersecurity', 'Not sure yet'];

// Check the data again on the server. Never trust only the browser.
function validate(data) {
  const errors = {};
  const name = String(data.name || '').trim();
  const email = String(data.email || '').trim();
  const phone = String(data.phone || '').trim();
  const service = String(data.service || '').trim();
  const message = String(data.message || '').trim();

  if (name.length < 2 || name.length > 100) {
    errors.name = 'Please enter your name.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 200) {
    errors.email = 'Please enter a valid email address.';
  }
  if (phone !== '' && !/^[0-9+\-\s]{7,15}$/.test(phone)) {
    errors.phone = 'Please enter a valid phone number.';
  }
  if (!SERVICES.includes(service)) {
    errors.service = 'Please choose a service.';
  }
  if (message.length < 10 || message.length > 2000) {
    errors.message = 'Please write between 10 and 2000 characters.';
  }

  return { errors, clean: { name, email, phone, service, message } };
}

module.exports = async function handler(req, res) {
  // Only accept POST requests
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed.' });
  }

  // The browser sends JSON; Vercel normally turns it into an object for us
  let data = req.body;
  if (typeof data === 'string') {
    try { data = JSON.parse(data); } catch (e) { data = {}; }
  }
  data = data || {};

  const result = validate(data);
  if (Object.keys(result.errors).length > 0) {
    return res.status(400).json({ ok: false, errors: result.errors });
  }

  if (!process.env.MONGODB_URI) {
    console.error('MONGODB_URI is not set.');
    return res.status(500).json({ ok: false, error: 'Server is not configured.' });
  }

  try {
    const collection = await getCollection();
    await collection.insertOne({
      name: result.clean.name,
      email: result.clean.email,
      phone: result.clean.phone,
      service: result.clean.service,
      message: result.clean.message,
      createdAt: new Date()
    });
    return res.status(201).json({ ok: true });
  } catch (error) {
    console.error('Could not save message:', error.message);
    return res.status(500).json({ ok: false, error: 'Could not save your message. Please try again.', debug: error.message });
  }
};