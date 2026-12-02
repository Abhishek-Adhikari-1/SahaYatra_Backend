# SahaYatra Backend (GPS Tracking API)

**SahaYatra** (सहयात्रा - "Journey Together") Backend is a production-oriented, high-performance GPS tracking server built on **NestJS** and **Node.js**. It acts as the critical bridge between physical GPS tracking hardware and client applications (Web/Mobile).

The system is designed around a strict asynchronous pipeline:
**GPS Gateway → Redis Stream → Worker → MongoDB → Pub/Sub → SSE**

## 🧠 Core Architectural Principle

> **The GPS hardware device does not directly communicate with the frontend.**
> The Gateway is responsible for communicating with the hardware. The frontend communicates with the application backend.

This strict separation ensures that hardware-specific logic (packet framing, binary decoding, proprietary protocols) never spreads throughout the application. Everything downstream of the Gateway works with a single, standardized internal representation.

## 🏗️ High-Level Architecture

```
[GPS Hardware Device]
       │ (TCP/UDP Raw Packets)
       ▼
[GPS Gateway (NestJS TCP Module)] ────► Protocol Handling, IMEI Auth, Packet Decoding
       │ (Normalized JSON)
       ▼
[Redis Stream] ───► Async Queue (BullMQ)
       │ (Consumer)
       ▼
[Worker Service] ─────────► Validates, Transforms, Geofence Events, Persists Data
       │
       ├──────────► [MongoDB] (Persistent Storage + GIS Geofencing)
       │
       └──────────► [Redis Pub/Sub] ──► [SSE Gateway] ──► [Web/Mobile Frontends]
```

## 🗺️ MongoDB GIS (Geospatial Strategy)

Since SahaYatra relies heavily on maps, routes, and geofencing, we leverage **MongoDB's native Geospatial (GIS)** capabilities using **GeoJSON** and **2dsphere indexes**.

### 1. Data Representation (GeoJSON)

- **Stops & Bus Locations:** Stored as `Point` coordinates `[longitude, latitude]`.
- **Routes:** Stored as `LineString` coordinates (the path drawn on MapLibre).

### 2. Geofencing Logic (`$geoWithin`)

Instead of calculating distance manually for every ping, the Worker uses MongoDB's `$centerSphere` operator to instantly determine if a bus has entered a stop's geofence.

```javascript
// Example: Check if Bus is inside Stop's 150m Arrival Zone
db.stops.find({
  location: {
    $geoWithin: {
      $centerSphere: [[busLng, busLat], radiusInRadians],
    },
  },
});
```

### 3. Nearest Stop Detection (`$near`)

Used to calculate ETAs and determine which stop the bus is approaching next.

## ⚙️ Core Components

### 1. GPS Gateway Module (`@nestjs/websockets` + `net`)

The gateway is strictly responsible for hardware communication.

- **Connection Management:** TCP/UDP handling using Node.js `net` module, timeouts, disconnects
- **Protocol Handling:** Packet framing, binary/text decoding, validation
- **Authentication:** Verifying device identity via **IMEI** upon connection
- **Telemetry Extraction:** Converting hardware-specific packets into normalized JSON

**Normalization Example:**

```javascript
// Raw Hardware Packet (Device A)
$GPS,860123,27.7172,85.3240,42,180

// Normalized Internal Event (Output of Gateway)
{
  "deviceId": "device-db-id",
  "vehicleId": "vehicle-db-id",
  "latitude": 27.7172,
  "longitude": 85.3240,
  "speed": 42,
  "heading": 180,
  "timestamp": "2026-09-16T05:30:00Z"
}
```

### 2. Redis + BullMQ (The Real-Time Engine)

Redis decouples the high-speed hardware ingestion from database writes.

- **Redis Streams:** The Gateway writes telemetry here immediately via BullMQ producers
- **Device Cache:** Stores real-time connection status and last known location
- **Pub/Sub:** Broadcasts live location updates to the SSE server

### 3. Worker Service (BullMQ Consumer)

The worker consumes events from Redis queues.

- **Pipeline:** `Redis Queue → Worker → Validate → Transform → Calculate Events → Publish`
- **Geofence Calculation:** Checks bus coordinates against MongoDB GIS stop geofences
- **Persistence:** Saves historical telemetry to MongoDB

### 4. Dual-Timestamp Tracking

To handle delayed or out-of-order packets from GPS hardware:

- `recorded_at`: When the GPS device _says_ the location was recorded (Device Clock)
- `received_at`: When our server _actually received_ the packet (Server Clock)

### 5. Real-Time Distribution (SSE via `@nestjs/platform-express`)

- **Redis Pub/Sub** distributes live telemetry internally
- **SSE (Server-Sent Events)** pushes one-way continuous location updates to clients

## 🛠️ Tech Stack

- **Runtime:** Node.js 20+
- **Framework:** NestJS 10+
- **API:** Express (default) or Fastify adapter
- **Database:** MongoDB (via Mongoose)
- **Geospatial:** MongoDB GIS (GeoJSON, 2dsphere Indexes)
- **Queue & Cache:** Redis + BullMQ
- **Real-time:** Server-Sent Events (SSE) + WebSockets (for admin commands)
- **TCP/UDP:** Node.js `net` module
- **Authentication:** JWT + Passport
- **Validation:** class-validator + class-transformer
- **Testing:** Jest + Supertest

## 🔗 Part of the SahaYatra Ecosystem

- 📱 [Mobile App (Flutter)](https://github.com/Abhishek-Adhikari-1/SahaYatra_Flutter)
- 💻 [Admin Dashboard (Next.js)](https://github.com/Abhishek-Adhikari-1/SahaYatra_Web)
