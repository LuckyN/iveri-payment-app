# Iveri Payment Gateway - React + TypeScript

A production-ready payment application built with React, TypeScript, and Tailwind CSS for processing payments through the Iveri Enterprise Gateway.

## Features

- 🔒 Secure payment processing with Iveri Enterprise Gateway
- 📱 Responsive design with Tailwind CSS
- 🧾 Receipt generation and printing functionality
- 🔄 Test/Live mode switching
- ⚡ Built with Vite for fast development
- 📝 Full TypeScript support

## Configuration

### Merchant Details
- **Merchant Profile ID**: 651621
- **Test Application ID**: 96bc06b2-3b2a-4e5e-9c9c-9d4aa777fc88
- **Live Application ID**: f29bbd7d-6793-4e8c-bc11-009a03283237
- **Merchant Name**: Novaglow Agency
- **Email**: shawtieplum@gmail.com

### Environment Setup

The application is configured in `src/config/constants.ts`. To switch between Test and Live modes:

```typescript
// Set this to true to switch to LIVE mode
const isProduction = false; // Change to true for production
```

## Quick Start

1. **Install dependencies**:
   ```bash
   npm install
   ```

2. **Start development server**:
   ```bash
   npm run dev
   ```

3. **Build for production**:
   ```bash
   npm run build
   ```

4. **Preview production build**:
   ```bash
   npm run preview
   ```

## Project Structure

```
iveri-payment-app/
├── src/
│   ├── components/
│   │   ├── PaymentForm.tsx    # Payment form component
│   │   └── Receipt.tsx        # Receipt component
│   ├── config/
│   │   └── constants.ts       # Configuration and credentials
│   ├── services/
│   │   └── api.ts            # API service for payment processing
│   ├── types/
│   │   └── iveri.ts          # TypeScript interfaces
│   ├── App.tsx               # Main application component
│   ├── main.tsx              # Application entry point
│   └── index.css             # Global styles
├── package.json
├── tsconfig.json
├── vite.config.ts
└── tailwind.config.js
```

## Security Considerations

⚠️ **Important Security Notes**:

1. **HTTPS Required**: Always use HTTPS in production
2. **No Data Storage**: Never store full card numbers or CVV codes
3. **PCI Compliance**: Ensure your hosting environment is PCI compliant
4. **Log Security**: Remove or secure payment logs in production
5. **Environment Variables**: Consider using environment variables for sensitive configuration

## Deployment

### For Production Deployment:

1. **Switch to Live Mode**:
   ```typescript
   // In src/config/constants.ts
   const isProduction = true;
   ```

2. **Build the application**:
   ```bash
   npm run build
   ```

3. **Deploy the `dist` folder** to your web server

4. **Ensure HTTPS** is configured on your server

## API Integration

The current implementation includes a mock API service. For production, replace the mock implementation in `src/services/api.ts` with actual Iveri API calls:

```typescript
// Replace the mock implementation with:
const response = await axios.post(API_URL, payload, {
  headers: {
    'Content-Type': 'application/json',
  },
});
```

## Features Overview

- **Payment Form**: Captures card details and amount
- **Receipt Generation**: Automatic receipt creation with merchant details
- **Print Functionality**: Built-in receipt printing using react-to-print
- **Card Masking**: Secure display of card numbers (last 4 digits only)
- **Error Handling**: User-friendly error messages
- **Loading States**: Visual feedback during payment processing

## Development

- **Framework**: React 18 with TypeScript
- **Build Tool**: Vite
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **HTTP Client**: Axios (ready for API integration)
- **Printing**: react-to-print

## License

This project is private and proprietary to Novaglow Agency.# iveri-payment-app
