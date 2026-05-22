# World-Class Ecommerce Platform

A comprehensive, scalable ecommerce solution built with React, Node.js, and MySQL.

## Features

- **Modern Frontend**: React with TailwindCSS and shadcn/ui components
- **Robust Backend**: Node.js with Express.js and RESTful APIs
- **Database**: MySQL with optimized schema for ecommerce
- **Authentication**: JWT-based secure authentication
- **Product Management**: Full CRUD operations with categories
- **Shopping Cart**: Real-time cart management
- **Order Processing**: Complete checkout flow
- **Admin Panel**: Comprehensive admin dashboard
- **Search & Filter**: Advanced product search and filtering
- **Payment Integration**: Stripe payment gateway ready
- **Responsive Design**: Mobile-first approach

## Tech Stack

### Frontend
- React 18
- TypeScript
- TailwindCSS
- shadcn/ui
- React Router
- Axios
- React Query

### Backend
- Node.js
- Express.js
- TypeScript
- MySQL2
- Prisma ORM
- JWT
- bcryptjs
- Multer (file uploads)

### Database
- MySQL 8.0
- Prisma as ORM

## Quick Start

1. Clone the repository
2. Install dependencies: `npm install`
3. Set up environment variables (see .env.example)
4. Set up MySQL database
5. Run migrations: `npm run migrate`
6. Start development server: `npm run dev`

## Project Structure

```
ecommerce-platform/
├── client/                 # React frontend
├── server/                 # Node.js backend
├── database/               # Database schemas and migrations
├── shared/                 # Shared types and utilities
└── docs/                   # Documentation
```

## Environment Variables

Create `.env` files in both `client` and `server` directories:

### Server .env
```
DATABASE_URL=mysql://user:password@localhost:3306/ecommerce
JWT_SECRET=your-jwt-secret
STRIPE_SECRET_KEY=your-stripe-secret
```

### Client .env
```
REACT_APP_API_URL=http://localhost:5000
REACT_APP_STRIPE_PUBLISHABLE_KEY=your-stripe-key
```

## API Documentation

See `/docs/api.md` for detailed API documentation.

## Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## License

MIT License
