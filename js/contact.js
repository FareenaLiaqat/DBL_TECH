// Contact form: check the fields before sending
const form = document.getElementById('contact-form');
const statusBox = document.getElementById('form-status');

function showError(id, text) {
  document.getElementById(id + '-error').textContent = text;
  document.getElementById(id).classList.toggle('invalid', text !== '');
}

function validate() {
  const name = form.name.value.trim();
  const email = form.email.value.trim();
  const phone = form.phone.value.trim();
  const message = form.message.value.trim();
  let ok = true;

  // Name: required, at least 2 letters
  if (name.length < 2) {
    showError('name', 'Please enter your name.');
    ok = false;
  } else {
    showError('name', '');
  }

  // Email: required, must look like name@site.com
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    showError('email', 'Please enter a valid email address.');
    ok = false;
  } else {
    showError('email', '');
  }

  // Phone: optional, but if typed it must be 7-15 digits (spaces, + and - allowed)
  const phonePattern = /^[0-9+\-\s]{7,15}$/;
  if (phone !== '' && !phonePattern.test(phone)) {
    showError('phone', 'Please enter a valid phone number.');
    ok = false;
  } else {
    showError('phone', '');
  }

  // Message: required, at least 10 characters
  if (message.length < 10) {
    showError('message', 'Please write at least 10 characters.');
    ok = false;
  } else {
    showError('message', '');
  }

  return ok;
}

const sendButton = form.querySelector('.btn-submit');

form.addEventListener('submit', async function (event) {
  event.preventDefault(); // stop the page from reloading
  statusBox.textContent = '';
  statusBox.className = 'form-status';

  if (!validate()) {
    statusBox.textContent = 'Please fix the highlighted fields.';
    statusBox.classList.add('status-error');
    return;
  }

  // Collect what the visitor typed
  const data = {
    name: form.name.value.trim(),
    email: form.email.value.trim(),
    phone: form.phone.value.trim(),
    service: form.service.value,
    message: form.message.value.trim()
  };

  sendButton.disabled = true;
  sendButton.textContent = 'Sending...';

  try {
    // Send the data to our backend (api/contact.js)
    const response = await fetch('/api/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data)
    });
    const result = await response.json();

    if (response.ok && result.ok) {
      statusBox.textContent = 'Thank you! Your message has been received. We will reply within one working day.';
      statusBox.classList.add('status-ok');
      form.reset();
    } else if (result.errors) {
      // The server found a problem with a field
      Object.keys(result.errors).forEach(function (field) {
        if (document.getElementById(field + '-error')) {
          showError(field, result.errors[field]);
        }
      });
      statusBox.textContent = 'Please fix the highlighted fields.';
      statusBox.classList.add('status-error');
    } else {
      throw new Error(result.error || 'Request failed');
    }
  } catch (error) {
    statusBox.textContent = 'Sorry, we could not send your message. Please try again or call us on 0321 5464794.';
    statusBox.classList.add('status-error');
  } finally {
    sendButton.disabled = false;
    sendButton.textContent = 'Send Message';
  }
});