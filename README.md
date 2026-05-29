<div align="center">
  <img src="public/android-chrome-512x512.png" width="120" alt="PulseFit Neo Logo" />
  <h1>PulseFit Neo 🏋️‍♂️⚡</h1>
  <p><strong>A Neo-brutalism Full-Stack Fitness Tracker & Native Mobile App</strong></p>

  <p>
    <img src="https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js" alt="Next.js" />
    <img src="https://img.shields.io/badge/Capacitor-Native-118DFF?style=for-the-badge&logo=capacitor" alt="Capacitor" />
    <img src="https://img.shields.io/badge/Tailwind-CSS-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" />
    <img src="https://img.shields.io/badge/PostgreSQL-Neon-336791?style=for-the-badge&logo=postgresql" alt="PostgreSQL" />
  </p>

  <h3><a href="https://github.com/bhar7av/fitness-freaks-app/releases/latest">📥 Download Latest Android APK</a></h3>
</div>

<br />

Welcome to **PulseFit Neo**, an open-source, mobile-first workout tracking platform. Built with a stunning Neo-brutalism design system, it goes beyond the browser by seamlessly integrating with device hardware (accelerometers and GPS) using Capacitor to deliver a fully native iOS and Android experience.

## ✨ Features

- **📱 True Native Experience:** Wrapped with Ionic Capacitor to provide a "Hosted Web View" native app for Android & iOS.
- **🏃 Hardware Pedometer:** Live step tracking that connects directly to the phone's 3D accelerometer.
- **📍 GPS Workout Logging:** Automatically tags your outdoor runs and sessions with highly precise GPS coordinates.
- **🤖 AI Routine Generator:** Generates personalized workout routines based on your goals (Strength, Hypertrophy, Endurance) and frequency.
- **🏋️ Live Session Tracking:** Check off sets, use the interactive plate-math calculator, and manage rest timers in real-time.
- **🎨 Neo-brutalism UI:** High-contrast, unashamedly bold aesthetics with satisfying micro-animations.
- **🔐 Secure Authentication:** Seamless email login powered by Clerk.

## 🛠️ Tech Stack

- **Frontend:** Next.js 14 (App Router), React, Tailwind CSS, Lucide Icons
- **Backend/DB:** Server Actions, Drizzle ORM, Neon Serverless Postgres
- **Mobile Bridge:** Capacitor (`@capacitor/core`, `@capacitor/geolocation`, `@capacitor/motion`)
- **Authentication:** Clerk (`@clerk/nextjs`)

## 🚀 Getting Started

### Local Web Development
1. Clone the repository:
   ```bash
   git clone https://github.com/bhar7av/fitness-freaks-app.git
   cd fitness-freaks-app
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up your `.env.local` file with your Clerk and Neon DB credentials.
4. Run the development server:
   ```bash
   npm run dev
   ```

### Native Mobile Development
To preview the app on a physical device or emulator using Android Studio/Xcode:
1. Sync the Capacitor configuration:
   ```bash
   npm run cap:sync
   ```
2. Open the native IDE:
   ```bash
   npm run cap:open:android
   # or
   npm run cap:open:ios
   ```

## 🤝 Contributing

We are actively looking for contributors to help make Fitness Freaks the best open-source workout tracker on GitHub! Whether you want to fix a bug, add a new hardware sensor feature, or improve the UI, your PRs are welcome.

**How to contribute:**
1. Fork the Project
2. Create your Feature Branch (`git checkout -b feature/AmazingFeature`)
3. Commit your Changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the Branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

Distributed under the MIT License. See `LICENSE` for more information.
