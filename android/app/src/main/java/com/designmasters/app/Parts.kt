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

val Brand = Color(0xFF0F4A35); val Pop = Color(0xFFF2E16B); val Bad = Color(0xFFB42318); val Deep = Color(0xFF0A6B47); val Night = Color(0xFF07211A); val Mist = Color(0xFFF1F5F0)
val Ink = Color(0xFF0D1F18); val Soft = Color(0xFF4C6158); val Line = Color(0xFFD7E1D9); val Pale = Color(0xFFCFE0D5)
private val Bodoni = FontFamily(Font(R.font.bodoni)); private val Tiro = FontFamily(Font(R.font.tiro))
private val Hanken = FontFamily(Font(R.font.hanken), Font(R.font.hanken_bold, FontWeight.SemiBold)); private val Hind = FontFamily(Font(R.font.hind), Font(R.font.hind_bold, FontWeight.SemiBold))
val Sq = RoundedCornerShape(3.dp)

val LocalBn = staticCompositionLocalOf { false }
@Composable fun t(en: String, bn: String) = if (LocalBn.current) bn else en

@Composable fun Look(bn: Boolean, body: @Composable () -> Unit) = CompositionLocalProvider(LocalBn provides bn) {
    MaterialTheme(colorScheme = lightColorScheme(primary = Brand, onPrimary = Color.White, background = Color.White, surface = Color.White, onSurface = Ink, onBackground = Ink, error = Deep, outline = Color(0xFFB9C8BF), surfaceContainer = Color.White, secondaryContainer = Color(0xFFFBDAD7), onSecondaryContainer = Deep, onSurfaceVariant = Soft)) {
        CompositionLocalProvider(LocalTextStyle provides bodyStyle(), content = body)
    }
}
@Composable fun bodyStyle(size: Int = 16, bold: Boolean = false, color: Color = Color.Unspecified) =
    TextStyle(fontFamily = if (LocalBn.current) Hind else Hanken, fontSize = size.sp, lineHeight = (size * 1.5).sp, fontWeight = if (bold) FontWeight.SemiBold else FontWeight.Normal, color = color)
@Composable fun Title(s: String, size: Int = 32, color: Color = Color.Unspecified, modifier: Modifier = Modifier) {
    val bn = LocalBn.current; val z = if (bn) size * .84f else size.toFloat()
    Text(s, modifier.semantics { heading() }, color = color, style = TextStyle(fontFamily = if (bn) Tiro else Bodoni, fontSize = z.sp, lineHeight = (z * if (bn) 1.35f else 1.1f).sp))
}
/** Prices and numbers use the plain text face, so a 1 never looks like a letter I. */
@Composable fun Num(s: String, size: Int, color: Color = Color.Unspecified, modifier: Modifier = Modifier) = Text(s, modifier, style = bodyStyle(size, true, color).copy(lineHeight = (size * 1.2f).sp, letterSpacing = if (LocalBn.current) 0.sp else (-size * .03f).sp))
/** Slides in and fades up the first time it is shown. Stays still when the phone has animations off. */
@Composable fun Modifier.rise(order: Int = 0): Modifier {
    val a = remember { Animatable(0f) }
    LaunchedEffect(Unit) { a.animateTo(1f, tween(750, order * 90, Ease)) }
    return graphicsLayer { alpha = a.value; translationY = (1f - a.value) * 36.dp.toPx() }
}
val Ease = CubicBezierEasing(.2f, .75f, .15f, 1f)
/** Opens a picture from top to bottom, like a curtain. */
@Composable fun Modifier.unveil(order: Int = 0): Modifier {
    val a = remember { Animatable(0f) }
    LaunchedEffect(Unit) { a.animateTo(1f, tween(1000, order * 120, Ease)) }
    return drawWithContent { clipRect(bottom = size.height * a.value) { this@drawWithContent.drawContent() } }
}
@Composable fun Body(s: String, modifier: Modifier = Modifier, size: Int = 16, bold: Boolean = false, color: Color = Color.Unspecified) = Text(s, modifier, style = bodyStyle(size, bold, color))

@Composable fun Big(text: String, modifier: Modifier = Modifier, fill: Color? = Brand, ink: Color = Color.White, edge: Color? = null, enabled: Boolean = true, onClick: () -> Unit) =
    Button(onClick, modifier.heightIn(min = 54.dp), enabled, Sq, ButtonDefaults.buttonColors(fill ?: Color.Transparent, ink), elevation = null, border = edge?.let { BorderStroke(1.5.dp, it) }, contentPadding = PaddingValues(horizontal = 18.dp, vertical = 12.dp)) {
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
    "coat-before" -> R.drawable.coat_before; "coat-after" -> R.drawable.coat_after; "knit-before" -> R.drawable.knit_before; "knit-after" -> R.drawable.knit_after; else -> null
}

/** The 3D object that stands for a service, the same one as on the website. */
fun thing(id: String) = when (id) {
    "product" -> R.drawable.sv_product; "model" -> R.drawable.sv_model; "social" -> R.drawable.sv_social; "video" -> R.drawable.sv_video; "aivideo" -> R.drawable.sv_aivideo; "invite" -> R.drawable.sv_invite; "growth" -> R.drawable.sv_growth; "ads" -> R.drawable.sv_ads
    "seo" -> R.drawable.sv_seo; "content" -> R.drawable.sv_content; "web" -> R.drawable.sv_web; "shoot" -> R.drawable.sv_shoot; "software" -> R.drawable.sv_software; "wedding" -> R.drawable.sv_wedding; else -> R.drawable.sv_brand
}
/** Invitation designs that ship with the app, with the names in the chosen language. */
fun designs(bn: Boolean) = if (bn) listOf(R.drawable.iv_nodi, R.drawable.iv_jamdani, R.drawable.iv_moyur, R.drawable.iv_jonmodin, R.drawable.iv_mehedi, R.drawable.iv_rickshaw, R.drawable.iv_cartoon, R.drawable.iv_fita) else listOf(R.drawable.iv_nodi_en, R.drawable.iv_jamdani_en, R.drawable.iv_moyur_en, R.drawable.iv_jonmodin_en, R.drawable.iv_mehedi_en, R.drawable.iv_rickshaw_en, R.drawable.iv_cartoon_en, R.drawable.iv_fita_en)
/** Leans slowly in space, as if it hung on a thread. */
@Composable fun Modifier.sway(seed: Int): Modifier {
    val a by rememberInfiniteTransition(label = "sway").animateFloat(-1f, 1f, infiniteRepeatable(tween(2600 + seed % 5 * 340, easing = FastOutSlowInEasing), RepeatMode.Reverse), label = "lean")
    return graphicsLayer { rotationY = a * 24f; rotationX = -a * 7f; translationY = a * 5f; cameraDistance = 14f * density }
}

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

/** Two slow folds of light in the red, like silk. */
@Composable fun Modifier.silk(): Modifier {
    val a by rememberInfiniteTransition(label = "silk").animateFloat(0f, 1f, infiniteRepeatable(tween(15000, easing = FastOutSlowInEasing), RepeatMode.Reverse), label = "fold")
    return drawBehind {
        drawRect(Brand)
        val w = size.width; val h = size.height
        drawRect(Brush.radialGradient(listOf(Color(0x802B8A63), Color.Transparent), Offset(w * (.1f + .55f * a), h * (.15f + .3f * a)), w * .95f))
        drawRect(Brush.radialGradient(listOf(Color(0xB3052619), Color.Transparent), Offset(w * (1f - .5f * a), h * (.95f - .35f * a)), w * .9f))
    }
}
/** A band of light that crosses now and then. */
@Composable fun Modifier.glint(): Modifier {
    val a by rememberInfiniteTransition(label = "glint").animateFloat(-.6f, 4f, infiniteRepeatable(tween(6500, easing = LinearEasing)), label = "band")
    return drawWithContent { drawContent(); val x = size.width * a; drawRect(Brush.linearGradient(listOf(Color.Transparent, Color(0x38FFFFFF), Color.Transparent), Offset(x, 0f), Offset(x + size.width * .4f, size.height * .5f))) }
}

/** Before and after. Drag sideways, or change it as a slider with a screen reader. */
@Composable fun Wipe(before: String, after: String, what: String, modifier: Modifier = Modifier, fit: Boolean = false) {
    val x = remember { Animatable(.92f) }
    var held by remember { mutableStateOf<Float?>(null) }
    var w by remember { mutableIntStateOf(1) }
    LaunchedEffect(Unit) { x.animateTo(.12f, tween(1500, 500)); x.animateTo(.38f, tween(900)) }
    val at = { held ?: x.value }
    Box(modifier.clipToBounds().background(Color.White).onSizeChanged { w = it.width.coerceAtLeast(1) }
        .pointerInput(Unit) { detectHorizontalDragGestures(onDragStart = { held = (it.x / w).coerceIn(0f, 1f) }) { c, _ -> c.consume(); held = (c.position.x / w).coerceIn(0f, 1f) } }
        .semantics(mergeDescendants = true) {
            contentDescription = what; progressBarRangeInfo = ProgressBarRangeInfo(at(), 0f..1f)
            setProgress { held = it.coerceIn(0f, 1f); true }
        }) {
        Pic(before, null, Modifier.fillMaxSize().padding(if (fit) 14.dp else 0.dp), if (fit) ContentScale.Fit else ContentScale.Crop)
        Pic(after, null, Modifier.fillMaxSize().drawWithContent { clipRect(left = size.width * at()) { this@drawWithContent.drawContent() } }, align = Alignment.TopCenter)
        Canvas(Modifier.fillMaxSize()) {
            val p = size.width * at(); val c = Offset(p, size.height / 2); val r = 21.dp.toPx(); val a = 5.dp.toPx(); val s = 2.dp.toPx()
            drawLine(Color.White, Offset(p, 0f), Offset(p, size.height), s)
            drawCircle(Color.White, r + s, c); drawCircle(Brand, r, c)
            for (d in listOf(-1, 1)) { val tip = c + Offset(d * 11.dp.toPx(), 0f); for (v in listOf(-1, 1)) drawLine(Color.White, tip, tip + Offset(-d * a, v * a), s, StrokeCap.Round) }
        }
        Tagged(t("Before", "আগে"), Color.White, Ink, Modifier.align(Alignment.BottomStart)); Tagged(t("After", "পরে"), Brand, Color.White, Modifier.align(Alignment.BottomEnd))
    }
}
@Composable private fun Tagged(s: String, bg: Color, ink: Color, m: Modifier) = Body(s, m.padding(10.dp).clip(Sq).background(bg).padding(horizontal = 10.dp, vertical = 3.dp), 13, true, ink)

@Composable fun Dot(on: Boolean) = Box(Modifier.size(14.dp).clip(CircleShape).background(if (on) Brand else Line))
