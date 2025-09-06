# AI-Powered Doctor Dashboard

A comprehensive healthcare monitoring system that allows doctors to securely monitor patients and provides AI-powered health insights and emergency response capabilities.

## Features

### Doctor Dashboard
- **Patient Monitoring**: Real-time view of all patients with color-coded health status
- **AI Analysis**: Machine learning-powered risk assessment and health predictions
- **Interactive Charts**: Visual representation of vital trends and health data
- **Emergency Alerts**: Real-time notifications for critical health conditions
- **Patient Management**: Add new patients and manage patient information

### Patient View
- **Simplified Dashboard**: Easy-to-understand health status and vitals
- **Health Trends**: Visual charts showing personal health trends
- **AI Insights**: Simplified AI analysis and recommendations
- **Emergency Contact**: Quick access to emergency information

### Technical Features
- **Real-time Updates**: WebSocket connections for live data streaming
- **Responsive Design**: Works seamlessly on desktop and mobile devices
- **Secure Authentication**: Role-based access control (Doctor/Patient)
- **HIPAA Compliance**: Secure data handling and audit logging
- **Modern UI**: Clean, healthcare-focused design with TailwindCSS

## Tech Stack

### Frontend
- **React 18** - Modern React with hooks and functional components
- **TailwindCSS** - Utility-first CSS framework for responsive design
- **Recharts** - Interactive charts and data visualization
- **React Router** - Client-side routing
- **Socket.io Client** - Real-time communication
- **Axios** - HTTP client for API requests
- **React Hot Toast** - User-friendly notifications

### Backend
- **Node.js** - JavaScript runtime
- **Express.js** - Web application framework
- **MongoDB** - NoSQL database for patient data
- **Socket.io** - Real-time bidirectional communication
- **JWT** - Secure authentication tokens
- **Bcrypt** - Password hashing
- **Helmet** - Security middleware
- **Winston** - Logging framework

## Installation & Setup

### Prerequisites
- Node.js (v16 or higher)
- MongoDB (local or cloud instance)
- npm or yarn package manager

### 1. Clone the Repository
```bash
git clone <repository-url>
cd ai-doctor-dashboard
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install server dependencies
cd server
npm install

# Install client dependencies
cd ../client
npm install
```

### 3. Environment Configuration
Create a `config.env` file in the server directory:
```env
NODE_ENV=development
PORT=5000
MONGODB_URI=mongodb://localhost:27017/ai-doctor-dashboard
JWT_SECRET=your-super-secret-jwt-key-here
JWT_EXPIRE=7d
ENCRYPTION_KEY=your-32-character-encryption-key
AI_MODEL_API_URL=http://localhost:8000/api/predict
```

### 4. Start the Application
```bash
# From the root directory, start both frontend and backend
npm run dev

# Or start them separately:
# Backend (from server directory)
npm run dev

# Frontend (from client directory)
npm start
```

The application will be available at:
- Frontend: http://localhost:3000
- Backend API: http://localhost:5000

## Demo Credentials

### Doctor Account
- Email: `doctor@demo.com`
- Password: `password123`

### Patient Account
- Email: `patient@demo.com`
- Password: `password123`

## Project Structure

```
ai-doctor-dashboard/
├── client/                 # React frontend
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── contexts/       # React contexts (Auth, Socket)
│   │   ├── pages/          # Page components
│   │   │   ├── auth/       # Authentication pages
│   │   │   ├── doctor/     # Doctor dashboard pages
│   │   │   └── patient/    # Patient dashboard pages
│   │   └── App.js          # Main app component
│   ├── public/             # Static assets
│   └── package.json
├── server/                 # Node.js backend
│   ├── models/             # Database models
│   ├── routes/             # API routes
│   ├── middleware/         # Custom middleware
│   ├── utils/              # Utility functions
│   └── index.js            # Server entry point
└── package.json            # Root package.json
```

## Key Components

### Authentication System
- Secure JWT-based authentication
- Role-based access control (Doctor/Patient)
- Password hashing with bcrypt
- Account lockout protection

### Real-time Features
- WebSocket connections for live updates
- Real-time vital monitoring
- Instant alert notifications
- Live patient status updates

### AI Integration
- Mock AI model for demonstration
- Risk assessment algorithms
- Health trend predictions
- Anomaly detection

### Security Features
- HIPAA-compliant data handling
- Encrypted data transmission
- Audit logging
- Rate limiting
- CORS protection

## API Endpoints

### Authentication
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user

### Patients
- `GET /api/patients` - Get all patients (Doctor only)
- `POST /api/patients` - Add new patient
- `GET /api/patients/:id` - Get patient details
- `PUT /api/patients/:id` - Update patient information

### Vitals
- `GET /api/vitals/:patientId` - Get patient vitals
- `POST /api/vitals` - Record new vital signs
- `GET /api/vitals/:patientId/history` - Get vital history

### AI Analysis
- `POST /api/ai/analyze` - Analyze patient data
- `GET /api/ai/risks/:patientId` - Get risk assessment

## Development

### Adding New Features
1. Create components in appropriate directories
2. Add routes in `App.js`
3. Implement backend endpoints
4. Update database models if needed
5. Test with mock data

### Styling Guidelines
- Use TailwindCSS utility classes
- Follow the healthcare color palette
- Maintain responsive design
- Use consistent spacing and typography

### State Management
- Use React Context for global state
- Local state for component-specific data
- Socket.io for real-time updates

## Deployment

### Production Build
```bash
# Build the React app
cd client
npm run build

# Start production server
cd ../server
npm start
```

### Environment Variables
Set production environment variables:
- `NODE_ENV=production`
- `MONGODB_URI=<production-mongodb-url>`
- `JWT_SECRET=<secure-production-secret>`

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please contact the development team or create an issue in the repository.
