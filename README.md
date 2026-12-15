# Laundry Service Management System

A laundry service management system using a **Laravel API** and **React Native Expo**.

## My Contribution: Customer Laundry Orders (Backend)

This part covers the customer side of laundry orders in the Laravel API.

### What I worked on

- Customer laundry order API in `LaundryOrderController`
- Customer orders `index` method (list of the customer's orders)

### Files involved

| File | Purpose |
| ---- | ------- |
| `laundry-backend/app/Http/Controllers/Api/LaundryOrderController.php` | Handles customer laundry order requests |
| `laundry-backend/app/Http/Resources/LaundryOrderResource.php` | Formats order data in API responses |
| `laundry-backend/app/Models/LaundryOrder.php` | Laundry order model |
| `laundry-backend/routes/api.php` | API routes |

### Endpoints

| Method | Endpoint | Description |
| ------ | -------- | ----------- |
| GET | `/api/...` | List the customer's orders |

> Update this table with the exact routes from `routes/api.php`.

## How to Run the Backend

```bash
cd laundry-backend
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

The API runs at `http://127.0.0.1:8000`.
