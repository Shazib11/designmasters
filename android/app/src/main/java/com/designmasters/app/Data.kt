package com.designmasters.app

import org.json.JSONArray
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.net.URLEncoder

/** A text in both languages the app speaks. */
data class Two(val en: String, val bn: String) { fun get(b: Boolean) = if (b) bn.ifEmpty { en } else en }

data class Pack(val id: String, val usd: Double, val bdt: Double, val days: Int, val top: Boolean, val name: Two, val qty: Two, val itemsEn: List<String>, val itemsBn: List<String>) {
    fun items(b: Boolean) = if (b) itemsBn.ifEmpty { itemsEn } else itemsEn
    fun price(b: Boolean) = if (b) "৳" + bnNum(money(bdt)) else "$" + money(usd)
}
data class Service(val id: String, val img: String, val monthly: Boolean, val name: Two, val line: Two, val packs: List<Pack>)
data class Contact(val whatsapp: String, val phone: String, val email: String, val facebook: String, val messenger: String, val upwork: String)
data class Proof(val jss: String, val badge: String, val rating: String, val reviews: String, val jobs: String)
data class Content(val updated: String, val sample: Boolean, val contact: Contact, val proof: Proof, val payEn: List<String>, val payBn: List<String>, val services: List<Service>) {
    fun pay(b: Boolean) = if (b) payBn else payEn
    fun find(id: String): Pair<Service, Pack>? = services.firstNotNullOfOrNull { s -> s.packs.firstOrNull { it.id == id }?.let { s to it } }
}
data class Order(val id: String, val key: String, val label: String, val price: String, val status: String, val link: String, val time: Long)

fun money(v: Double): String = java.text.NumberFormat.getNumberInstance(java.util.Locale.US).apply { maximumFractionDigits = 2 }.format(v)
fun bnNum(s: String) = buildString { for (c in s) append(if (c in '0'..'9') "০১২৩৪৫৬৭৮৯"[c - '0'] else c) }

private fun JSONArray?.strings() = if (this == null) emptyList() else (0 until length()).map { optString(it) }.filter { it.isNotBlank() }
private fun JSONArray?.objects() = if (this == null) emptyList() else (0 until length()).mapNotNull { optJSONObject(it) }
private fun JSONObject.two(k: String) = Two(optJSONObject("en")?.optString(k).orEmpty(), optJSONObject("bn")?.optString(k).orEmpty())
/** Only secure links from the server are ever opened. */
fun safe(u: String?) = if (u != null && u.startsWith("https://")) u else ""

/** Reads the package list. Returns null when it is not usable, so the app keeps what it already has. */
fun parse(text: String): Content? = runCatching {
    val d = JSONObject(text); val s = d.getJSONObject("settings"); val p = s.optJSONObject("proof") ?: JSONObject(); val pay = s.optJSONObject("pay")
    val services = d.getJSONArray("services").objects().map { x ->
        Service(x.getString("id"), x.optString("img"), x.optBoolean("monthly"), x.two("name"), x.two("line"), x.optJSONArray("packs").objects().map { k ->
            Pack(k.getString("id"), k.optDouble("usd", 0.0), k.optDouble("bdt", 0.0), k.optInt("days"), k.optBoolean("top"), k.two("name"), k.two("qty"),
                k.optJSONObject("en")?.optJSONArray("items").strings(), k.optJSONObject("bn")?.optJSONArray("items").strings())
        })
    }.filter { it.packs.isNotEmpty() }
    require(services.isNotEmpty())
    Content(d.optString("updated"), s.optBoolean("sample"),
        Contact(s.getString("whatsapp").filter { it.isDigit() }, s.optString("phone"), s.optString("email"), safe(s.optString("facebook")), safe(s.optString("messenger")), safe(s.optString("upwork"))),
        Proof(p.optString("jss"), p.optString("badge"), p.optString("rating"), p.optString("reviews"), p.optString("jobs")),
        pay?.optJSONArray("en").strings(), pay?.optJSONArray("bn").strings(), services)
}.getOrNull()

fun ordersFrom(text: String): List<Order> = runCatching { JSONArray(text).objects().map { Order(it.getString("id"), it.getString("key"), it.optString("label"), it.optString("price"), it.optString("status", "new"), it.optString("link"), it.optLong("time")) } }.getOrDefault(emptyList())
fun ordersTo(l: List<Order>): String = JSONArray(l.map { JSONObject().put("id", it.id).put("key", it.key).put("label", it.label).put("price", it.price).put("status", it.status).put("link", it.link).put("time", it.time) }).toString()

/** An email, or a phone number in English or Bangla digits. */
fun contactOk(s: String) = Regex("""^\S+@\S+\.\S+$""").matches(s.trim()) || s.count { it.isDigit() } >= 8

fun waLink(number: String, text: String) = "https://wa.me/$number?text=" + URLEncoder.encode(text, "UTF-8").replace("+", "%20")

object Api {
    private const val MAX = 400_000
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
