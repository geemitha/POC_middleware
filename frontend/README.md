# Shipping Rate Widget POC

## Overview
This project is a middleware-based shipping comparison application.

It:
- accepts shipment details
- calls two provider sources
- normalizes their responses
- returns all options
- highlights the cheapest result

## Tech Stack
- Backend: Node.js + Express
- Frontend: React + Vite

## Run Backend
cd backend
npm install
npm run dev

## Run Frontend
cd frontend
npm install
npm run dev

## API Endpoint
POST /api/quotes

## Example Request
{
  "origin_postcode": "3000",
  "destination_postcode": "2000",
  "weight_kg": 5
}

## Example Response
{
  "best_option": {
    "provider": "Provider_A",
    "service_name": "Standard",
    "cost": 12.5,
    "estimated_days": 3,
    "label": "Best Price"
  },
  "options": []
}