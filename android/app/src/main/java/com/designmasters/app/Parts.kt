package com.designmasters.app

import android.content.ActivityNotFoundException
import android.content.Context
import android.content.Intent
import android.graphics.BitmapFactory
import android.widget.Toast
import androidx.compose.animation.core.*
import androidx.compose.foundation.*
import androidx.compose.foundation.gestures.detectHorizontalDragGestures
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.clipToBounds
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.ImageBitmap
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.layout.onSizeChanged
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.*
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.core.net.toUri
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext

/** Two moods, like the website. Everything on screen reads its color from here, so a tap changes the whole app at once. */
class Palette(val bg: Long, val mist: Long, val card: Long, val line: Long, val edge: Long, val ink: Long, val soft: Long, val acc: Long, val bad: Long)
private val Night = Palette(0xFF0F0B0C, 0xFF1B1516, 0xFF271F21, 0xFF3A2F31, 0xFF6E6164, 0xFFF8F3F2, 0xFFBEB4B5, 0xFFFF7478, 0xFFFFA08F)
private val Day = Palette(0xFFFFFFFF, 0xFFF8F3F2, 0xFFFFFFFF, 0xFFEADFDE, 0xFFB09D9F, 0xFF1C1213, 0xFF5E5254, 0xFFC4141B, 0xFFB3261E)
var light by mutableStateOf(false)
private val now get() = if (light) Day else Night
val Bg get() = Color(now.bg); val Mist get() = Color(now.mist); val Card get() = Color(now.card); val Line get() = Color(now.line); val Edge get() = Color(now.edge)
val Ink get() = Color(now.ink); val Soft get() = Color(now.soft); val Acc get() = Color(now.acc); val Bad get() = Color(now.bad)
val Pop = Color(0xFFE81C23); val On = Color.White; val Wine = Color(0xFFA80F15)
private val Sora = FontFamily(Font(R.font.sora)); private val Anek = FontFamily(Font(R.font.anek), Font(R.font.anek_bold, FontWeight.SemiBold))
private val Figtree = FontFamily(Font(R.font.figtree), Font(R.font.figtree_bold, FontWeight.SemiBold))
val Sq = RoundedCornerShape(14.dp); val Pill = RoundedCornerShape(50)

val LocalBn = staticCompositionLocalOf { false }
@Composable fun t(en: String, bn: String) = if (LocalBn.current) bn else en

@Composable fun Look(bn: Boolean, body: @Composable () -> Unit) = CompositionLocalProvider(LocalBn provides bn) {
    MaterialTheme(colorScheme = (if (light) lightColorScheme() else darkColorScheme()).copy(primary = if (light) Pop else Acc, onPrimary = On, background = Bg, surface = Bg, onSurface = Ink, onBackground = Ink, error = Bad, outline = Edge, surfaceContainer = Card, surfaceContainerHighest = Card, secondaryContainer = Pop, onSecondaryContainer = On, onSurfaceVariant = Soft)) {
        CompositionLocalProvider(LocalTextStyle provides bodyStyle(), LocalContentColor provides Ink, content = body)
    }
}
@Composable fun bodyStyle(size: Int = 16, bold: Boolean = false, color: Color = Color.Unspecified) =
    TextStyle(fontFamily = if (LocalBn.current) Anek else Figtree, fontSize = size.sp, lineHeight = (size * 1.5).sp, fontWeight = if (bold) FontWeight.SemiBold else FontWeight.Normal, color = color)
@Composable fun Title(s: String, size: Int = 32, color: Color = Color.Unspecified, modifier: Modifier = Modifier) {
    val bn = LocalBn.current; val z = if (bn) size * .9f else size.toFloat()
    Text(s, modifier.semantics { heading() }, color = color, style = TextStyle(fontFamily = if (bn) Anek else Sora, fontWeight = FontWeight.SemiBold, fontSize = z.sp, lineHeight = (z * if (bn) 1.3f else 1.18f).sp, letterSpacing = if (bn) 0.sp else (-z * .02f).sp))
}
/** Prices and numbers use the plain text face, so a 1 never looks like a letter I. */
@Composable fun Num(s: String, size: Int, color: Color = Color.Unspecified, modifier: Modifier = Modifier) = Text(s, modifier, style = bodyStyle(size, true, color).copy(lineHeight = (size * 1.2f).sp, letterSpacing = if (LocalBn.current) 0.sp else (-size * .03f).sp))
/** Slides in and fades up the first time it is shown. Stays still when the phone has animations off. */
@Composable fun Modifier.rise(order: Int = 0): Modifier {
    val a = remember { Animatable(0f) }
    LaunchedEffect(Unit) { a.animateTo(1f, tween(260, order * 50, Ease)) }
    return graphicsLayer { alpha = a.value; translationY = (1f - a.value) * 8.dp.toPx() }
}
val Ease = CubicBezierEasing(.2f, .75f, .15f, 1f)
/** The page logo on its red tile. */
@Composable fun Logo(width: Int, modifier: Modifier = Modifier) = Image(painterResource(R.drawable.logo), "Design Masters", modifier.clip(RoundedCornerShape((width / 9).dp)).background(Pop).padding((width * .14f).dp, (width * .09f).dp).width((width * .72f).dp))
@Composable fun Body(s: String, modifier: Modifier = Modifier, size: Int = 16, bold: Boolean = false, color: Color = Color.Unspecified) = Text(s, modifier, style = bodyStyle(size, bold, color))

@Composable fun Big(text: String, modifier: Modifier = Modifier, fill: Color? = Pop, ink: Color = On, edge: Color? = null, enabled: Boolean = true, onClick: () -> Unit) =
    Button(onClick, modifier.heightIn(min = 54.dp), enabled, Pill, ButtonDefaults.buttonColors(fill ?: Color.Transparent, ink), elevation = null, border = edge?.let { BorderStroke(1.5.dp, it) }, contentPadding = PaddingValues(horizontal = 18.dp, vertical = 12.dp)) {
        Text(text, style = bodyStyle(16, true))
    }

fun share(c: Context, text: String) = c.startActivity(Intent.createChooser(Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, text), null))
fun go(c: Context, url: String) {
    try { c.startActivity(Intent(if (url.startsWith("mailto:")) Intent.ACTION_SENDTO else if (url.startsWith("tel:")) Intent.ACTION_DIAL else Intent.ACTION_VIEW, url.toUri())) }
    catch (_: ActivityNotFoundException) { Toast.makeText(c, url.substringAfter(':'), Toast.LENGTH_LONG).show() }
}

/** Photos that ship with the app. Anything else is a photo from the admin panel. */
fun picture(n: String) = when (n.removePrefix("/img/").substringBefore('.')) {
    "mask" -> R.drawable.mask; "shampoo" -> R.drawable.shampoo; "serum" -> R.drawable.serum; "bottle-before" -> R.drawable.bottle_before; "bottle-after" -> R.drawable.bottle_after
    "coat-before" -> R.drawable.coat_before; "coat-after" -> R.drawable.coat_after; "knit-before" -> R.drawable.knit_before; "knit-after" -> R.drawable.knit_after
    "saree-before" -> R.drawable.saree_before; "saree-after" -> R.drawable.saree_after; "biryani-before" -> R.drawable.biryani_before; "biryani-after" -> R.drawable.biryani_after; "jute-before" -> R.drawable.jute_before; "jute-after" -> R.drawable.jute_after; "w-tin" -> R.drawable.w_tin; "w-eid" -> R.drawable.w_eid; "w-pickle" -> R.drawable.w_pickle; "w-perfume" -> R.drawable.w_perfume
    "w-glow" -> R.drawable.w_glow; "w-reel" -> R.drawable.w_reel; "w-burger" -> R.drawable.w_burger; "w-coffee" -> R.drawable.w_coffee; "w-dash" -> R.drawable.w_dash; "w-bakery" -> R.drawable.w_bakery; "w-card" -> R.drawable.w_card; "w-sneaker" -> R.drawable.w_sneaker; "w-web" -> R.drawable.w_web; "w-honey" -> R.drawable.w_honey; "w-fashion" -> R.drawable.w_fashion; "w-wedding" -> R.drawable.w_wedding; "w-shoot" -> R.drawable.w_shoot; "w-grow" -> R.drawable.w_grow; "w-page" -> R.drawable.w_page; "w-logos" -> R.drawable.w_logos; "w-seo" -> R.drawable.w_seo; "w-plan" -> R.drawable.w_plan; "w-profile" -> R.drawable.w_profile; "w-film" -> R.drawable.w_film
    "invite" -> R.drawable.iv_nodi; "invite-en" -> R.drawable.iv_nodi_en; else -> null
}

/** Invitation designs that ship with the app, with the names in the chosen language. */
fun designs(bn: Boolean) = if (bn) listOf(R.drawable.iv_nodi, R.drawable.iv_jamdani, R.drawable.iv_moyur, R.drawable.iv_jonmodin, R.drawable.iv_mehedi, R.drawable.iv_rickshaw, R.drawable.iv_cartoon, R.drawable.iv_fita) else listOf(R.drawable.iv_nodi_en, R.drawable.iv_jamdani_en, R.drawable.iv_moyur_en, R.drawable.iv_jonmodin_en, R.drawable.iv_mehedi_en, R.drawable.iv_rickshaw_en, R.drawable.iv_cartoon_en, R.drawable.iv_fita_en)
/** Shows a bundled photo at once, or downloads one from the website and keeps it on the phone. */
@Composable fun Pic(path: String, what: String?, modifier: Modifier = Modifier, scale: ContentScale = ContentScale.Crop, align: Alignment = Alignment.Center) {
    val own = picture(path)
    if (own != null) { Image(painterResource(own), what, modifier, align, scale); return }
    val c = LocalContext.current
    val bmp by produceState<ImageBitmap?>(null, path) {
        value = withContext(Dispatchers.IO) {
            runCatching {
                val f = java.io.File(c.cacheDir, "p" + path.substringAfterLast('/'))
                if (!f.exists()) { val t = java.io.File(c.cacheDir, f.name + ".part"); t.writeBytes(Api.photo(path)); t.renameTo(f) }
                BitmapFactory.decodeFile(f.path)?.asImageBitmap()
            }.getOrNull()
        }
    }
    val b = bmp
    if (b != null) Image(b, what, modifier, align, scale) else Box(modifier.background(Mist))
}

/** Before and after. Drag sideways, or change it as a slider with a screen reader. */
@Composable fun Wipe(before: String, after: String, what: String, modifier: Modifier = Modifier, fit: Boolean = false) {
    val x = remember { Animatable(.2f) }
    var held by remember { mutableStateOf<Float?>(null) }
    var w by remember { mutableIntStateOf(1) }
    LaunchedEffect(Unit) { x.animateTo(.9f, tween(1400, 400)); x.animateTo(.62f, tween(800)) }
    val at = { held ?: x.value }
    Box(modifier.clipToBounds().background(Color.White).onSizeChanged { w = it.width.coerceAtLeast(1) }
        .pointerInput(Unit) { detectHorizontalDragGestures(onDragStart = { held = (it.x / w).coerceIn(0f, 1f) }) { c, _ -> c.consume(); held = (c.position.x / w).coerceIn(0f, 1f) } }
        .semantics(mergeDescendants = true) {
            contentDescription = what; progressBarRangeInfo = ProgressBarRangeInfo(at(), 0f..1f)
            setProgress { held = it.coerceIn(0f, 1f); true }
        }) {
        Pic(before, null, Modifier.fillMaxSize().padding(if (fit) 14.dp else 0.dp), if (fit) ContentScale.Fit else ContentScale.Crop)
        Pic(after, null, Modifier.fillMaxSize().drawWithContent { clipRect(right = size.width * at()) { this@drawWithContent.drawContent() } }, align = Alignment.TopCenter)
        Canvas(Modifier.fillMaxSize()) {
            val p = size.width * at(); val c = Offset(p, size.height / 2); val r = 21.dp.toPx(); val a = 5.dp.toPx(); val s = 2.dp.toPx()
            drawLine(Pop, Offset(p, 0f), Offset(p, size.height), s * 1.3f); drawCircle(Pop, r, c)
            for (d in listOf(-1, 1)) { val tip = c + Offset(d * 11.dp.toPx(), 0f); for (v in listOf(-1, 1)) drawLine(On, tip, tip + Offset(-d * a, v * a), s * 1.2f, StrokeCap.Round) }
        }
        Tagged(t("After", "পরে"), Pop, On, Modifier.align(Alignment.BottomStart)); Tagged(t("Before", "আগে"), Bg, Ink, Modifier.align(Alignment.BottomEnd))
    }
}
@Composable private fun Tagged(s: String, bg: Color, ink: Color, m: Modifier) = Body(s, m.padding(10.dp).clip(Pill).background(bg).padding(horizontal = 10.dp, vertical = 3.dp), 13, true, ink)

@Composable fun Dot(on: Boolean) = Box(Modifier.size(14.dp).clip(CircleShape).background(if (on) Pop else Line))
