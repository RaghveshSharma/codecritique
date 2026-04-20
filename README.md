# 🚀 CodeCritique 

CodeCritique is a production-level React application built for the **Building Web Applications with React** end-term project (Batch: 2029).

## 🧠 1. Problem Statement

### Who is the user?
The primary users are developers, coding bootcamp students, and software engineering teams who frequently write, review, and collaborate on code snippets. 

### What problem are you solving?
Developers often struggle to organize their code snippets, share them effectively for review, and get structured, constructive feedback. Existing tools are either purely for isolated storage (like local files) or too heavy (like full Git repositories). CodeCritique bridges this gap by providing a central "vault" to securely store code and a community feature to share those snippets for immediate, inline critique and feedback.

### Why does this problem matter?
Code review is a critical component of software engineering that fosters learning and improves code quality. CodeCritique accelerates developer growth by making peer reviews more accessible, thereby functioning natively as a specialized, social snippet manager.

---

## 📦 2. Core Features (Solving the Problem)

- **Authentication System:** Secure sign-up/login utilizing Firebase Auth to ensure user data remains private and protected.
- **Developer Dashboard (The Vault):** A personalized space for developers to create, read, update, and delete (CRUD) their own code snippets in an organized folder structure.
- **Code Editor Integration:** Rich, built-in code editing experience with syntax highlighting directly in the browser to make reviewing seamless.
- **Community Sharing & Feedback:** The ability to publish snippets to a public feed where other authenticated developers can leave comments and critique code.
- **State Management & Routing:** Complex global state handled securely via React Context, with protected React Router routes ensuring unauthorized users cannot access private vaults.

---

## ⚛️ 3. Tech Stack

- **Frontend Framework:** React 19 + Vite
- **Routing:** React Router v7
- **Styling:** Tailwind CSS v4 + Framer Motion (for dynamic micro-animations)
- **Backend/Database:** Firebase (Authentication + Cloud Firestore for persistent storage)
- **State Management:** React Context API (`AuthProvider`, `VaultContext`)
- **Icons & UI:** React Icons, React Hot Toast

---

## 🏗️ 4. Setup Instructions

If you'd like to run CodeCritique locally on your machine, follow these steps:

### Prerequisites
- Node.js (v18 or higher)
- A Firebase Project (with Authentication and Firestore Database enabled)

### Installation

1. **Clone the repository:**
   ```bash
   git clone <your-github-repo-url>
   cd End_Term_Project
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Environment Setup:**
   Create a `.env` file in the root directory and add your Firebase configuration:
   ```env
   VITE_FIREBASE_API_KEY=your_api_key
   VITE_FIREBASE_AUTH_DOMAIN=your_auth_domain
   VITE_FIREBASE_PROJECT_ID=your_project_id
   VITE_FIREBASE_STORAGE_BUCKET=your_storage_bucket
   VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
   VITE_FIREBASE_APP_ID=your_app_id
   ```

4. **Run the development server:**
   ```bash
   npm run dev
   ```

5. **Open your browser:**
   Navigate to `http://localhost:5173`

---

## 📄 5. Project Structure Overview

```text
/src
  /components      # Reusable UI components (Navbar, Sidebar, Modals)
  /context         # Global state management (AuthContext, VaultContext)
  /pages           # Main route views (Landing, Login, Dashboard, Community, Saved, Settings)
  /services        # Component-isolated logic and backend interactions
```

---

> **Note:** This project adheres to the end-term evaluation rubrics and embodies a complete solution demonstrating core and advanced React paradigms with robust cloud persistence.
