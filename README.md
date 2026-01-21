# Photo Studio Booking & Automation System

A full-stack automation solution that bridges a custom-built frontend booking platform with professional business operations. This system handles everything from real-time availability checks to automated staff assignment and client notifications.

## 🚀 The Workflow

The system is divided into two main automated pipelines:

### 1. Booking & Availability Engine
* **Frontend**: A modern, glassmorphism-styled booking form built with **HTML5, CSS3, and JavaScript**.
* **Validation**: Real-time form validation and asynchronous communication with the backend via **Fetch API**.
* **Logic**: n8n intercepts the request and performs a **Google Calendar lookup** to check for existing events.
* **Result**: If the slot is free, the system books the slot, logs data to **Google Sheets**, and notifies the team via Slack.

**Workflow Visual (Booking):**
![Booking Workflow](PhotoStudio-Booking.png)

---

### 2. Interactive Staff Assignment (Claim System)
* **Team Collaboration**: Photographers receive a Slack message with a "Claim" button for new bookings.
* **Dynamic Response**: Once a photographer clicks "Claim", a sub-workflow identifies the user, updates the master spreadsheet, and marks the task as handled.
* **Client Closing**: The system automatically sends a personalized **Gmail confirmation** to the client, informing them exactly which photographer is assigned to them.

**Workflow Visual (Claim):**
![Claim Workflow](PhotoStudio-Claim.png)

## 🛠️ Tech Stack

* **Frontend**: JavaScript (ES6+), HTML5, CSS3.
* **Backend Automation**: n8n (Hosted via Docker).
* **APIs & Integrations**: 
    * **Google Calendar API** (Availability management)
    * **Google Sheets API** (Database/Logging)
    * **Slack API** (Internal team notifications & Interactive buttons)
    * **Gmail API** (Automated client communication)

## 📂 Project Structure
* `/frontend`: Contains the website source code (HTML, CSS, JS).
* `/n8n-workflows`: Contains the `.json` files for both the Booking and Claim pipelines.

## ⚙️ Setup
1. Import the `.json` files into your n8n instance.
2. Update the `WEBHOOK_URL` in `frontend/script.js` to match your n8n environment.
3. Configure credentials for Google, Slack, and Gmail within n8n.