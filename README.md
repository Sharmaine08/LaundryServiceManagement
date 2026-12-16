# Laundry Service Management System

A Laundry Service Management System developed using Laravel and React Native. The system helps laundry shop staff manage customer orders and services while allowing customers to submit laundry orders and monitor their order status through a mobile application.

## Project Overview

The Laundry Service Management System consists of two applications:

- **Laravel Backend and Staff Web Application** – Handles customer accounts, laundry services, orders, order status updates, and staff management.
- **React Native Mobile Application** – Allows customers to register, log in, view laundry services, place orders, track orders, and receive notifications.

Customers bring their laundry to the shop and collect it once the order is ready. The system does not include pickup and delivery services.

## Main Features

### Customer Mobile Application
- Customer registration and login
- View available laundry services and prices
- Submit laundry orders
- View estimated laundry weight
- Track laundry order status
- Receive notifications about order updates
- View order history
- Cancel pending orders
- View customer profile

### Staff Web Application
- Staff login
- View and manage laundry orders
- Search customer orders
- Update laundry order status
- Enter actual laundry weight
- Automatically calculate the total laundry price
- Record order status history
- Manage customer and walk-in orders

## Laundry Order Statuses

The system uses the following order statuses:

1. Pending Drop-off
2. Received at Shop
3. Washing
4. Drying
5. Folding
6. Ready for Pickup
7. Received by Customer
8. Cancelled

## Technologies Used

### Backend
- PHP
- Laravel
- MySQL
- Laravel Sanctum
- REST API

### Mobile Application
- React Native
- Expo
- TypeScript
- Expo SecureStore

### Development Tools
- Visual Studio Code
- XAMPP
- Git and GitHub
- Postman (API testing)

## Project Structure

```text
LaundryServiceManagement/
│
├── laundry-backend/
│   ├── app/
│   ├── bootstrap/
│   ├── config/
│   ├── database/
│   ├── resources/
│   ├── routes/
│   ├── .env.example
│   └── artisan
│
├── laundry-mobile/
│   ├── src/
│   │   ├── app/
│   │   └── services/
│   ├── assets/
│   ├── package.json
│   └── app.json
│
└── README.md
```

## System Requirements

Before running the project, install the following:

- PHP
- Composer
- Node.js and npm
- XAMPP
- MySQL
- Expo Go (for mobile testing)
- Git

## Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/Sharmaine08/LaundryServiceManagement.git
```

Navigate to the project folder:

```bash
cd LaundryServiceManagement
```

### 2. Set Up the Laravel Backend

Navigate to the backend folder:

```bash
cd laundry-backend
```

Install dependencies:

```bash
composer install
```

Create the environment file:

```bash
copy .env.example .env
```

Generate the application key:

```bash
php artisan key:generate
```

### 3. Configure the Database

1. Open XAMPP.
2. Start Apache and MySQL.
3. Open phpMyAdmin.
4. Create a database named:

```text
laundry_service_db
```

5. Update the database configuration in the Laravel `.env` file:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=laundry_service_db
DB_USERNAME=root
DB_PASSWORD=
```

### 4. Run Database Migrations

In the Laravel backend folder, run:

```bash
php artisan migrate --seed
```

### 5. Start the Laravel Server

```bash
php artisan serve --host=0.0.0.0
```

The backend will normally be available at:

```text
http://127.0.0.1:8000
```

### 6. Set Up the React Native Application

Open another terminal and navigate to the mobile folder:

```bash
cd laundry-mobile
```

Install dependencies:

```bash
npm install
```

### 7. Configure the API Connection

Open:

```text
laundry-mobile/src/services/api.ts
```

Update the API URL based on your development environment.

Example:

```typescript
export const API_URL = 'http://YOUR_COMPUTER_IP:8000/api';
```

For a physical phone, use your computer's local network IP address. Make sure the phone and computer are connected to the same Wi-Fi network.

### 8. Run the Mobile Application

```bash
npx expo start
```

To clear the Expo cache when necessary:

```bash
npx expo start -c
```

Scan the QR code using Expo Go or press `w` to run the web version.

## API Authentication

The Laravel backend uses Laravel Sanctum for API authentication.

Customers authenticate through the login and registration endpoints. The generated authentication token is used when accessing protected API endpoints.

## Development Team

This project is developed as part of the Bachelor of Science in Information Technology program.

**Project:** Laundry Service Management System

**Development Technologies:** Laravel and React Native

## Project Repository

GitHub: https://github.com/Sharmaine08/LaundryServiceManagement

## Scope and Limitations

- Customers must bring their laundry to the shop.
- Customers collect their laundry at the shop after completion.
- The system does not provide pickup and delivery services.
- Laundry charges are calculated based on the actual weight confirmed by staff.
- Each order is associated with one selected laundry service.

