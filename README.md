# Water Reynolds Calculator

A cross-platform iPhone and Android calculator for the Reynolds number of water flowing through a full circular pipe. Built with React Native and Expo.

## Features

- SI and US customary units
- Automatic unit conversion when switching systems
- Temperature-dependent water density and dynamic viscosity
- Laminar, transitional, and turbulent flow classification
- Accessible, responsive mobile interface
- Compatible with Expo Go for quick device testing

## Calculation

The calculator uses:

```text
Re = ρvD / μ
```

Where `ρ` is water density, `v` is average velocity, `D` is inside pipe diameter, and `μ` is dynamic viscosity. Water properties are linearly interpolated from tabulated values between 0–100 °C.

| Reynolds number | Classification |
| ---: | --- |
| Below 2,300 | Laminar |
| 2,300–4,000 | Transitional |
| Above 4,000 | Turbulent |

## Requirements

- Node.js 20 LTS or newer
- npm
- Expo Go on a physical device, or an Android/iOS simulator

## Run locally

```bash
git clone https://github.com/YOUR-USERNAME/water-reynolds-calculator.git
cd water-reynolds-calculator
npm install
npx expo start
```

Scan the displayed QR code with Expo Go. On iPhone, the Camera app can open it; on Android, scan it from Expo Go.

## Configure for your account

Before publishing:

1. Replace `YOUR-USERNAME` in `package.json` and this README.
2. Change `com.example.waterreynolds` in `app.json` to bundle identifiers you own.
3. Run `npx eas-cli init` to connect the app to your Expo account and add its EAS project ID.
4. Add production icons and splash-screen artwork.

## Build installable apps

Install the Expo Application Services CLI, sign in, then create builds:

```bash
npm install --global eas-cli
eas login
eas build --platform android --profile preview
eas build --platform ios --profile preview
```

Use the `production` profile when preparing App Store or Google Play submissions.

## GitHub publishing

After installing Git, create a repository on GitHub and run:

```bash
git init
git add .
git commit -m "Initial Water Reynolds calculator"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/water-reynolds-calculator.git
git push -u origin main
```

The included GitHub Actions workflow runs Expo Doctor on pushes and pull requests.

## Disclaimer

This calculator is intended for educational and preliminary engineering use. Verify results independently before using them for safety-critical design.

## License

Released under the [MIT License](LICENSE).
