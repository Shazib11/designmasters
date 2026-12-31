package com.designmasters.app

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.ContentValues
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Bitmap
import android.media.MediaScannerConnection
import android.net.Uri
import android.os.Build
import android.os.Environment
import android.provider.MediaStore
import android.util.Base64
import android.view.ViewGroup
import android.webkit.*
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.*
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.core.content.ContextCompat
import androidx.core.content.FileProvider
import androidx.core.net.toUri
import kotlinx.coroutines.delay
import org.json.JSONObject
import java.io.File

/** The apps a finished design can be handed to. */
val HELPERS = mapOf("ChatGPT" to "com.openai.chatgpt", "Gemini" to "com.google.android.apps.bard")
/** A file name without anything that could point outside its folder. */
fun plainName(n: String) = n.substringAfterLast('/').replace(Regex("[^A-Za-z0-9._-]"), "-").trimStart('.').take(60).ifEmpty { "design.jpg" }
/** Only the two drawing tools are shown inside the app. */
fun toolUrl(u: String) = Regex("^" + Regex.escape(BuildConfig.SITE) + "(/bn)?/(design-maker|invitation-maker)/?([?#].*)?$").matches(u)

/**
 * The drawing board of the photo designs and the invitations. The designs come from the same source as on the website, so new ones
 * appear without an update. Pictures go to the gallery, the share sheet, ChatGPT or Gemini through the phone itself.
 */
class Studio(private val act: ComponentActivity, private val vm: Vm, private val page: String) {
    var full by mutableStateOf(false); private set
    var ready by mutableStateOf(false); private set
    var failed by mutableStateOf(false); private set
    /** The last file saved in the gallery, shown for a few seconds with a share button. */
    var saved by mutableStateOf<File?>(null)
    var problem by mutableStateOf("")
    internal var choose: ((Intent) -> Unit)? = null
    internal var askSave: (() -> Unit)? = null
    private var picked: ValueCallback<Array<Uri>>? = null
    private var waiting: Pair<File, String>? = null
    private var shown = ""
    var web: WebView? = null; private set

    internal fun act() = act
    fun url() = BuildConfig.SITE + (if (vm.bn) "/bn/" else "/") + page

    @SuppressLint("SetJavaScriptEnabled")
    fun view(): WebView = web ?: WebView(act).also { w ->
        web = w
        w.setBackgroundColor(if (light) 0xFFFFFFFF.toInt() else 0xFF0F0B0C.toInt())
        w.settings.apply { javaScriptEnabled = true; domStorageEnabled = true; mediaPlaybackRequiresUserGesture = false; allowFileAccess = false; allowContentAccess = true; userAgentString = "$userAgentString DMApp/${BuildConfig.VERSION_CODE}" }
        w.addJavascriptInterface(Bridge(), "DMApp")
        w.webViewClient = object : WebViewClient() {
            override fun shouldOverrideUrlLoading(v: WebView, r: WebResourceRequest): Boolean { val u = r.url.toString(); if (!r.isForMainFrame || toolUrl(u)) return false; leave(u); return true }
            override fun onPageStarted(v: WebView, u: String, i: Bitmap?) { if (!toolUrl(u)) { v.stopLoading(); return }; ready = false; full = false }
            override fun onPageCommitVisible(v: WebView, u: String) { ready = true }
            override fun onReceivedError(v: WebView, r: WebResourceRequest, e: WebResourceError) { if (r.isForMainFrame) failed = true }
            override fun onReceivedHttpError(v: WebView, r: WebResourceRequest, e: WebResourceResponse) { if (r.isForMainFrame) failed = true }
            override fun onRenderProcessGone(v: WebView, d: RenderProcessGoneDetail): Boolean { drop(); failed = true; return true }
        }
        w.webChromeClient = object : WebChromeClient() {
            override fun onShowFileChooser(v: WebView, done: ValueCallback<Array<Uri>>, p: FileChooserParams): Boolean {
                picked?.onReceiveValue(null); picked = done
                val i = p.createIntent().apply { if (type == null || type == "*/*" || p.acceptTypes.any { it.startsWith("image") }) type = "image/*"; if (p.mode == FileChooserParams.MODE_OPEN_MULTIPLE) putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true) }
                val go = choose; if (go == null) { picked = null; done.onReceiveValue(null) } else go(i)
                return true
            }
            // Links that open a new tab on the website
            override fun onCreateWindow(v: WebView, dialog: Boolean, user: Boolean, m: android.os.Message): Boolean = false
        }
        load()
    }
    /** Phones whose web component was never updated cannot draw the designs. */
    val old by lazy { (Regex("Chrome/(\\d+)").find(runCatching { WebSettings.getDefaultUserAgent(act) }.getOrDefault(""))?.groupValues?.get(1)?.toIntOrNull() ?: 999) < 90 }
    fun load() { failed = false; ready = false; shown = url(); web?.loadUrl(shown) }
    /** A new language needs the other page. A new mood only changes its colours. */
    fun match() { val w = web ?: return; if (shown != url()) load() else { w.setBackgroundColor(if (light) 0xFFFFFFFF.toInt() else 0xFF0F0B0C.toInt()); w.evaluateJavascript("document.documentElement.dataset.theme='${if (light) "light" else "dark"}'", null) } }
    fun files(code: Int, data: Intent?) {
        val c = data?.clipData
        val l = if (code != Activity.RESULT_OK) emptyList() else if (c != null) (0 until c.itemCount).mapNotNull { c.getItemAt(it).uri } else listOfNotNull(data?.data)
        picked?.onReceiveValue(l.filter { it.scheme == "content" }.takeIf { it.isNotEmpty() }?.toTypedArray()); picked = null
    }
    fun back(otherwise: () -> Unit) { val w = web; if (w == null || !ready) otherwise() else w.evaluateJavascript("window.dmaBack?dmaBack():0") { if (it != "1") otherwise() } }
    fun drop() { web?.let { (it.parent as? ViewGroup)?.removeView(it); it.destroy() }; web = null; ready = false; full = false }

    /** Our own packages open in the app's list. Everything else opens outside. */
    private fun leave(u: String) { if (u.startsWith(BuildConfig.SITE) && (u.contains("#order") || u.contains("/services"))) { vm.tool = null; vm.tab = Tab.PACKS } else if (u.startsWith("https://") || u.startsWith("tel:") || u.startsWith("mailto:")) go(act, u) }

    private fun send(f: File, type: String, text: String, to: String?) {
        val u = FileProvider.getUriForFile(act, "${BuildConfig.APPLICATION_ID}.files", f)
        val i = Intent(Intent.ACTION_SEND).setType(type).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION).apply { clipData = android.content.ClipData.newRawUri(null, u); if (text.isNotEmpty()) putExtra(Intent.EXTRA_TEXT, text) }
        val direct = to != null && runCatching { act.startActivity(Intent(i).setPackage(to)) }.isSuccess
        if (!direct) act.startActivity(Intent.createChooser(i, null))
    }
    fun shareSaved() { saved?.let { send(it, typeOf(it), "", null) } }
    private fun typeOf(f: File) = MimeTypeMap.getSingleton().getMimeTypeFromExtension(f.extension.lowercase()) ?: "image/jpeg"

    private fun keep(f: File, type: String) {
        if (Build.VERSION.SDK_INT < 29 && ContextCompat.checkSelfPermission(act, Manifest.permission.WRITE_EXTERNAL_STORAGE) != PackageManager.PERMISSION_GRANTED) { waiting = f to type; askSave?.invoke(); return }
        if (runCatching { store(f, type) }.isSuccess) saved = f else problem = if (vm.bn) "সেভ করা যায়নি। আবার চেষ্টা করুন।" else "It could not be saved. Try again."
    }
    fun allowed(ok: Boolean) { val (f, t) = waiting ?: return; waiting = null; if (ok) keep(f, t) else send(f, t, "", null) }
    private fun store(f: File, type: String) {
        val movie = type.startsWith("video/"); val dir = if (movie) Environment.DIRECTORY_MOVIES else Environment.DIRECTORY_PICTURES
        if (Build.VERSION.SDK_INT >= 29) {
            val r = act.contentResolver
            val v = ContentValues().apply { put(MediaStore.MediaColumns.DISPLAY_NAME, f.name); put(MediaStore.MediaColumns.MIME_TYPE, type); put(MediaStore.MediaColumns.RELATIVE_PATH, "$dir/Design Masters"); put(MediaStore.MediaColumns.IS_PENDING, 1) }
            val u = r.insert(if (movie) MediaStore.Video.Media.EXTERNAL_CONTENT_URI else MediaStore.Images.Media.EXTERNAL_CONTENT_URI, v)!!
            try { r.openOutputStream(u)!!.use { o -> f.inputStream().use { it.copyTo(o) } }; r.update(u, ContentValues().apply { put(MediaStore.MediaColumns.IS_PENDING, 0) }, null, null) } catch (e: Exception) { r.delete(u, null, null); throw e }
        } else {
            @Suppress("DEPRECATION") val d = File(Environment.getExternalStoragePublicDirectory(dir), "Design Masters").apply { mkdirs() }
            val o = File(d, "${System.currentTimeMillis()}-${f.name}"); f.copyTo(o, true); MediaScannerConnection.scanFile(act, arrayOf(o.path), arrayOf(type), null)
        }
    }

    /** What the page may ask of the phone. Its methods run outside the main thread. */
    inner class Bridge {
        private inner class Job(val file: File, val type: String, val how: String, val text: String)
        private val jobs = HashMap<String, Job>()
        @JavascriptInterface fun mood() = if (light) "light" else "dark"
        @JavascriptInterface fun has(who: String) = HELPERS[who]?.let { p -> runCatching { act.packageManager.getLaunchIntentForPackage(p) }.getOrNull() != null } ?: false
        @JavascriptInterface fun full(on: Boolean) { act.runOnUiThread { full = on } }
        @JavascriptInterface fun text(t: String) { act.runOnUiThread { share(act, t.take(4000)) } }
        @JavascriptInterface fun order(json: String) { act.runOnUiThread { vm.adopt(json) } }
        @Synchronized @JavascriptInterface fun start(name: String, type: String, how: String, text: String): String {
            val dir = File(act.cacheDir, "out").apply { mkdirs() }; val now = System.currentTimeMillis()
            dir.listFiles()?.filter { now - it.lastModified() > 86_400_000L }?.forEach { it.delete() }
            val t = if (Regex("(image|video)/[a-z0-9.+-]+").matches(type.substringBefore(';'))) type.substringBefore(';') else "image/jpeg"
            val id = "j$now${jobs.size}"; val f = File(dir, plainName(name)); f.writeBytes(ByteArray(0)); jobs[id] = Job(f, t, how, text.take(8000)); return id
        }
        @Synchronized @JavascriptInterface fun part(id: String, data: String) { val j = jobs[id] ?: return; if (j.file.length() < 200_000_000L) j.file.appendBytes(Base64.decode(data, Base64.DEFAULT)) }
        @Synchronized @JavascriptInterface fun end(id: String) { val j = jobs.remove(id) ?: return; act.runOnUiThread { if (j.how == "save") keep(j.file, j.type) else runCatching { send(j.file, j.type, j.text, HELPERS[j.how]) } } }
    }
}

@Composable fun Studio.Screen(modifier: Modifier = Modifier) {
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.StartActivityForResult()) { files(it.resultCode, it.data) }
    val ask = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) { allowed(it) }
    val bn = LocalBn.current; val day = light
    DisposableEffect(this) {
        choose = { runCatching { pick.launch(it) }.onFailure { files(0, null) } }; askSave = { ask.launch(Manifest.permission.WRITE_EXTERNAL_STORAGE) }; web?.onResume()
        onDispose { choose = null; askSave = null; web?.onPause() }
    }
    if (old) { val c = act()
        Column(modifier.fillMaxSize().background(Bg).padding(30.dp).testTag("oldweb"), Arrangement.Center, Alignment.CenterHorizontally) {
            Title(t("One update is needed", "একটি আপডেট লাগবে"), 28); Body(t("Update “Android System WebView” in the Play Store, then open this again. Or use Chrome.", "Play Store থেকে “Android System WebView” আপডেট করে আবার খুলুন। অথবা Chrome-এ করুন।"), Modifier.padding(top = 8.dp, bottom = 18.dp), color = Soft)
            Big(t("Update", "আপডেট করুন")) { go(c, "https://play.google.com/store/apps/details?id=com.google.android.webview") }
            Big(t("Open in the browser", "ব্রাউজারে খুলুন"), Modifier.padding(top = 10.dp), null, Ink, Edge) { go(c, url()) }
        }
        return }
    LaunchedEffect(bn, day) { match() }
    LaunchedEffect(saved, problem) { if (saved != null || problem.isNotEmpty()) { delay(6000); saved = null; problem = "" } }
    Box(modifier.fillMaxSize().background(Bg).testTag("studio")) {
        if (!failed) AndroidView({ view().also { (it.parent as? ViewGroup)?.removeView(it); it.layoutParams = ViewGroup.LayoutParams(-1, -1) } }, Modifier.fillMaxSize())
        if (!ready && !failed) Box(Modifier.fillMaxSize().background(Bg), Alignment.Center) { CircularProgressIndicator(color = Pop) }
        if (failed) Column(Modifier.align(Alignment.Center).padding(30.dp), horizontalAlignment = Alignment.CenterHorizontally) {
            Title(t("No connection", "ইন্টারনেট নেই"), 28); Body(t("The designs open when the phone is online.", "ইন্টারনেট চালু হলে ডিজাইনগুলো খুলবে।"), Modifier.padding(top = 8.dp, bottom = 18.dp), color = Soft)
            Big(t("Try again", "আবার চেষ্টা করুন")) { view(); load() }
        }
        if (saved != null || problem.isNotEmpty()) Row(Modifier.align(Alignment.TopCenter).padding(14.dp).fillMaxWidth().clip(Sq).background(Ink).padding(18.dp, 8.dp, 8.dp, 8.dp).testTag("saved"), verticalAlignment = Alignment.CenterVertically) {
            Body(problem.ifEmpty { t("Saved in your gallery", "গ্যালারিতে সেভ হয়েছে") }, Modifier.weight(1f).padding(vertical = 10.dp), bold = true, color = Bg)
            if (saved != null) Big(t("Share", "শেয়ার")) { shareSaved() }
        }
    }
}
