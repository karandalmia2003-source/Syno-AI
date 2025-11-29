# Porcupine Wake Word Models

This directory contains the custom wake word models for Syno.

## Setup Instructions

1. Train your custom "Syno" wake word at: https://console.picovoice.ai/
2. Download the trained models for both iOS and Android
3. Replace the placeholder files:
   - `syno_ios.ppn` - iOS wake word model
   - `syno_android.ppn` - Android wake word model

## Model Files

- **syno_ios.ppn**: Porcupine model for iOS (required)
- **syno_android.ppn**: Porcupine model for Android (required)

## Notes

- Models are platform-specific and cannot be interchanged
- Keep sensitivity at 0.6 for optimal performance
- Models should be trained with various pronunciations of "Syno"
