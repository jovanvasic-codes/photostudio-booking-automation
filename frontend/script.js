// Define your webhook URL here when you have n8n automation:
const WEBHOOK_URL = "http://localhost:5678/webhook/booking"; // e.g. "https://n8n.example.com/webhook/booking"

// Automatically write current year in footer
window.addEventListener('DOMContentLoaded', () => {
  document.getElementById('year').textContent = new Date().getFullYear();

  // Fade-in animation (if JS fallback is needed)
  const fadeEl = document.querySelector('.fade-in');
  if (fadeEl) {
    fadeEl.style.opacity = 1;
  }

  // Form validation
  const form = document.getElementById('bookingForm');
  form.addEventListener('submit', function(e) {
    e.preventDefault();
    
    // Get form values
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const date = form.date.value;
    const timeFrom = form.timeFrom.value;
    const timeTo = form.timeTo.value;
    const service = form.service.value;
    const message = form.message.value.trim();
    
    // Clear previous error messages
    clearErrorMessages();
    
    let hasErrors = false;
    
    // Validate required fields
    if (!name) {
      showFieldError('name', 'Please enter your full name');
      hasErrors = true;
    }
    
    if (!email) {
      showFieldError('email', 'Please enter your email address');
      hasErrors = true;
    } else if (!isValidEmail(email)) {
      showFieldError('email', 'Please enter a valid email address');
      hasErrors = true;
    }
    
    if (!date) {
      showFieldError('date', 'Please select a date');
      hasErrors = true;
    } else if (isDateInPast(date)) {
      showFieldError('date', 'Please select a future date');
      hasErrors = true;
    }
    
    if (!timeFrom) {
      showFieldError('timeFrom', 'Please select start time');
      hasErrors = true;
    }
    
    if (!timeTo) {
      showFieldError('timeTo', 'Please select end time');
      hasErrors = true;
    }
    
    // Validate time range
    if (timeFrom && timeTo && timeFrom >= timeTo) {
      showFieldError('timeTo', 'End time must be after start time');
      hasErrors = true;
    }
    
    // Validate message if "Other" is selected
    if (service === 'Other' && !message) {
      showFieldError('message', 'Please explain your service type');
      hasErrors = true;
    }
    
    if (hasErrors) {
      return false;
    }
    
    // Send to webhook
    const formData = new FormData(form);
    sendToWebhook(formData);
  });
  
  // Helper functions for validation
  function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
  
  function isDateInPast(dateString) {
    const selectedDate = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate < today;
  }
  
  function showFieldError(fieldName, message) {
    const field = document.getElementById(fieldName);
    const errorDiv = document.createElement('div');
    errorDiv.className = 'field-error';
    errorDiv.textContent = message;
    errorDiv.style.color = '#e74c3c';
    errorDiv.style.fontSize = '0.8em';
    errorDiv.style.marginTop = '5px';
    field.parentNode.insertBefore(errorDiv, field.nextSibling);
    field.style.borderColor = '#e74c3c';
  }
  
  function clearErrorMessages() {
    // Remove all error messages
    const errorMessages = document.querySelectorAll('.field-error');
    errorMessages.forEach(msg => msg.remove());
    
    // Reset border colors
    const inputs = document.querySelectorAll('input, select, textarea');
    inputs.forEach(input => {
      input.style.borderColor = '';
    });
  }
});

// Preparation for automation (n8n webhook)
// Call this function and pass it the FormData object from the form
function sendToWebhook(formData) {
  // Show loading state
  const button = document.querySelector('form button');
  const originalText = button.textContent;
  button.textContent = 'Sending...';
  button.disabled = true;
  
  fetch(WEBHOOK_URL, {
    method: "POST",
    body: formData
  })
    .then(async (response) => {
      // Očekujemo JSON odgovor u formatu [{"Status": "available", ...}]
      let data;
      try {
        data = await response.json();
      } catch (e) {
        showErrorMessage(`JSON parsing error: ${e.message}`);
        return;
      }
      if (Array.isArray(data) && data[0] && data[0].Status) {
        if (data[0].Status === "available") {
    showSuccessMessage();
    document.getElementById('bookingForm').reset();
        } else if (data[0].Status === "not available") {
          showNotAvailableMessage();
        } else {
          showErrorMessage();
        }
      } else {
        showErrorMessage('Invalid response format from server');
      }
  })
      .catch((error) => {
      showErrorMessage(`Network error: ${error.message}`);
    })
  .finally(() => {
    button.textContent = originalText;
    button.disabled = false;
  });
}

// Professional success message
function showSuccessMessage() {
  const message = document.createElement('div');
  message.className = 'success-message';
  message.innerHTML = `
    <div class="success-content">
      <div class="success-icon">🎉</div>
      <h3>Booking Confirmed!</h3>
      <p>Thank you for choosing Photo Studio Lumière!<br>Your appointment request has been received.<br>We will contact you soon to confirm the details.</p>
      <button onclick="this.parentElement.parentElement.remove()">Close</button>
    </div>
  `;
  document.body.appendChild(message);
  
  // Auto-remove after 5 seconds
  setTimeout(() => {
    if (message.parentElement) {
      message.remove();
    }
  }, 5000);
}

// Debug error message
function showErrorMessage(error = 'Unknown error') {
  const message = document.createElement('div');
  message.className = 'error-message';
  message.innerHTML = `
    <div class="error-content">
      <div class="error-icon">⚠</div>
      <h3>Error</h3>
      <p>${error}</p>
      <button onclick="this.parentElement.parentElement.remove()">Close</button>
    </div>
  `;
  document.body.appendChild(message);
  
  // Auto-remove after 8 seconds
  setTimeout(() => {
    if (message.parentElement) {
      message.remove();
    }
  }, 8000);
}

// Poruka kada termin nije slobodan
function showNotAvailableMessage() {
  const message = document.createElement('div');
  message.className = 'not-available-message';
  message.innerHTML = `
    <div class="not-available-content">
      <div class="not-available-icon">📅✖️</div>
      <h3>Slot is not available</h3>
      <p>Oops! The selected date and time are already booked.<br>Would you like to try a different slot?</p>
      <button onclick="this.parentElement.parentElement.remove()">Close</button>
    </div>
  `;
  document.body.appendChild(message);

  // Auto-remove after 8 seconds
  setTimeout(() => {
    if (message.parentElement) {
      message.remove();
    }
  }, 8000);
} 