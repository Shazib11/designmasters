package com.designmasters.app

import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

/** A text in both languages the app speaks. */
data class Two(val en: String, val bn: String) { fun get(b: Boolean) = if (b) bnNum(bn.ifEmpty { en }) else en }

data class Pack(val id: String, val usd: Double, val bdt: Double, val days: Int, val top: Boolean, val name: Two, val qty: Two, val itemsEn: List<String>, val itemsBn: List<String>) {
    fun items(b: Boolean) = if (b) itemsBn.ifEmpty { itemsEn }.map(::bnNum) else itemsEn
    fun price(b: Boolean) = if (b) "৳\u200A" + bnNum(money(bdt)) else "$" + money(usd)
}
data class Service(val id: String, val img: String, val monthly: Boolean, val name: Two, val line: Two, val packs: List<Pack>, val ask: Boolean = false, val link: String = "", val rates: List<String> = emptyList(), val single: List<Rate> = emptyList()) {
    /** The lowest price in one language, or nothing when the work is priced on request. */
    fun from(b: Boolean): String? = packs.minByOrNull { if (b) it.bdt else it.usd }?.price(b) ?: single.filter { (if (b) it.bdt else it.usd) > 0 && (b || id != "ads") }.minByOrNull { if (b && id == "ads") (if (it.id == "r-boost") 0.0 else 1.0) else if (b) it.bdt else it.usd }?.let { if (b) "৳\u200A" + money(it.bdt) else "$" + money(it.usd) }
}
/** One item with a price for each, without a monthly package. */
data class Rate(val id: String, val usd: Double, val bdt: Double, val name: Two, val unit: Two)
data class Offer(val code: String, val pct: Int, val ends: String, val text: Two)
data class Contact(val whatsapp: String, val phone: String, val email: String, val facebook: String, val messenger: String, val upwork: String)
data class Content(val updated: String, val title: Two, val text: Two, val sample: Boolean, val contact: Contact, val payEn: List<String>, val payBn: List<String>, val services: List<Service>, val rates: List<Rate> = emptyList(), val offer: Offer? = null) {
    /** What is sold in one language: a price of 0 hides a package there. */
    fun shown(b: Boolean) = services.map { s -> s.copy(packs = s.packs.filter { (if (b) it.bdt else it.usd) > 0 }) }.filter { s -> s.packs.isNotEmpty() || s.ask || s.single.any { (if (b) it.bdt else it.usd) > 0 } }
    fun single(b: Boolean) = rates.filter { (if (b) it.bdt else it.usd) > 0 }
    fun pay(b: Boolean) = if (b) payBn else payEn
    fun find(id: String): Pair<Service, Pack>? = services.firstNotNullOfOrNull { s -> s.packs.firstOrNull { it.id == id }?.let { s to it } }
}
/** A short article. [date] is the day it becomes visible. */
data class Guide(val slug: String, val date: String, val service: String, val img: String, val title: Two, val desc: Two, val body: Two)
data class Work(val id: String, val before: String, val after: String, val name: Two, val service: String = "", val demo: Boolean = false)
/** A post from the Facebook page, already sorted and written in both languages. */
data class Post(val id: String, val time: Long, val img: String, val link: String, val title: Two, val text: Two)
data class Feed(val guides: List<Guide>, val tips: List<Two>, val works: List<Work>, val posts: List<Post> = emptyList()) {
    fun live(day: String) = guides.filter { it.date <= day }.sortedByDescending { it.date }
    fun tip(day: String): Two? = if (tips.isEmpty()) null else tips[Math.floorMod(days(day), tips.size.toLong()).toInt()]
}
/** [seen] is how many messages from the studio the customer has already been shown. */
data class Order(val id: String, val key: String, val label: String, val price: String, val status: String, val link: String, val time: Long, val seen: Int = 0)
data class Msg(val mine: Boolean, val kind: String, val text: String, val time: Long)
data class Att(val id: String, val mine: Boolean, val name: String, val image: Boolean)
data class Detail(val status: String, val label: String, val bdt: Boolean, val amt: Double, val paid: Double, val link: String, val advance: Int, val payTo: String, val rated: Boolean, val messages: List<Msg>, val files: List<Att>) {
    val due get() = (amt - paid).coerceAtLeast(0.0)
    fun cash(v: Double, b: Boolean): String = (if (bdt) "৳\u200A" else "$") + money(v).let { if (b) bnNum(it) else it }
}
fun parseDetail(text: String): Detail? = runCatching {
    val d = JSONObject(text)
    Detail(d.getString("status"), d.optString("label"), d.optString("cur") == "BDT", d.optDouble("amt", 0.0), d.optDouble("paid", 0.0), safe(d.optString("link")), d.optInt("adv"), d.optString("payto"), d.optBoolean("rated"),
        d.optJSONArray("messages").objects().map { Msg(it.optString("who") == "c", it.optString("kind"), it.optString("text"), it.optLong("t")) },
        d.optJSONArray("files").objects().map { Att(it.getString("id"), it.optString("who") == "c", it.optString("name"), Regex("image/(jpeg|png|webp)").matches(it.optString("type"))) })
}.getOrNull()

fun money(v: Double): String = java.text.NumberFormat.getNumberInstance(java.util.Locale.US).apply { maximumFractionDigits = 2 }.format(v)
/** Numbers are always written 0 to 9, also in Bangla, so a price is never misread. */
fun bnNum(s: String) = buildString { for (c in s) append(if (c in '\u09E6'..'\u09EF') '0' + (c - '\u09E6') else c) }

private fun JSONArray?.strings() = if (this == null) emptyList() else (0 until length()).map { optString(it) }.filter { it.isNotBlank() }
private fun JSONArray?.objects() = if (this == null) emptyList() else (0 until length()).mapNotNull { optJSONObject(it) }
private fun JSONObject.two(k: String) = Two(optJSONObject("en")?.optString(k).orEmpty(), optJSONObject("bn")?.optString(k).orEmpty())
/** Only secure links from the server are ever opened. */
fun safe(u: String?) = if (u != null && u.startsWith("https://")) u else ""

/** Reads the package list. Returns null when it is not usable, so the app keeps what it already has. */
fun parse(text: String): Content? = runCatching {
    val d = JSONObject(text); val s = d.getJSONObject("settings"); val pay = s.optJSONObject("pay")
    val rates = d.optJSONArray("rates").objects().map { Rate(it.getString("id"), it.optDouble("usd", 0.0), it.optDouble("bdt", 0.0), it.two("name"), it.two("unit")) }
    val services = d.getJSONArray("services").objects().map { x ->
        Service(x.getString("id"), x.optString("img"), x.optBoolean("monthly"), x.two("name"), x.two("line"), x.optJSONArray("packs").objects().map { k ->
            Pack(k.getString("id"), k.optDouble("usd", 0.0), k.optDouble("bdt", 0.0), k.optInt("days"), k.optBoolean("top"), k.two("name"), k.two("qty"),
                k.optJSONObject("en")?.optJSONArray("items").strings(), k.optJSONObject("bn")?.optJSONArray("items").strings())
        }, x.optBoolean("ask"), safe(x.optString("link")), x.optJSONArray("rates").strings(), x.optJSONArray("rates").strings().mapNotNull { id -> rates.firstOrNull { it.id == id } })
    }.filter { it.packs.isNotEmpty() || it.ask || it.single.isNotEmpty() }
    require(services.isNotEmpty())
    val home = s.optJSONObject("home") ?: JSONObject()
    Content(d.optString("updated"), home.two("title"), home.two("text"), s.optBoolean("sample"),
        Contact(s.getString("whatsapp").filter { it.isDigit() }, s.optString("phone"), s.optString("email"), safe(s.optString("facebook")), safe(s.optString("messenger")), safe(s.optString("upwork"))),
        pay?.optJSONArray("en").strings(), pay?.optJSONArray("bn").strings(), services,
        rates,
        s.optJSONObject("offer")?.let { Offer(it.getString("code"), it.optInt("pct"), it.optString("ends"), Two(it.optString("en"), it.optString("bn"))) })
}.getOrNull()

private fun JSONObject.pair() = Two(optString("en"), optString("bn"))
/** Guides, tips and work photos. The website and the app read the same list. */
fun parseFeed(text: String): Feed? = runCatching {
    val d = JSONObject(text)
    Feed(d.getJSONArray("guides").objects().map { Guide(it.getString("slug"), it.getString("date"), it.optString("service"), it.optString("img"), it.two("title"), it.two("desc"), it.two("body")) }.filter { it.title.en.isNotEmpty() },
        d.optJSONArray("tips").objects().map { it.pair() }.filter { it.en.isNotEmpty() },
        d.getJSONArray("works").objects().filter { !it.optBoolean("hide") }.map { Work(it.optString("id"), it.optString("before"), it.getString("after"), it.pair(), it.optString("service"), it.optBoolean("demo")) }.filter { it.after.isNotEmpty() },
        d.optJSONArray("posts").objects().map { Post(it.getString("id"), it.optLong("t"), it.optString("img"), safe(it.optString("link")), it.two("title"), it.two("text")) }.filter { it.title.en.isNotEmpty() })
}.getOrNull()

private val DAY = java.util.TimeZone.getTimeZone("UTC")
private fun iso() = java.text.SimpleDateFormat("yyyy-MM-dd", java.util.Locale.US).apply { timeZone = DAY }
/** Today's date in Dhaka, the same day the website uses. */
fun today(now: Long = System.currentTimeMillis()): String = iso().format(java.util.Date(now + 6 * 3_600_000L))
fun days(day: String): Long = (iso().parse(day)?.time ?: 0L) / 86_400_000L
fun niceDate(day: String, bn: Boolean): String {
    val (y, m, d) = day.split("-").map { it.toIntOrNull() ?: 1 }
    val en = listOf("January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December")
    val b = listOf("জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর")
    return if (bn) bnNum("$d ${b[(m - 1).coerceIn(0, 11)]}, $y") else "${en[(m - 1).coerceIn(0, 11)]} $d, $y"
}

/** One piece of a guide: a heading, a paragraph or a list item. */
enum class Kind { HEAD, TEXT, ITEM }
fun blocks(body: String): List<Pair<Kind, String>> = body.split("\n").map { it.trim() }.filter { it.isNotEmpty() }.map {
    when { it.startsWith("## ") -> Kind.HEAD to it.drop(3); it.startsWith("- ") -> Kind.ITEM to it.drop(2); else -> Kind.TEXT to it }
}

fun ordersFrom(text: String): List<Order> = runCatching { JSONArray(text).objects().map { Order(it.getString("id"), it.getString("key"), it.optString("label"), it.optString("price"), it.optString("status", "new"), it.optString("link"), it.optLong("time"), it.optInt("seen")) } }.getOrDefault(emptyList())
fun ordersTo(l: List<Order>): String = JSONArray(l.map { JSONObject().put("id", it.id).put("key", it.key).put("label", it.label).put("price", it.price).put("status", it.status).put("link", it.link).put("time", it.time).put("seen", it.seen) }).toString()

/** An email, or a phone number in English or Bangla digits. */
fun contactOk(s: String) = Regex("""^\S+@\S+\.\S+$""").matches(s.trim()) || s.count { it.isDigit() } >= 8

fun waLink(number: String, text: String) = "https://wa.me/$number?text=" + URLEncoder.encode(text, "UTF-8").replace("+", "%20")

object Api {
    private const val MAX = 1_500_000
    /** A photo added in the admin panel. Only addresses of that exact form are loaded. */
    fun photo(path: String): ByteArray {
        require(Regex("^/(photo/[a-f0-9]{24}\\.jpg|api/file/[a-f0-9]{32})$").matches(path))
        val c = URL(BuildConfig.SITE + path).openConnection() as HttpURLConnection
        try {
            c.connectTimeout = 12_000; c.readTimeout = 20_000
            if (c.responseCode != 200) throw java.io.IOException("HTTP ${c.responseCode}")
            return c.inputStream.use { it.readBytes() }
        } finally { c.disconnect() }
    }
    /** Sends one photo exactly as it is on the phone, without making it smaller. */
    fun upload(path: String, key: String, bytes: ByteArray) {
        val c = URL(BuildConfig.SITE + path).openConnection() as HttpURLConnection
        try {
            c.connectTimeout = 12_000; c.readTimeout = 90_000; c.requestMethod = "POST"; c.doOutput = true; c.setFixedLengthStreamingMode(bytes.size); c.setRequestProperty("X-Order-Key", key)
            c.outputStream.use { it.write(bytes) }; if (c.responseCode != 200) throw java.io.IOException("HTTP ${c.responseCode}")
        } finally { c.disconnect() }
    }
    fun call(path: String, body: String? = null, key: String? = null): String {
        val c = URL(BuildConfig.SITE + path).openConnection() as HttpURLConnection
        try {
            c.connectTimeout = 12_000; c.readTimeout = 15_000; c.setRequestProperty("Accept", "application/json")
            key?.let { c.setRequestProperty("X-Order-Key", it) }
            if (body != null) { c.requestMethod = "POST"; c.doOutput = true; c.setRequestProperty("Content-Type", "application/json"); c.outputStream.use { it.write(body.toByteArray()) } }
            if (c.responseCode != 200) throw java.io.IOException("HTTP ${c.responseCode}")
            val out = java.io.ByteArrayOutputStream(); val buf = ByteArray(8192)
            c.inputStream.use { i -> while (true) { val n = i.read(buf); if (n < 0) break; out.write(buf, 0, n); if (out.size() > MAX) throw java.io.IOException("too big") } }
            return out.toString("UTF-8")
        } finally { c.disconnect() }
    }
}
