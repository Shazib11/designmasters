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

enum class Tab { HOME, DESIGN, PACKS, WORK, GUIDES, ORDERS }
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
    /** "day", "night", or empty to follow the phone. */
    var mood by mutableStateOf(prefs.getString("mood", "").orEmpty()); private set
    fun mood(wasLight: Boolean) { mood = if (wasLight) "night" else "day"; prefs.edit().putString("mood", mood).apply() }
    var tab by mutableStateOf(Tab.HOME)
    /** The invitation maker, while it is open. */
    var tool by mutableStateOf<String?>(null)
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
    var qty by mutableStateOf("1")
    var code by mutableStateOf("")
    /** The order that is open, with its messages and files. */
    var track by mutableStateOf<String?>(null); private set
    var detail by mutableStateOf<Detail?>(null); private set
    var busy by mutableStateOf(""); private set
    val bn get() = lang == "bn"

    init { refresh() }

    private var last = 0L
    /** Called each time the app comes to the front: a new day brings a new tip, and packages may have changed. */
    /** The first piece of work made for a service. The invitation designs ship with the app. */
    fun cover(id: String): String? = feed.works.firstOrNull { it.service == id }?.after ?: if (id == "invite") "/img/invite${if (bn) "" else "-en"}.webp" else null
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
    fun open(pack: String, about: String = "") { form = pack; qty = "1"; if (about.isNotEmpty() && note.isEmpty()) note = "$about: "; done = null; error = "" }
    fun pick(pack: String) { form = pack }
    fun close() { form = null; done = null; error = "" }

    private fun rate(id: String) = content.rates.firstOrNull { it.id == id }
    fun many(id: String) = rate(id) != null
    private fun count() = (qty.map { c -> "০১২৩৪৫৬৭৮৯".indexOf(c).let { if (it >= 0) '0' + it else c } }.joinToString("").toIntOrNull() ?: 1).coerceIn(1, 10_000)
    private fun one(r: Rate, n: Int) = if (bn) "৳\u200A" + bnNum(money(r.bdt * n)) else "$" + money(r.usd * n)
    fun unit(id: String) = rate(id)?.unit?.get(bn).orEmpty()
    fun label(id: String): String = rate(id)?.name?.get(bn) ?: content.find(id)?.let { (s, p) -> "${s.name.get(bn)}: ${p.name.get(bn)}, ${p.qty.get(bn)}" }
        ?: if (id == "sample") (if (bn) "ফ্রি স্যাম্পল, একটি ছবি" else "Free sample edit, one photo") else if (bn) "অন্য কাজ, দাম জানতে চাই" else "Something else (get a quote)"
    fun price(id: String): String = rate(id)?.let { one(it, if (form == id) count() else 1) } ?: content.find(id)?.let { (s, p) -> p.price(bn) + if (s.monthly) (if (bn) " / মাস" else " / month") else "" }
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
        val body = JSONObject().put("pack", pack).put("name", name.trim()).put("contact", contact.trim()).put("files", files.trim()).put("note", note.trim()).put("pay", how).put("lang", lang).put("from", "app").put("qty", count()).put("code", code.trim()).toString()
        sending = true
        viewModelScope.launch {
            val r = withContext(Dispatchers.IO) { runCatching { JSONObject(Api.call("/api/order", body)) }.getOrElse { if (it.message == "HTTP 400" && code.isNotBlank()) JSONObject().put("e", "code") else null } }
            if (r?.optString("e") == "code") { sending = false; error = if (bn) "অফার কোডটি এই অর্ডারে চলবে না। কোড ছাড়া পাঠান।" else "This offer code does not work for this order. Send again without it."; return@launch }
            val id = r?.optString("id").orEmpty(); val key = r?.optString("key").orEmpty()
            if (id.isNotEmpty() && key.isNotEmpty()) {
                orders = listOf(Order(id, key, r?.optString("label").orEmpty().ifEmpty { label(pack) }, r?.optString("price").orEmpty().ifEmpty { price(pack) }, "new", "", System.currentTimeMillis())) + orders
                prefs.edit { putString("orders", ordersTo(orders)) }
            }
            val lines = listOf(
                if (bn) "আসসালামু আলাইকুম Design Masters, আমি অর্ডার করতে চাই:" else "Hello Design Masters, I want to order:", "${label(pack)} (${price(pack)})",
                if (id.isEmpty()) "" else (if (bn) "অর্ডার নম্বর: " else "Order number: ") + id, (if (bn) "নাম: " else "Name: ") + name.trim(), (if (bn) "যোগাযোগ: " else "Contact: ") + contact.trim(),
                if (files.isBlank()) "" else (if (bn) "ফাইল: " else "Files: ") + files.trim(), if (note.isBlank()) "" else (if (bn) "বিস্তারিত: " else "Details: ") + note.trim(),
                if (pack == "sample") "" else (if (bn) "পেমেন্ট: " else "Payment: ") + how,
            )
            done = Done(id.isNotEmpty(), id, lines.filter { it.isNotEmpty() }.joinToString("\n"))
            if (id.isNotEmpty()) { files = ""; note = ""; code = ""; Watch.start(getApplication()) }
            sending = false
        }
    }

    /** An order sent from the design board belongs in the same list as the others. */
    fun adopt(json: String) {
        val d = runCatching { JSONObject(json) }.getOrNull() ?: return
        val id = d.optString("id"); val key = d.optString("key")
        if (!Regex("DM-[A-Z0-9]{4,12}").matches(id) || key.isEmpty() || orders.any { it.id == id }) return
        orders = listOf(Order(id, key, d.optString("label"), d.optString("price"), "new", "", System.currentTimeMillis())) + orders
        prefs.edit { putString("orders", ordersTo(orders)) }; Watch.start(getApplication())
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

    // ---- one order ----
    @androidx.annotation.VisibleForTesting fun sample(o: Order, d: Detail) { orders = listOf(o); track = o.id; detail = d }
    private fun now() = orders.firstOrNull { it.id == track }
    fun watch(id: String?) { track = id; detail = null; busy = ""; if (id != null) load() }
    fun load() = viewModelScope.launch {
        val o = now() ?: return@launch
        val d = withContext(Dispatchers.IO) { runCatching { parseDetail(Api.call("/api/order?id=${o.id}", key = o.key)) }.getOrNull() }
        if (track != o.id) return@launch
        if (d == null) { if (detail == null) busy = if (bn) "সংযোগ নেই। আবার চেষ্টা করুন।" else "No connection. Try again."; return@launch }
        detail = d; if (busy.isNotEmpty()) busy = ""
        orders = orders.map { if (it.id == o.id) it.copy(status = d.status, link = d.link, seen = d.messages.count { m -> !m.mine }) else it }
        prefs.edit { putString("orders", ordersTo(orders)) }
    }
    fun say(kind: String, text: String, stars: Int = 0, sent: () -> Unit = {}) {
        val o = now() ?: return
        viewModelScope.launch {
            val ok = withContext(Dispatchers.IO) { runCatching { Api.call("/api/message", JSONObject().put("id", o.id).put("kind", kind).put("text", text).put("stars", stars).toString(), o.key) }.isSuccess }
            if (ok) { sent(); load() } else busy = if (bn) "পাঠানো যায়নি। আবার চেষ্টা করুন।" else "That did not go through. Try again."
        }
    }
    fun attach(l: List<android.net.Uri>) {
        val o = now() ?: return
        viewModelScope.launch {
            var bad = 0
            l.take(10).forEachIndexed { i, u ->
                busy = if (bn) "ছবি পাঠানো হচ্ছে ${bnNum("${i + 1}/${l.size}")}" else "Sending photo ${i + 1} of ${l.size}"
                val ok = withContext(Dispatchers.IO) { runCatching {
                    val b = getApplication<Application>().contentResolver.openInputStream(u)!!.use { it.readBytes() }; require(b.size <= 15_000_000)
                    Api.upload("/api/upload?id=${o.id}&name=photo-${i + 1}", o.key, b)
                }.isSuccess }
                if (!ok) bad++
            }
            load().join()
            if (bad > 0) busy = if (bn) "${bnNum("$bad")}টি ছবি যায়নি। 15 MB-এর বড় হলে Drive লিংকে দিন।" else "$bad did not go through. Over 15 MB? Send a Drive link."
        }
    }
}
