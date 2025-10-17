# Shortcut - Malta Real Estate Platform

A modern, clean real-estate website focused on long-let properties in Malta with daily property upload capabilities, user tracking, and comprehensive admin panel.

## Features

### Property Management
- **Daily Property Upload**: Upload Excel (.xlsx, .xls) or CSV files with up to 20 properties per upload
- **Property Cards**: Beautiful card layout showing type, bedrooms, city, price, availability date, and features
- **Property Details**: Comprehensive property detail pages with all available information
- **Default City Images**: Automatic fallback images for Sliema, St Julians, Valletta, Balzan, Mellieha, and more

### User Interactions
- **Check Owner**: Reveal owner contact information with server-side counter and access logging
- **WhatsApp Integration**: One-click WhatsApp contact with click tracking
- **Rate Limiting**: Built-in protection against abuse (50 check owner / 100 WhatsApp per 15 minutes)

### Admin Panel
- **User Management**: Create users with admin or editor roles
- **Access Logs**: Track all user actions including logins, check owner, and WhatsApp clicks
- **Data Export**: Export access logs and property data to CSV
- **Copy Tool**: Quick copy property details for easy sharing
- **Date Filtering**: Filter logs and properties by upload date

### Design & UX
- **Dark/Light Theme**: Toggle with localStorage persistence
- **Mobile-First**: Fully responsive design for all devices
- **Accessible**: ARIA labels, keyboard navigation, and semantic HTML
- **Modern UI**: Built with Tailwind CSS and Shadcn UI components

## Getting Started

### Prerequisites
- Node.js 20 or higher
- npm or yarn package manager

### Installation

1. Install dependencies:
```bash
npm install
```

2. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5000`

### Default Admin Account

- **Username**: admin
- **Password**: admin123

**Important**: Change the default admin password after first login!

## Configuration

### Auto-Delete Properties

Set the `AUTO_DELETE_DAYS` environment variable to automatically delete properties older than N days:

```bash
AUTO_DELETE_DAYS=30 npm run dev
```

Default: 30 days

### Rate Limiting

Rate limits are configured in `server/routes.ts`:
- Check Owner: 50 requests per 15 minutes
- WhatsApp Click: 100 requests per 15 minutes

## File Upload Format

### Required Fields
- `type`: Property type (e.g., "Apartment", "Villa")
- `city`: City name
- `price`: Monthly rent in euros (number)
- `availableFrom`: Availability date (YYYY-MM-DD format)
- `ownerName`: Owner's full name
- `ownerPhone`: Owner's phone number (without country code)

### Optional Fields
- `bedrooms`: Number of bedrooms (number)
- `image`: Property image URL
- `furnishing`: Furnishing status (e.g., "Fully Furnished", "Unfurnished")
- `airConditioning`: "yes" or "no"
- `parking`: "yes" or "no"
- `balcony`: "yes" or "no"
- `seaView`: "yes" or "no"
- `petFriendly`: "yes" or "no"
- `description`: Property description text

### Example CSV Format

```csv
type,bedrooms,city,price,availableFrom,ownerName,ownerPhone,furnishing,airConditioning,parking
Apartment,3,Sliema,3700,2025-10-15,John Doe,99123456,Fully Furnished,yes,yes
Villa,4,St Julians,5200,2025-11-01,Jane Smith,99654321,Furnished,yes,yes
```

## Technology Stack

### Frontend
- React 18 with TypeScript
- Wouter for routing
- TanStack Query for data fetching
- Tailwind CSS for styling
- Shadcn UI components
- XLSX for Excel parsing

### Backend
- Express.js
- Bcrypt for password hashing
- Express Rate Limit for API protection
- In-memory storage (MemStorage)

## API Endpoints

### Public Endpoints
- `GET /api/properties` - Get all properties
- `GET /api/properties/:id` - Get property by ID
- `POST /api/properties/:id/check-owner` - Increment owner reveal counter
- `POST /api/properties/:id/whatsapp` - Increment WhatsApp click counter
- `POST /api/auth/login` - User login
- `POST /api/properties/upload` - Upload properties (authenticated)

### Admin Endpoints (Requires Admin Role)
- `GET /api/admin/users` - Get all users
- `POST /api/admin/users` - Create new user
- `DELETE /api/admin/users/:id` - Delete user
- `GET /api/admin/logs` - Get all access logs

## Data Schema

### Users
```typescript
{
  id: string
  username: string
  password: string (hashed)
  role: "admin" | "editor"
}
```

### Properties
```typescript
{
  id: string
  type: string
  bedrooms?: number
  city: string
  price: number
  availableFrom: string
  ownerName: string
  ownerPhone: string
  image?: string
  furnishing?: string
  airConditioning?: boolean
  parking?: boolean
  balcony?: boolean
  seaView?: boolean
  petFriendly?: boolean
  description?: string
  uploadedAt: Date
  ownerRevealed: number
  whatsappClicks: number
}
```

### Access Logs
```typescript
{
  id: string
  username: string
  action: "login" | "check_owner" | "whatsapp_click"
  propertyId?: string
  timestamp: Date
}
```

## Security Features

- **Password Hashing**: Bcrypt with salt rounds of 10
- **Rate Limiting**: Protection against API abuse
- **Role-Based Access**: Admin-only endpoints for sensitive operations
- **Input Validation**: Zod schema validation on all inputs
- **Authentication**: Basic auth for protected routes

## Development

### Project Structure
```
├── client/              # Frontend React application
│   └── src/
│       ├── components/  # Reusable UI components
│       ├── pages/       # Page components
│       └── lib/         # Utility functions
├── server/              # Backend Express application
│   ├── routes.ts        # API routes
│   └── storage.ts       # Storage interface
├── shared/              # Shared types and schemas
│   └── schema.ts        # Drizzle schemas and types
└── README.md
```

### Adding New Features

1. Define schema in `shared/schema.ts`
2. Update storage interface in `server/storage.ts`
3. Add API routes in `server/routes.ts`
4. Create frontend components in `client/src/`
5. Update this README

## License

MIT License - see LICENSE file for details

## Support

For issues or questions, please open an issue on the repository.
