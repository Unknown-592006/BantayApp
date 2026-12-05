# BantayApp: Android-Based Parental Monitoring and Application Control System

**Research Context:** Paraiso Elementary School, Barangay Paraiso (Potot), Milagros, Masbate  
**Methodology:** Iterative Modified Waterfall Model  
**Quality Evaluation Framework:** ISO/IEC 25010 (Functionality, Usability, Reliability, Performance Efficiency, Security)

---

## Repository Structure

```text
├── index.html                        # Interactive Web & Mobile Prototype (Deployable to GitHub Pages)
├── styles.css                        # Minimalist black-and-white high-contrast interface
├── app.js                            # Telemetry logic, PIN lock, screen-time limits & child simulator
├── README.md                         # Project documentation & GitHub Pages deployment guide
└── android-native-starter/           # Native Android (Kotlin) implementation modules
    ├── AndroidManifest.xml           # PACKAGE_USAGE_STATS, SYSTEM_ALERT_WINDOW & Accessibility declarations
    ├── UsageTelemetryManager.kt      # UsageStatsManager & UsageEvents foreground tracker
    └── AppBlockerAccessibilityService.kt # Real-time app restriction & overlay enforcement service