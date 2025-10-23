This project "Human-in-the-loop" is part of the Frontdesk Software Engineer Assessment, designed to demonstrate backend and frontend integration skills for a real-time AI-powered supervisor assistant system.

Node version : v22.12.0
When the AI gets confused or uncertain, it requests help from a human supervisor.
Supervisors can view, respond to, and resolve these help requests through a simple dashboard.

Features:
🔹 Backend (Node.js + Express + Prisma + SQLite)

RESTful API endpoints for help requests and learned answers.
Uses Prisma ORM with a SQLite database for simplicity and portability.
Automatically stores and retrieves:
Help requests raised by AI agents.
Supervisor answers.
Learned answers for future AI improvements.

🔹 Frontend (React + Vite)

Displays a list of pending help requests.
Supervisors can view customer questions, provide answers, and mark requests as resolved.
Displays recently learned answers for AI reference.

In this project there are 3 separate folders:
1. Backend
2. Frontend
3. AI_Simulation

so In this way I have created my project 

Future Enhancement:
-In this we can implement livekit voice assistant.
-Also we can scale it for the maximum users
-Use with the real time chat application,etc.

Backend port:
http://localhost:4000


Frontend port:
http://localhost:5173


API Endpoints
Method	Endpoint	Description
POST	/api/help-requests	   Create a new help request
GET	/api/help-requests/pending	   Fetch all pending help requests
POST	/api/help-requests/:id/answer   	Supervisor submits answer
GET	/api/learned-answers	        List all learned answers



Backend setup
cd Backend
npm install
npx prisma migrate dev --name init
npx prisma generate
node index.js



Frontend setup

cd ../frontend-supervisor
npm install
npm run dev




