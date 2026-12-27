package com.designmasters.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.content.pm.PackageManager
import android.os.Build
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import androidx.core.content.ContextCompat
import androidx.core.content.edit
import androidx.work.*
import java.util.concurrent.TimeUnit

/** Looks at open orders every few hours and tells the customer when something changed. Nothing runs when there is no open order. */
class Watch(c: Context, p: WorkerParameters) : Worker(c, p) {
    override fun doWork(): Result {
        val prefs = applicationContext.getSharedPreferences("dm", Context.MODE_PRIVATE); val bn = prefs.getString("lang", "") == "bn"
        val all = ordersFrom(prefs.getString("orders", "[]").orEmpty()); val open = all.filter { it.status !in setOf("delivered", "cancelled") }.take(10)
        if (open.isEmpty()) { WorkManager.getInstance(applicationContext).cancelUniqueWork(NAME); return Result.success() }
        val fresh = open.mapNotNull { o -> runCatching { parseDetail(Api.call("/api/order?id=${o.id}", key = o.key)) }.getOrNull()?.let { o to it } }
        for ((o, d) in fresh) news(o, d, bn)?.let { tell(o.id, it) }
        val by = fresh.associate { (o, d) -> o.id to d }
        // Read again: an order may have been added while we were asking.
        val late = ordersFrom(prefs.getString("orders", "[]").orEmpty())
        prefs.edit { putString("orders", ordersTo(late.map { o -> by[o.id]?.let { d -> o.copy(status = d.status, link = d.link, seen = d.messages.count { !it.mine }) } ?: o })) }
        return Result.success()
    }
    @SuppressLint("MissingPermission")
    private fun tell(id: String, text: String) {
        val c = applicationContext; val m = NotificationManagerCompat.from(c)
        if (Build.VERSION.SDK_INT >= 33 && ContextCompat.checkSelfPermission(c, Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) return
        if (Build.VERSION.SDK_INT >= 26) c.getSystemService(NotificationManager::class.java).createNotificationChannel(NotificationChannel("orders", c.getString(R.string.orders), NotificationManager.IMPORTANCE_DEFAULT))
        val go = PendingIntent.getActivity(c, id.hashCode(), Intent(c, MainActivity::class.java).putExtra("order", id).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP), PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        m.notify(id.hashCode(), NotificationCompat.Builder(c, "orders").setSmallIcon(R.drawable.note).setColor(0xFFE01A22.toInt()).setContentTitle(text).setContentText(id).setContentIntent(go).setAutoCancel(true).build())
    }
    companion object {
        private const val NAME = "orders"
        fun start(c: Context) { WorkManager.getInstance(c).enqueueUniquePeriodicWork(NAME, ExistingPeriodicWorkPolicy.KEEP, PeriodicWorkRequestBuilder<Watch>(3, TimeUnit.HOURS).setInitialDelay(1, TimeUnit.HOURS).setConstraints(Constraints.Builder().setRequiredNetworkType(NetworkType.CONNECTED).build()).build()) }
    }
}
/** The one line worth telling, or null when nothing changed. */
fun news(o: Order, d: Detail, bn: Boolean): String? = when {
    d.status != o.status -> when (d.status) {
        "confirmed" -> if (bn) "দাম ও তারিখ নিশ্চিত হয়েছে" else "Your price and date are confirmed"
        "working" -> if (bn) "আপনার কাজ শুরু হয়েছে" else "We have started on your order"
        "review" -> if (bn) "আপনার ছবি দেখার জন্য তৈরি" else "Your images are ready to review"
        "delivered" -> if (bn) "আপনার ফাইল তৈরি" else "Your files are ready"
        "cancelled" -> if (bn) "আপনার অর্ডারটি বাতিল হয়েছে" else "Your order was cancelled"
        else -> null
    }
    d.messages.count { !it.mine } > o.seen -> if (bn) "Design Masters থেকে নতুন মেসেজ" else "New message from Design Masters"
    else -> null
}
