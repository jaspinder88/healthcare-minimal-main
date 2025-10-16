# Healthcare Frontend

A modern React-based frontend for the Healthcare Management System with authentication, prescription management, and analytics.

## Features

### 🔐 Authentication
- **JWT-based Login/Register**: Secure authentication with role-based access
- **Role Support**: Admin, Physician, and Patient roles with different permissions
- **Auto-logout**: Automatic token refresh and logout on expiration

### 📊 Dashboard
- **Role-specific Dashboards**: Customized views based on user role
- **Real-time Analytics**: Top prescribed drugs and system metrics
- **Quick Actions**: Context-aware action buttons

### 💊 Prescription Management
- **Create Prescriptions**: Physicians and admins can create new prescriptions
- **View History**: All users can view relevant prescription history
- **Search & Filter**: Advanced search and filtering capabilities

### 📈 Analytics
- **Interactive Charts**: Visual representation of prescription data
- **Date Range Filters**: Custom date range selection
- **Export Reports**: Download analytics data
- **Real-time Insights**: Automated insights and trends

### 👤 Profile Management
- **Edit Profile**: Update personal information
- **Security Settings**: Password change and 2FA options
- **Preferences**: Notification and display preferences

## Technology Stack

- **Frontend Framework**: React 18 with Hooks
- **Routing**: React Router DOM v6
- **Styling**: Tailwind CSS with custom design system
- **Icons**: Lucide React icons
- **HTTP Client**: Axios with interceptors
- **Build Tool**: Vite for fast development and builds
- **State Management**: React Context API

## Getting Started

### Prerequisites
- Node.js 18 or higher
- npm or yarn package manager

### Local Development

1. **Install Dependencies**:
   ```bash
   cd web
   npm install
   ```

2. **Start Development Server**:
   ```bash
   npm run dev
   ```

3. **Access the Application**:
   - Frontend: http://localhost:5173
   - API Proxy: All `/api/*` requests are proxied to the Go backend

### Docker Development

The frontend is configured to run with Docker Compose:

```bash
# Start the full stack (database + API + frontend)
docker-compose up --build

# Access the application
# Frontend: http://localhost:5173
# API: http://localhost:8080
```

## Project Structure

```
web/
├── public/
│   └── index.html          # HTML template
├── src/
│   ├── components/
│   │   └── Layout.jsx      # Main layout with sidebar
│   ├── contexts/
│   │   └── AuthContext.jsx # Authentication context
│   ├── pages/
│   │   ├── Login.jsx       # Login page
│   │   ├── Register.jsx    # Registration page
│   │   ├── Dashboard.jsx   # Role-specific dashboard
│   │   ├── Prescriptions.jsx # Prescription management
│   │   ├── Analytics.jsx   # Analytics and reports
│   │   └── Profile.jsx     # User profile settings
│   ├── services/
│   │   └── api.js          # API client and methods
│   ├── App.jsx             # Main app component with routing
│   ├── main.jsx            # React entry point
│   └── index.css           # Tailwind CSS styles
├── package.json            # Dependencies and scripts
├── vite.config.js          # Vite configuration
├── tailwind.config.js      # Tailwind CSS configuration
└── postcss.config.js       # PostCSS configuration
```

## API Integration

The frontend communicates with the Go backend through a well-defined API:

### Authentication Endpoints
- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user info

### Protected Endpoints
- `POST /api/prescriptions` - Create prescription
- `GET /api/analytics/top-drugs` - Get analytics data

### Request/Response Format
All API requests use JSON format with JWT authentication:

```javascript
// Request headers
{
  "Content-Type": "application/json",
  "Authorization": "Bearer <jwt-token>"
}

// Response format
{
  "success": true,
  "data": { ... },
  "error": "Error message if any"
}
```

## Styling & Design System

### Color Scheme
- **Primary**: Blue (`primary-*`) - Main actions and branding
- **Success**: Green (`success-*`) - Positive actions and states
- **Warning**: Orange (`warning-*`) - Warning states
- **Error**: Red (`error-*`) - Error states and destructive actions

### Custom CSS Classes
```css
/* Buttons */
.btn-primary     /* Primary action button */
.btn-secondary   /* Secondary action button */
.btn-danger      /* Destructive action button */

/* Form Elements */
.input-field     /* Styled input field */

/* Layout */
.card            /* Card container with shadow */

/* Status Badges */
.badge           /* Base badge styles */
.badge-success   /* Success state badge */
.badge-warning   /* Warning state badge */
.badge-error     /* Error state badge */
```

## Role-Based Features

### Administrator
- Full system access
- View all prescriptions and analytics
- Manage all users and data
- System health monitoring

### Physician
- Create prescriptions for assigned patients
- View analytics for own prescriptions
- Manage patient relationships
- Access physician-specific dashboard

### Patient
- View own prescription history
- Access personal health analytics
- Update profile information
- Receive medication reminders

## Security Features

- **JWT Token Management**: Automatic token storage and refresh
- **Route Protection**: Role-based route access control
- **Input Validation**: Client-side validation for all forms
- **HTTPS Ready**: Configured for secure production deployment
- **XSS Protection**: Sanitized user inputs and secure rendering

## Performance Optimizations

- **Code Splitting**: Lazy loading for optimal bundle sizes
- **Image Optimization**: Optimized assets and icons
- **Caching**: Proper HTTP caching headers
- **Bundle Analysis**: Vite's built-in bundle analyzer
- **Hot Module Replacement**: Fast development rebuilds

## Testing

### Demo Accounts
The application includes demo accounts for testing:

```
Admin Account:
- Email: admin@healthcare.com
- Password: admin123

Physician Account:
- Email: doctor@healthcare.com  
- Password: doctor123

Patient Account:
- Email: patient@healthcare.com
- Password: patient123
```

## Production Deployment

### Environment Variables
```bash
# API Base URL (for production)
VITE_API_BASE_URL=https://your-api-domain.com

# Other environment-specific settings
VITE_APP_NAME="Healthcare Management System"
```

### Build for Production
```bash
npm run build
```

The build output will be in the `dist/` directory, ready for deployment to any static hosting service.

## Browser Support

- **Modern Browsers**: Chrome 90+, Firefox 88+, Safari 14+, Edge 90+
- **Mobile**: iOS Safari 14+, Android Chrome 90+
- **Features Used**: ES2020, CSS Grid, Flexbox, CSS Custom Properties

## Contributing

1. Follow the existing code style and patterns
2. Use TypeScript-style JSDoc comments for documentation
3. Ensure responsive design for all new components
4. Test with all user roles before submitting changes
5. Update this README for any new features or changes