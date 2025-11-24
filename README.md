# Environmental Monitoring Dashboard

A lightweight Next.js dashboard that visualizes a live camera feed alongside atmospheric sensor data (pressure, pH, humidity, and temperature) with a rolling event log.

## Features

- 📹 **Camera feed panel** occupying the left half of the main viewport with a vivid placeholder and live status indicator.
- 📊 **Sensor insights** for atmospheric pressure, pH, humidity, and temperature with trend indicators and precision formatting.
- 📝 **Event timeline** spanning the full bottom section, capturing each sensor update with timestamps.
- 🔁 **Mock data simulator** that refreshes readings every four seconds to mimic streaming telemetry.
- 📱 **Responsive design** that gracefully stacks panels on smaller screens.

## Getting Started

### Prerequisites

- Node.js 18.18 or later (Next.js 14 requirement)
- npm 9+ (ships with current Node releases)

### Installation

```bash
npm install
```

### Development server

```bash
npm run dev
```

Visit http://localhost:3000 to explore the dashboard. Sensor readings and log entries will begin updating immediately.

### Linting

```bash
npm run lint
```

## Customization Notes

- Replace the placeholder background image in `app/page.module.css` (`.cameraView`) with your live camera stream or preferred asset.
- Wire real sensor data by swapping the `randomiseValue` helper in `app/page.tsx` for API/WebSocket integration and feeding new readings into the state.
- Adjust update frequency by editing the interval duration inside the `refresh` function of `app/page.tsx`.

## Project Structure

```
app/
  layout.tsx         # Root layout with global styles and typography
  page.tsx           # Dashboard implementation and data simulator
  page.module.css    # Component-scoped styling for the dashboard grid
  globals.css        # Theme variables and global resets
```

## License

This project is provided as-is for demonstration purposes. Replace or extend as needed for production use.
