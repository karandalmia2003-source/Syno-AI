# iOS Widget Extension Setup Guide

## Overview
This guide explains how to create the iOS WidgetKit extension for Syno voice activation.

## Steps to Create Widget Extension

### 1. Create Widget Extension in Xcode

1. Open your project in Xcode
2. File → New → Target
3. Select "Widget Extension"
4. Name it "SynoWidget"
5. Uncheck "Include Configuration Intent"
6. Click Finish

### 2. Create SynoWidget.swift

Replace the default widget code with:

```swift
//
//  SynoWidget.swift
//  Syno Widget Extension
//

import WidgetKit
import SwiftUI

struct SynoWidgetEntry: TimelineEntry {
    let date: Date
}

struct SynoWidgetEntryView: View {
    var entry: SynoWidgetEntry
    @Environment(\.widgetFamily) var widgetFamily
    
    var body: some View {
        ZStack {
            // Background gradient
            LinearGradient(
                gradient: Gradient(colors: [Color(hex: "6A5BFF"), Color(hex: "8B7BFF")]),
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
            
            VStack(spacing: 8) {
                // Syno Brain Icon
                ZStack {
                    Circle()
                        .fill(Color.white.opacity(0.3))
                        .frame(width: widgetFamily == .systemSmall ? 50 : 40, 
                               height: widgetFamily == .systemSmall ? 50 : 40)
                    
                    VStack(spacing: 3) {
                        RoundedRectangle(cornerRadius: 2)
                            .fill(Color.white)
                            .frame(width: 25, height: 3)
                        RoundedRectangle(cornerRadius: 2)
                            .fill(Color.white)
                            .frame(width: 20, height: 3)
                        RoundedRectangle(cornerRadius: 2)
                            .fill(Color.white)
                            .frame(width: 22, height: 3)
                    }
                }
                
                if widgetFamily == .systemSmall {
                    Text("Tap to Activate")
                        .font(.caption)
                        .fontWeight(.semibold)
                        .foregroundColor(.white)
                }
            }
        }
        .widgetURL(URL(string: "syno://start-voice"))
    }
}

struct SynoWidget: Widget {
    let kind: String = "SynoWidget"
    
    var body: some WidgetConfiguration {
        StaticConfiguration(kind: kind, provider: SynoWidgetProvider()) { entry in
            SynoWidgetEntryView(entry: entry)
        }
        .configurationDisplayName("Syno")
        .description("Instantly activate Syno voice assistant")
        .supportedFamilies([.systemSmall, .accessoryCircular, .accessoryRectangular])
    }
}

struct SynoWidgetProvider: TimelineProvider {
    func placeholder(in context: Context) -> SynoWidgetEntry {
        SynoWidgetEntry(date: Date())
    }
    
    func getSnapshot(in context: Context, completion: @escaping (SynoWidgetEntry) -> Void) {
        let entry = SynoWidgetEntry(date: Date())
        completion(entry)
    }
    
    func getTimeline(in context: Context, completion: @escaping (Timeline<SynoWidgetEntry>) -> Void) {
        let entry = SynoWidgetEntry(date: Date())
        let timeline = Timeline(entries: [entry], policy: .never)
        completion(timeline)
    }
}

// Color extension for hex colors
extension Color {
    init(hex: String) {
        let hex = hex.trimmingCharacters(in: CharacterSet.alphanumerics.inverted)
        var int: UInt64 = 0
        Scanner(string: hex).scanHexInt64(&int)
        let a, r, g, b: UInt64
        switch hex.count {
        case 3: // RGB (12-bit)
            (a, r, g, b) = (255, (int >> 8) * 17, (int >> 4 & 0xF) * 17, (int & 0xF) * 17)
        case 6: // RGB (24-bit)
            (a, r, g, b) = (255, int >> 16, int >> 8 & 0xFF, int & 0xFF)
        case 8: // ARGB (32-bit)
            (a, r, g, b) = (int >> 24, int >> 16 & 0xFF, int >> 8 & 0xFF, int & 0xFF)
        default:
            (a, r, g, b) = (255, 0, 0, 0)
        }
        
        self.init(
            .sRGB,
            red: Double(r) / 255,
            green: Double(g) / 255,
            blue:  Double(b) / 255,
            opacity: Double(a) / 255
        )
    }
}

#Preview(as: .systemSmall) {
    SynoWidget()
} timeline: {
    SynoWidgetEntry(date: .now)
}
```

### 3. Add Deep Link Support to Info.plist

Add this to your main app's `Info.plist`:

```xml
<key>CFBundleURLTypes</key>
<array>
  <dict>
    <key>CFBundleURLSchemes</key>
    <array>
      <string>syno</string>
    </array>
    <key>CFBundleURLName</key>
    <string>com.syno.deeplink</string>
  </dict>
</array>
```

### 4. Widget Sizes Supported

- **systemSmall**: Home screen small widget
- **accessoryCircular**: Lock screen circular widget
- **accessoryRectangular**: Lock screen rectangular widget

### 5. Testing

1. Build and run the widget extension
2. Long-press on home screen
3. Tap "+" to add widget
4. Find "Syno" widget
5. Add to home screen or lock screen
6. Tap widget → Should open app and start voice

### 6. Widget Behavior

- **Tap Action**: Opens `syno://start-voice` deep link
- **Visual**: Purple gradient with brain icon
- **Text**: "Tap to Activate" (small widget only)
- **Update Policy**: Never (static widget)

## Troubleshooting

**Widget not appearing:**
- Ensure widget extension is added to main app target
- Check widget is enabled in scheme

**Deep link not working:**
- Verify Info.plist has CFBundleURLTypes
- Check deep link handling in app

**Widget not updating:**
- Widgets are static and don't need updates
- Timeline policy is set to `.never`
