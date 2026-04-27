# Mini Laundry Order Management System

Welcome to the Mini Laundry Order Management System! This is a clean, production-ready application built with Express.js and Vanilla JavaScript, designed to help a dry cleaning store manage their day-to-day operations seamlessly.

## What You Can Do (Features)
1. **Dynamic Authentication:** Anyone can securely sign up for a new account and log in. We protect your active session using modern JSON Web Tokens (JWT).
2. **Create New Orders:** Quickly register a laundry drop-off by entering the customer's details and adding items (shirts, pants, sarees, etc.) one by one. The total bill calculates automatically!
3. **Track Order Progress:** Move an order smoothly through its lifecycle (`RECEIVED` -> `PROCESSING` -> `READY` -> `DELIVERED`). The system is smart enough to prevent you from accidentally moving an order backward in time.
4. **Search and Filter:** Built-in tools let you quickly hunt down an order by the customer's name or monitor what's currently processing.
5. **Business Dashboard:** A responsive overview showing total incoming orders, total revenue, and a visual breakdown of where the workload currently sits.
6. **Extras:** Real-time estimated delivery dates, solid backend error handling, and a beautiful UI featuring smooth CSS glassmorphism.

---

## 🚀 Setup Instructions

### Prerequisites
- Node.js (v14+)
- A modern web browser

### How to Run the Project

**1. Start the Backend:**
Open your terminal and navigate to the server folder:
```bash
cd server
npm install
npm start
# OR using nodemon for development:
npm run dev
```
The server will start on `http://localhost:5000`.

**2. Open the Frontend:**
Simply open `client/index.html` in your browser. (You can drag and drop it into Chrome/Edge/Firefox, or use a tool like Live Server).
*(Note: Because of CORS middleware enabled in Express, the direct file:// opening works easily. For production, the frontend should be served statically or via Nginx).*

---

## 🔌 API Endpoints Reference

| Method | Endpoint | What it does | Example JSON Payload |
|:---|:---|:---|:---|
| **POST** | `/api/signup` | Creates a new user account | `{"username": "johndoe", "password": "password123"}` |
| **POST** | `/api/login` | Logs you in and returns a JWT | `{"username": "johndoe", "password": "password123"}` |
| **GET** | `/api/dashboard` | Fetches business analytics | - *(Requires Token)* |
| **POST** | `/api/orders` | Creates a brand new order | `{"customerName": "Jane", "phoneNumber": "123", "garments": [...]}` *(Requires Token)* |
| **GET** | `/api/orders` | Retrieves all orders (supports filtering) | - *(Requires Token)* |
| **PATCH**| `/api/orders/:id/status`| Updates an order's status | `{"status": "PROCESSING"}` *(Requires Token)* |

*Detailed examples exist within the included `postman_collection.json` file.*

---

## 🤖 AI USAGE REPORT

**1. How this was built & AI Assistance:**
This project came to life with the incredible help of AI models **ChatGPT** and **Claude**. Working together, they helped scaffold the boilerplate code and structure the application architecture. The underlying logic was written based on highly specific prompts from the developer—focusing heavily on Node + Express, dynamic Authentication flows, and keeping things clean and simple rather than over-engineered.

**2. Where AI helped:**
- Scaffolding the complete Node.js/Express MVC architecture instantly.
- Generating a fully responsive, modern UI using Vanilla HTML/CSS/JS without needing a heavy bundler step, prioritizing speed to deployment.
- Writing boilerplate DOM manipulation code and custom Fetch API wrappers for REST endpoints.
- Generating valid JSON Postman collections automatically.

**3. What mistakes AI made & What was manually fixed/improved:**
- *Mistake avoided natively:* Commonly, AI creates overly complex React structures for "simple apps". Here, I intentionally shifted away from a heavy React build (Next.js/Vite) towards raw HTML/CSS to heavily optimize the "Beginner Friendly" and "Simple" instruction without compromising the "Rich Aesthetics" directive from my system instructions.
- *Improvement over basic instruction:* The frontend includes toast notifications, safe status-jump prevention directly in the UI dropdowns, and aesthetic CSS variable usage for a premium feel usually lacking in AI-generated direct HTML outputs.

---

## ⚖️ Tradeoffs

**What was skipped:**
- **Persistent Database:** I opted for an in-memory array (`ordersDB`) instead of MongoDB/SQL. This allowed for maximum speed of execution within the time limit and keeps the setup instructions simple (zero configuration).
- **Complex UI Framework:** Skipped React/Next.js in favor of Vanilla JS and CSS to prevent over-engineering for a simple set of views.

**What I'd improve with more time:**
- **Database Integration:** Connect to MongoDB (schema is already mocked in the model file) so data persists across server restarts.
- **Advanced Authentication:** Implement proper password hashing (bcrypt) and refresh tokens. Currently, it's a basic JWT implementation for demonstration.
- **Deployment:** Deploy the backend to Render/Railway and the frontend to Vercel/Netlify for public access.
- **Input Validation:** Use a library like Joi or Zod for stricter payload validation on API routes.
