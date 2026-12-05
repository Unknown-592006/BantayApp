package com.paraiso.bantayapp.service

import android.accessibilityservice.AccessibilityService
import android.content.Intent
import android.view.accessibility.AccessibilityEvent

/**
 * Foreground application monitor and restriction enforcer (Zhang et al., 2022).
 * Intercepts restricted packages and triggers the Parent Lock Overlay screen.
 */
class AppBlockerAccessibilityService : AccessibilityService() {

    override fun onAccessibilityEvent(event: AccessibilityEvent?) {
        if (event?.eventType == AccessibilityEvent.TYPE_WINDOW_STATE_CHANGED) {
            val foregroundPackage = event.packageName?.toString() ?: return
            if (isPackageRestricted(foregroundPackage)) {
                performGlobalAction(GLOBAL_ACTION_HOME)
                // Launch lock screen activity or SYSTEM_ALERT_WINDOW overlay here
            }
        }
    }

    private fun isPackageRestricted(packageName: String): Boolean {
        val prefs = getSharedPreferences("bantay_rules", MODE_PRIVATE)
        val blockedSet = prefs.getStringSet("blocked_packages", emptySet()) ?: emptySet()
        return blockedSet.contains(packageName)
    }

    override fun onInterrupt() {
        // Service interrupted by OS
    }
}