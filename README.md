# Insurance Management System

A complete frontend application for managing insurance operations built with React, TypeScript, and Tailwind CSS.

## Features

### 🏠 Dashboard
- Overview of customers, policies, claims, and agents
- Statistics and summary cards
- Quick action buttons

### 👥 Customer Management
- Add, edit, delete customers
- Search functionality
- Customer details management

### 📋 Policy Management
- Create and manage insurance policies
- Assign policies to customers and agents
- Track premium amounts and coverage details

### 📄 Claim Processing
- File new claims
- Update claim status (pending, approved, rejected)
- Track claim amounts and descriptions

### 👤 Agent Management
- Manage insurance agents
- View assigned policies per agent
- Agent contact information

### 🔔 Notifications & Alerts
- Create notifications for customers
- Different notification types (reminder, approval, alert)
- Notification history

## Tech Stack

- **Frontend**: React 19 + TypeScript
- **Styling**: Tailwind CSS
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Mock API**: JSON Server
- **Build Tool**: Vite

## Getting Started

### Prerequisites
- Node.js 16+ 
- npm or yarn

### Installation

1. Clone the repository and navigate to the project directory
2. Install dependencies:
   ```bash
   npm install
   ```

### Running the Application

#### Option 1: Run both frontend and backend together
```bash
npm run dev:full
```
This will start both the JSON Server (port 3001) and the React app (port 5173).

#### Option 2: Run separately
```bash
# Terminal 1 - Start JSON Server
npm run server

# Terminal 2 - Start React app
npm run dev
```

### Available Scripts

- `npm run dev` - Start the React development server
- `npm run server` - Start the JSON Server (mock API)
- `npm run dev:full` - Start both servers concurrently
- `npm run build` - Build the production bundle
- `npm run lint` - Run ESLint
- `npm run preview` - Preview the production build

## API Endpoints

The JSON Server provides the following endpoints:

- `GET/POST/PUT/DELETE /customers` - Customer management
- `GET/POST/PUT/DELETE /policies` - Policy management
- `GET/POST/PUT/DELETE /claims` - Claim management
- `GET/POST/PUT/DELETE /agents` - Agent management
- `GET/POST/PUT/DELETE /notifications` - Notification management

## Project Structure

```
src/
├── api/                 # API layer
│   ├── axiosInstance.ts # Axios configuration
│   ├── customerApi.ts   # Customer API calls
│   ├── policyApi.ts     # Policy API calls
│   ├── claimApi.ts      # Claim API calls
│   ├── agentApi.ts      # Agent API calls
│   └── notificationApi.ts # Notification API calls
├── pages/               # Page components
│   ├── Dashboard.tsx
│   ├── CustomerPage.tsx
│   ├── PolicyPage.tsx
│   ├── ClaimPage.tsx
│   ├── AgentPage.tsx
│   └── NotificationPage.tsx
├── types/              # TypeScript type definitions
│   └── index.ts
├── App.tsx             # Main app component with navigation
├── main.tsx           # App entry point
└── routes.tsx         # Router configuration
```

## Key Features

### Responsive Design
- Mobile-friendly navigation
- Responsive tables and forms
- Tailwind CSS for consistent styling

### CRUD Operations
- Full Create, Read, Update, Delete functionality
- Form validation
- Loading states and error handling

### Navigation
- React Router for client-side routing
- Active link highlighting
- Mobile-responsive navigation menu

### State Management
- Local state with React hooks
- API integration with error handling
- Loading indicators

## Sample Data

The application comes with sample data in `db.json`:
- 2 customers
- 2 policies
- 2 claims
- 2 agents
- 2 notifications

## Development Notes

- The application uses TypeScript for type safety
- All API calls are properly typed
- Error handling is implemented throughout
- The design is mobile-first and responsive
- Code follows React best practices

## Future Enhancements

Potential improvements:
- User authentication
- Real backend integration
- Advanced filtering and search
- Data export functionality
- Email notifications
- File upload capabilities
- Reporting and analytics
