# pantry-chef

# PantryChef

A MERN pantry tracker that warns you before food expires and uses AI (Google Gemini) to suggest recipes from what you already have, using the ingredients that expire soonest first.

Built for the Frigga Cloud Software Developer Intern assessment.

## The problem it solves

People buy groceries, forget what is at home, and let food expire. At dinner time they do not know what to cook, so they order out and the vegetables go to waste. PantryChef tracks pantry items with expiry dates, shows what to use first, and turns those ingredients into recipes.

## Features

**Core app**
- Register and log in (JWT authentication); every user only sees their own data
- Pantry management: add, edit and delete ingredients with quantity, unit, category and expiry date
- Search by name and filter by category
- Expiry tracking: items expiring within 3 days (or already expired) are highlighted, with a dashboard summary
- Saved recipes: save, view and delete recipes

**AI feature**
- "What can I cook?": choose specific pantry items or use everything
- Filters: veg / non-veg, maximum cooking time, cuisine
- Returns up to 3 recipes, each showing ingredients you have, ingredients you need to buy, time and steps
- Expiring ingredients are prioritised in the prompt, so the AI helps reduce food waste
- Already-expired items are excluded from suggestions

## Technologies used

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite, Axios |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Auth and security | JWT, bcryptjs, helmet, cors, express-rate-limit, express-validator |
| AI | Google Gemini REST API (called only from the server) |
| Tools | VS Code, Code0 (CodeZero), Thunder Client, Git and GitHub |

## Architecture

```
React client  ->  Express API  ->  MongoDB
                      |
                      +-> aiService -> Gemini API
```

The browser never talks to Gemini. React calls the Express API, and only the server holds the API key.

```
server/src/
  config/        database connection
  controllers/   auth, pantry, recipe logic
  middleware/    JWT auth, validation, error handling
  models/        User, PantryItem, SavedRecipe
  routes/        auth, pantry, recipe routes
  services/      aiService.js (all Gemini logic in one file)
  app.js, server.js

client/src/
  app/           app shell and router
  components/    common, layout, pantry, recipes
  context/       AuthContext
  hooks/         useAuth, usePantryData, useRecipeSuggestions
  pages/         Login, Register, Dashboard, Pantry, RecipeSuggestions, SavedRecipes
  services/      Axios API client and per-feature services
  utils/         pantry helpers
```

### API routes

All routes except register and login require `Authorization: Bearer <token>`.

| Method | Route | Purpose |
| --- | --- | --- |
| POST | /api/auth/register | Create an account |
| POST | /api/auth/login | Log in, returns a JWT |
| GET | /api/pantry | List my items (`?category=`, `?search=`) |
| POST | /api/pantry | Add an item |
| PUT | /api/pantry/:id | Update an item |
| DELETE | /api/pantry/:id | Delete an item |
| GET | /api/pantry/expiring | Items expiring within 3 days or already expired |
| POST | /api/recipes/suggest | AI recipe suggestions |
| GET | /api/recipes | My saved recipes |
| POST | /api/recipes | Save a recipe |
| DELETE | /api/recipes/:id | Delete a saved recipe |
| GET | /api/health | Health check |

## Setup and installation

**Requirements:** Node.js 18 or newer, MongoDB (local or MongoDB Atlas), and a free Google Gemini API key from [Google AI Studio](https://aistudio.google.com).

```bash
git clone https://github.com/Thanishka2727/pantry-chef.git
cd pantry-chef
```

### 1. Backend

```bash
cd server
npm install
cp .env.example .env      # on Windows PowerShell: Copy-Item .env.example .env
```

Edit `server/.env`:

```
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
MONGODB_URI=mongodb://127.0.0.1:27017/pantrychef
JWT_SECRET=<a long random string>
GEMINI_API_KEY=<your Gemini API key>
GEMINI_MODEL=<a Gemini Flash model name from AI Studio>
```

Generate a JWT secret with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 2. Frontend

```bash
cd client
npm install
cp .env.example .env      # TODO: confirm the variable name in client/.env.example
```

## Run the application

Start MongoDB, then run the two servers in separate terminals:

```bash
# Terminal 1 - backend (http://localhost:5000)
cd server
npm run dev

# Terminal 2 - frontend (http://localhost:5173)
cd client
npm run dev
```

Open http://localhost:5173, register an account, add pantry items, and try the AI suggestions page. Check the backend with http://localhost:5000/api/health.

## Screenshots

TODO: add images to `docs/screenshots/` and keep the lines you use.

| Screen | Image |
| --- | --- |
| Login and register | ![Login](docs/screenshots/login.png) |
| Dashboard with expiry highlights | ![Dashboard](docs/screenshots/dashboard.png) |
| Pantry management | ![Pantry](docs/screenshots/pantry.png) |
| AI recipe suggestions | ![AI suggestions](docs/screenshots/ai-suggestions.png) |
| Saved recipes | ![Saved recipes](docs/screenshots/saved-recipes.png) |

Demo video (optional): TODO add link.

## Validation, error handling and security

- Input validated with express-validator on every write route, plus Mongoose schema rules (quantity must be greater than 0; unit and category are fixed lists)
- Central Express error middleware with proper status codes: 400 invalid input, 401 not logged in, 404 not found, 502 AI service failure
- Every pantry and recipe query is scoped to the logged-in user. Another user's item returns 404, not 403, so item IDs cannot be used to discover other users' data
- Passwords hashed with bcryptjs and never returned in responses
- Rate limiting on login and register; helmet security headers; CORS restricted to the frontend origin
- The Gemini key is read from `.env` on the server only and is never logged or returned. `.env` is git-ignored and `.env.example` contains placeholders
- AI output is parsed and strictly validated before it is shown; invalid recipes are dropped, with one retry
- If Gemini is down or the key is wrong, the API returns a clear 502 message and the rest of the app keeps working

## Testing

Tested manually with Thunder Client against the running API, then in the browser.

| Area | Test | Result |
| --- | --- | --- |
| Auth | Register a valid user | 201, no password in response |
| Auth | Register the same email again | 400 |
| Auth | Register with invalid data | 400 with field errors |
| Auth | Log in with a wrong password | 401 |
| Auth | Log in correctly | 200 with a JWT |
| Pantry | No token | 401 |
| Pantry | Create, list, update, delete an item | Works |
| Pantry | Quantity 0 or invalid unit | 400 |
| Pantry | Filter by category, search by name | Correct results |
| Pantry | `/expiring` | Returns items due within 3 days and already-expired items |
| Pantry | Another user edits my item | 404 |
| Pantry | Malformed id | 404 |
| AI | `{}` selection | 400 |
| AI | Empty pantry | 400 |
| AI | Valid request with filters | 1 to 3 recipes respecting the filters |
| AI | Wrong API key | 502 with a friendly message |
| Recipes | Save, list, delete | Works |

Other checks: `npm audit` was run on the server; the frontend production build passes.

## Known limitations

- AI recipes can be inaccurate or ignore exact quantities, so users should review them
- Pantry quantities are not reduced automatically after cooking
- Rate limiting is in-memory and per IP, so it resets when the server restarts. A production setup would use a shared store such as Redis (flagged by a Code0 security review and accepted for this project's scope)
- The free Gemini tier has usage limits
- Expiry dates are entered manually
- No automated test suite yet; testing was manual

## AI development experience (Code0)

I used the Code0 VS Code extension throughout as a planning and building assistant. My workflow: ask Code0 for a plan, review it against my own design, ask for corrections, approve, let it implement one step at a time, then test the result myself. Code0 did not run the API checks, so I ran every test manually.

### 1. Planning the backend architecture
- **Asked:** a plan for the Express folder structure and npm packages
- **How it helped:** it proposed a clean layout (app.js separate from server.js, controllers, middleware, services) and suggested helmet and express-rate-limit
- **What I verified:** I compared the plan with my design and found it missed the SavedRecipe model, a validation middleware and an explicit route list. I asked for all three
- **Outcome:** the approved structure used for the whole backend

### 2. JWT authentication
- **Asked:** User model, password hashing, auth middleware, register and login with validation and rate limiting
- **How it helped:** produced the model, middleware and routes quickly
- **What I verified:** I tested all five cases manually in Thunder Client (duplicate email, bad input, wrong password, successful login) and confirmed the password is never returned
- **Decision:** its security review flagged the in-memory rate limiter. I chose to accept it and document it, since the fix needs Redis

### 3. Pantry API with ownership checks
- **Asked:** PantryItem CRUD with filters and an expiring endpoint
- **What I verified:** the first plan had no `/expiring` route, no filters, free-text unit and category, and returned 403 for other users' items. I asked for the route, enums and 404 for foreign ids to avoid leaking information, and declared `/expiring` before `/:id` so it is not read as an id
- **Outcome:** tested with two users to confirm isolation

### 4. Gemini recipe suggestions
- **Asked:** an AI service that returns validated JSON, prefers expiring ingredients, respects filters, times out and fails gracefully
- **What I verified:** the real response respected filters and used expiring items, but suggested cooking with an already-expired item and listed salt and oil as missing. I asked Code0 to exclude expired items and assume basic staples. I also tested the failure path with a wrong key
- **Outcome:** reliable AI endpoint with a safe fallback

### 5. Debugging the Code0 setup
- **Problem:** Code0 would not start because the Copilot CLI was missing, and later its session disconnected
- **What I did:** installed and signed in to Copilot CLI, restarted the window, and re-authenticated
- **Outcome:** working Code0 workflow for the rest of the project

## Screenshots:
<img width="1897" height="987" alt="image" src="https://github.com/user-attachments/assets/6119e348-429b-4b1a-ac2e-7272cb0e0209" />

<img width="1915" height="922" alt="image" src="https://github.com/user-attachments/assets/d57972fd-d741-49aa-b662-7eb12e70cc48" />
<img width="1911" height="895" alt="image" src="https://github.com/user-attachments/assets/ed4c402d-8696-42c6-a689-c9ead75e3ab1" />
<img width="1873" height="930" alt="image" src="https://github.com/user-attachments/assets/c8b29b6e-7abf-428a-81ee-097f6d5ba395" />
<img width="1548" height="892" alt="image" src="https://github.com/user-attachments/assets/71baa631-110f-4e76-bdd4-52f8228daf97" />
<img width="1912" height="1067" alt="image" src="https://github.com/user-attachments/assets/0942ef1f-3bae-4a23-bfc6-98620062753d" />




## Author

Thanishka Kakarla
