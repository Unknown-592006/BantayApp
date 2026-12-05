package com.paraiso.bantayapp.telemetry

import android.app.usage.UsageEvents
import android.app.usage.UsageStatsManager
import android.content.Context
import java.util.Calendar

/**
 * Fine-grained application usage tracker using Android UsageStatsManager & UsageEvents API
 * Based on Perez et al. (2022) and Ruan et al. (2021).
 */
class UsageTelemetryManager(private val context: Context) {

    data class AppUsageRecord(
        val packageName: String,
        val appLabel: String,
        val totalForegroundMillis: Long
    )

    fun getTodayUsageSummary(): List<AppUsageRecord> {
        val usageStatsManager = context.getSystemService(Context.USAGE_STATS_SERVICE) as UsageStatsManager
        val calendar = Calendar.getInstance().apply {
            set(Calendar.HOUR_OF_DAY, 0)
            set(Calendar.MINUTE, 0)
            set(Calendar.SECOND, 0)
            set(Calendar.MILLISECOND, 0)
        }
        val startTime = calendar.timeInMillis
        val endTime = System.currentTimeMillis()

        val events = usageStatsManager.queryEvents(startTime, endTime)
        val event = UsageEvents.Event()
        val lastForegroundMap = mutableMapOf<String, Long>()
        val durationMap = mutableMapOf<String, Long>()

        while (events.hasNextEvent()) {
            events.getNextEvent(event)
            val pkg = event.packageName ?: continue
            when (event.eventType) {
                UsageEvents.Event.ACTIVITY_RESUMED -> {
                    lastForegroundMap[pkg] = event.timeStamp
                }
                UsageEvents.Event.ACTIVITY_PAUSED -> {
                    val start = lastForegroundMap.remove(pkg)
                    if (start != null && event.timeStamp >= start) {
                        durationMap[pkg] = (durationMap[pkg] ?: 0L) + (event.timeStamp - start)
                    }
                }
            }
        }

        val pm = context.packageManager
        return durationMap.mapNotNull { (pkg, millis) ->
            if (millis < 1000L) return@mapNotNull null
            val label = try {
                val info = pm.getApplicationInfo(pkg, 0)
                pm.getApplicationLabel(info).toString()
            } catch (e: Exception) {
                pkg
            }
            AppUsageRecord(pkg, label, millis)
        }.sortedByDescending { it.totalForegroundMillis }
    }
}