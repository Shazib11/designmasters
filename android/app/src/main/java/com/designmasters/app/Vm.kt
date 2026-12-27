package com.designmasters.app

import android.app.Application
import android.content.Context
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import androidx.core.content.edit
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.launch
import kotlinx.coroutines.withContext
import org.json.JSONObject

enum class Tab { HOME, PACKS, WORK, GUIDES, ORDERS }
/** What the customer sees after pressing send. [saved] is false when the server could not be reached. */
data class Done(val saved: Boolean, val id: String, val message: String)

class Vm(app: Application) : AndroidViewModel(app) {
    private val prefs = app.getSharedPreferences("dm", Context.MODE_PRIVATE)
    private val bundled = parse(app.assets.open("content.json").bufferedReader().use { it.readText() })!!
    var content by mutableStateOf(prefs.getString("content", null)?.let(::parse) ?: bundled); private set
    private val bundledFeed = parseFeed(app.assets.open("feed.json").bufferedReader().use { it.readText() })!!
    var feed by mutableStateOf(prefs.getString("feed", null)?.let(::parseFeed) ?: bundledFeed); private set
    var day by mutableStateOf(today()); private set
    var guide by mutableStateOf<String?>(null)
    /** "en", "bn", or empty before the first choice. */
    var lang by mutableStateOf(prefs.getString("lang", "").orEmpty()); private set
    var orders by mutableStateOf(ordersFrom(prefs.getString("orders", "[]").orEmpty())); private set
    /** The opening screen plays once each time the app starts. */
    var opened by mutableStateOf(false)
    var tab by mutableStateOf(Tab.HOME)
    var service by mutableStateOf("")
    var form by mutableStateOf<String?>(null); private set
    var name by mutableStateOf(prefs.getString("name", "").orEmpty())
    var contact by mutableStateOf(prefs.getString("contact", "").orEmpty())
    var files by mutableStateOf("")
    var note by mutableStateOf("")
    var pay by mutableStateOf("")
    var error by mutableStateOf("")
    var sending by mutableStateOf(false); private set
    var checking by mutableStateOf(false); private set
    var done by mutableStateOf<Done?>(null); private set
    val bn get() = lang == "bn"

    init { refresh() }

    private var last = 0L
    /** Called each time the app comes to the front: a new day brings a new tip, and packages may have changed. */
    fun wake() { day = today(); if (System.currentTimeMillis() - last > 600_000) refresh() }
    fun refresh() = viewModelScope.launch {
        last = System.currentTimeMillis()
        launch {
            val f = withContext(Dispatchers.IO) { runCatching { Api.call("/api/feed") }.getOrNull() } ?: return@launch
            parseFeed(f)?.let { feed = it; prefs.edit { putString("feed", f) } }
        }
        val t = withContext(Dispatchers.IO) { runCatching { Api.call("/api/content") }.getOrNull() } ?: return@launch
        parse(t)?.let { content = it; prefs.edit { putString("content", t) } }
    }
    fun choose(l: String) { lang = l; pay = ""; prefs.edit { putString("lang", l) } }
    fun open(pack: String) { form = pack; done = null; error = "" }
    fun pick(pack: String) { form = pack }
    fun close() { form = null; done = null; error = "" }

    fun label(id: String): String = content.find(id)?.let { (s, p) -> "${s.name.get(bn)}: ${p.name.get(bn)}, ${p.qty.get(bn)}" }
        ?: if (id == "sample") (if (bn) "ফ্রি স্যাম্পল, একটি ছবি" else "Free sample edit, one photo") else if (bn) "অন্য কাজ, দাম জানতে চাই" else "Something else (get a quote)"
    fun price(id: String): String = content.find(id)?.let { (s, p) -> p.price(bn) + if (s.monthly) (if (bn) " / মাস" else " / month") else "" }
        ?: if (id == "sample") (if (bn) "ফ্রি" else "Free") else if (bn) "আলোচনা" else "Quote"

    fun send() {
        val pack = form ?: return
        if (sending) return
        error = when {
            name.isBlank() || contact.isBlank() -> if (bn) "আপনার নাম আর নম্বর বা ইমেইল দিন।" else "Please add your name and a WhatsApp number or email."
            !contactOk(contact) -> if (bn) "নম্বর বা ইমেইলটি ঠিক মনে হচ্ছে না।" else "That number or email does not look right."
            else -> ""
        }
        if (error.isNotEmpty()) return
        val how = pay.ifEmpty { content.pay(bn).firstOrNull().orEmpty() }
        prefs.edit { putString("name", name.trim()); putString("contact", contact.trim()) }
        val body = JSONObject().put("pack", pack).put("name", name.trim()).put("contact", contact.trim()).put("files", files.trim()).put("note", note.trim()).put("pay", how).put("lang", lang).put("from", "app").toString()
        sending = true
        viewModelScope.launch {
            val r = withContext(Dispatchers.IO) { runCatching { JSONObject(Api.call("/api/order", body)) }.getOrNull() }
            val id = r?.optString("id").orEmpty(); val key = r?.optString("key").orEmpty()
            if (id.isNotEmpty() && key.isNotEmpty()) {
                orders = listOf(Order(id, key, label(pack), price(pack), "new", "", System.currentTimeMillis())) + orders
                prefs.edit { putString("orders", ordersTo(orders)) }
            }
            val lines = listOf(
                if (bn) "আসসালামু আলাইকুম Design Masters, আমি অর্ডার করতে চাই:" else "Hello Design Masters, I want to order:", "${label(pack)} (${price(pack)})",
                if (id.isEmpty()) "" else (if (bn) "অর্ডার নম্বর: " else "Order number: ") + id, (if (bn) "নাম: " else "Name: ") + name.trim(), (if (bn) "যোগাযোগ: " else "Contact: ") + contact.trim(),
                if (files.isBlank()) "" else (if (bn) "ফাইল: " else "Files: ") + files.trim(), if (note.isBlank()) "" else (if (bn) "বিস্তারিত: " else "Details: ") + note.trim(),
                if (pack == "sample") "" else (if (bn) "পেমেন্ট: " else "Payment: ") + how,
            )
            done = Done(id.isNotEmpty(), id, lines.filter { it.isNotEmpty() }.joinToString("\n"))
            if (id.isNotEmpty()) { files = ""; note = "" }
            sending = false
        }
    }

    fun check() {
        if (checking || orders.isEmpty()) return
        checking = true
        viewModelScope.launch {
            val fresh = withContext(Dispatchers.IO) {
                orders.take(20).associate { o -> o.id to runCatching { JSONObject(Api.call("/api/order?id=${o.id}", key = o.key)) }.getOrNull() }
            }
            orders = orders.map { o -> fresh[o.id]?.let { o.copy(status = it.optString("status", o.status), link = safe(it.optString("link"))) } ?: o }
            prefs.edit { putString("orders", ordersTo(orders)) }
            checking = false
        }
    }
}
