# Android Widget Setup Guide

## Overview
This guide explains how to create the Android App Widget for Syno voice activation.

## Files to Create

### 1. SynoWidget.kt

Create: `android/app/src/main/java/com/synomobile/SynoWidget.kt`

```kotlin
package com.synomobile

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.Context
import android.content.Intent
import android.net.Uri
import android.widget.RemoteViews

class SynoWidget : AppWidgetProvider() {
    override fun onUpdate(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetIds: IntArray
    ) {
        // Update each widget instance
        for (appWidgetId in appWidgetIds) {
            updateAppWidget(context, appWidgetManager, appWidgetId)
        }
    }

    private fun updateAppWidget(
        context: Context,
        appWidgetManager: AppWidgetManager,
        appWidgetId: Int
    ) {
        // Create RemoteViews
        val views = RemoteViews(context.packageName, R.layout.syno_widget)

        // Create intent for deep link
        val intent = Intent(Intent.ACTION_VIEW).apply {
            data = Uri.parse("syno://start-voice")
            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP
        }

        val pendingIntent = PendingIntent.getActivity(
            context,
            0,
            intent,
            PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )

        // Set click listener
        views.setOnClickPendingIntent(R.id.widget_container, pendingIntent)

        // Update widget
        appWidgetManager.updateAppWidget(appWidgetId, views)
    }

    override fun onEnabled(context: Context) {
        // Called when first widget is created
    }

    override fun onDisabled(context: Context) {
        // Called when last widget is removed
    }
}
```

### 2. syno_widget.xml

Create: `android/app/src/main/res/layout/syno_widget.xml`

```xml
<?xml version="1.0" encoding="utf-8"?>
<LinearLayout xmlns:android="http://schemas.android.com/apk/res/android"
    android:id="@+id/widget_container"
    android:layout_width="match_parent"
    android:layout_height="match_parent"
    android:background="@drawable/widget_background"
    android:gravity="center"
    android:orientation="vertical"
    android:padding="16dp">

    <!-- Syno Brain Icon -->
    <ImageView
        android:id="@+id/widget_icon"
        android:layout_width="48dp"
        android:layout_height="48dp"
        android:contentDescription="@string/widget_description"
        android:src="@drawable/syno_brain_icon" />

    <!-- Activation Text -->
    <TextView
        android:id="@+id/widget_text"
        android:layout_width="wrap_content"
        android:layout_height="wrap_content"
        android:layout_marginTop="8dp"
        android:text="@string/widget_tap_to_activate"
        android:textColor="#FFFFFF"
        android:textSize="12sp"
        android:textStyle="bold" />

</LinearLayout>
```

### 3. widget_background.xml

Create: `android/app/src/main/res/drawable/widget_background.xml`

```xml
<?xml version="1.0" encoding="utf-8"?>
<shape xmlns:android="http://schemas.android.com/apk/res/android"
    android:shape="rectangle">
    <gradient
        android:angle="135"
        android:endColor="#8B7BFF"
        android:startColor="#6A5BFF"
        android:type="linear" />
    <corners android:radius="16dp" />
</shape>
```

### 4. syno_brain_icon.xml

Create: `android/app/src/main/res/drawable/syno_brain_icon.xml`

```xml
<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="48dp"
    android:height="48dp"
    android:viewportWidth="48"
    android:viewportHeight="48">
    
    <!-- Brain Circle -->
    <path
        android:fillColor="#FFFFFF"
        android:fillAlpha="0.3"
        android:pathData="M24,24m-20,0a20,20 0,1 1,40 0a20,20 0,1 1,-40 0" />
    
    <!-- Wave 1 -->
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M14,20h20v3h-20z" />
    
    <!-- Wave 2 -->
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M16,26h16v3h-16z" />
    
    <!-- Wave 3 -->
    <path
        android:fillColor="#FFFFFF"
        android:pathData="M15,32h18v3h-18z" />
</vector>
```

### 5. syno_widget_info.xml

Create: `android/app/src/main/res/xml/syno_widget_info.xml`

```xml
<?xml version="1.0" encoding="utf-8"?>
<appwidget-provider xmlns:android="http://schemas.android.com/apk/res/android"
    android:description="@string/widget_description"
    android:initialLayout="@layout/syno_widget"
    android:minWidth="110dp"
    android:minHeight="110dp"
    android:previewImage="@drawable/syno_brain_icon"
    android:resizeMode="horizontal|vertical"
    android:updatePeriodMillis="0"
    android:widgetCategory="home_screen" />
```

### 6. strings.xml additions

Add to `android/app/src/main/res/values/strings.xml`:

```xml
<string name="widget_description">Instantly activate Syno voice assistant</string>
<string name="widget_tap_to_activate">Tap to Activate</string>
```

### 7. AndroidManifest.xml updates

Add inside `<application>` tag:

```xml
<!-- Widget Receiver -->
<receiver
    android:name=".SynoWidget"
    android:exported="true">
    <intent-filter>
        <action android:name="android.appwidget.action.APPWIDGET_UPDATE" />
    </intent-filter>
    <meta-data
        android:name="android.appwidget.provider"
        android:resource="@xml/syno_widget_info" />
</receiver>

<!-- Deep Link Intent Filter -->
<intent-filter>
    <action android:name="android.intent.action.VIEW" />
    <category android:name="android.intent.category.DEFAULT" />
    <category android:name="android.intent.category.BROWSABLE" />
    <data
        android:scheme="syno"
        android:host="start-voice" />
</intent-filter>
```

## Testing

1. Build and install the app
2. Long-press on home screen
3. Tap "Widgets"
4. Find "Syno" widget
5. Drag to home screen
6. Tap widget → Should open app and start voice

## Widget Behavior

- **Size**: 110dp x 110dp (minimum)
- **Resizable**: Yes (horizontal and vertical)
- **Update**: Never (static widget)
- **Action**: Opens `syno://start-voice` deep link

## Troubleshooting

**Widget not appearing:**
- Check receiver is registered in AndroidManifest.xml
- Verify widget_info.xml exists in res/xml/

**Deep link not working:**
- Ensure intent-filter is in MainActivity
- Check scheme and host match exactly

**Icon not showing:**
- Verify drawable resources exist
- Check resource IDs match in layout
