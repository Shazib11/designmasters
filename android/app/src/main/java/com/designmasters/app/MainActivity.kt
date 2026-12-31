package com.designmasters.app

import android.graphics.Color as C
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.BackHandler
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.animation.AnimatedContent
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.tween
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
import androidx.compose.animation.slideInVertically
import androidx.compose.animation.togetherWith
import androidx.compose.ui.draw.drawWithContent
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.graphics.drawscope.clipRect
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.foundation.*
import androidx.compose.foundation.layout.*
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.lazy.rememberLazyListState
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.outlined.ReceiptLong
import androidx.compose.material.icons.automirrored.rounded.ArrowBack
import androidx.compose.material.icons.automirrored.rounded.KeyboardArrowRight
import androidx.compose.material.icons.outlined.*
import androidx.compose.material.icons.rounded.Check
import androidx.compose.material.icons.rounded.Star
import androidx.compose.material.icons.rounded.StarBorder
import androidx.compose.material.icons.rounded.KeyboardArrowDown
import androidx.compose.material3.*
import androidx.compose.runtime.*
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.ui.Alignment
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.graphics.drawscope.translate
import androidx.compose.ui.graphics.drawscope.rotate
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.PathMeasure
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.geometry.isSpecified
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.draw.drawBehind
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.semantics.LiveRegionMode
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.liveRegion
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardCapitalization
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.unit.dp
import androidx.core.splashscreen.SplashScreen.Companion.installSplashScreen

class MainActivity : ComponentActivity() {
    val vm: Vm by viewModels()
    override fun onCreate(savedInstanceState: Bundle?) {
        installSplashScreen()
        super.onCreate(savedInstanceState)
        light = if (vm.mood.isEmpty()) resources.configuration.uiMode and android.content.res.Configuration.UI_MODE_NIGHT_MASK != android.content.res.Configuration.UI_MODE_NIGHT_YES else vm.mood == "day"
        enableEdgeToEdge(SystemBarStyle.dark(C.TRANSPARENT), SystemBarStyle.dark(C.TRANSPARENT))
        follow(intent)
        setContent { val sys = isSystemInDarkTheme(); LaunchedEffect(vm.mood, sys) { light = if (vm.mood.isEmpty()) !sys else vm.mood == "day"; val b = if (light) SystemBarStyle.light(C.TRANSPARENT, 0x66000000) else SystemBarStyle.dark(C.TRANSPARENT); enableEdgeToEdge(b, b) }; Look(vm.bn) { Box(Modifier.fillMaxSize().background(Bg)) { Root(vm) } } }
    }
    override fun onNewIntent(intent: android.content.Intent) { super.onNewIntent(intent); follow(intent) }
    /** Opened from a notification about one order. */
    private fun follow(i: android.content.Intent?) { i?.getStringExtra("order")?.let { id -> i.removeExtra("order"); if (vm.orders.any { it.id == id }) { vm.close(); vm.guide = null; vm.tab = Tab.ORDERS; vm.watch(id) } } }
    override fun onResume() { super.onResume(); vm.wake() }
}

@Composable fun Root(vm: Vm) {
    if (vm.lang.isEmpty()) { Welcome(vm); return }
    val act = LocalContext.current as ComponentActivity
    val board = remember { Studio(act, vm, "design-maker") }; DisposableEffect(Unit) { onDispose { board.drop() } }
    BackHandler(vm.form != null || vm.track != null || vm.guide != null || vm.tab != Tab.HOME) { if (vm.form != null) vm.close() else if (vm.track != null) vm.watch(null) else if (vm.guide != null) vm.guide = null else if (vm.tab == Tab.DESIGN) board.back { vm.tab = Tab.HOME } else vm.tab = Tab.HOME }
    if (vm.form != null) { Form(vm); return }
    if (vm.track != null) { Track(vm); return }
    vm.tool?.let { p -> val s = remember(p) { Studio(act, vm, p) }; DisposableEffect(p) { onDispose { s.drop() } }; BackHandler { s.back { vm.tool = null } }
        Column(Modifier.fillMaxSize().background(Bg).systemBarsPadding().imePadding()) {
            if (!s.full) Row(Modifier.fillMaxWidth().height(54.dp), verticalAlignment = Alignment.CenterVertically) { IconButton({ s.back { vm.tool = null } }) { Icon(Icons.AutoMirrored.Rounded.ArrowBack, t("Back", "ফিরে যান"), tint = Ink) }; Title(t("Invitation cards", "দাওয়াত কার্ড"), 22, Ink) }
            s.Screen()
        }
        return }
    vm.feed.live(vm.day).firstOrNull { it.slug == vm.guide }?.let { Read(vm, it); return }
    val wide = vm.tab == Tab.DESIGN && board.full
    Scaffold(containerColor = Bg, topBar = { if (!wide) Bar(vm) }, bottomBar = {
        if (!wide) NavigationBar(containerColor = Mist) {
            listOf(Triple(Tab.HOME, Icons.Outlined.Home, t("Home", "হোম")), Triple(Tab.DESIGN, Icons.Outlined.AutoAwesome, t("Design", "ডিজাইন")), Triple(Tab.PACKS, Icons.Outlined.LocalOffer, t("Packages", "প্যাকেজ")), Triple(Tab.WORK, Icons.Outlined.PhotoLibrary, t("Work", "কাজ")), Triple(Tab.ORDERS, Icons.AutoMirrored.Outlined.ReceiptLong, t("Orders", "অর্ডার"))).forEach { (k, i, n) ->
                NavigationBarItem(vm.tab == k, { vm.tab = k }, { Icon(i, null) }, Modifier.testTag("tab_$k"), label = { Text(n, style = bodyStyle(12, true), maxLines = 1, softWrap = false) }, colors = NavigationBarItemDefaults.colors(selectedIconColor = On, selectedTextColor = Acc, indicatorColor = Pop, unselectedIconColor = Soft, unselectedTextColor = Soft))
            }
        }
    }) { p -> Box(Modifier.padding(p).consumeWindowInsets(p).fillMaxSize()) { AnimatedContent(vm.tab, transitionSpec = { fadeIn(tween(140)) togetherWith fadeOut(tween(70)) }, label = "tab") { k -> when (k) { Tab.HOME -> Home(vm); Tab.DESIGN -> board.Screen(Modifier.imePadding()); Tab.PACKS -> Packs(vm); Tab.WORK -> Work(vm); Tab.GUIDES -> Guides(vm); Tab.ORDERS -> Orders(vm) } } } }
}

@Composable private fun Bar(vm: Vm) = Row(Modifier.fillMaxWidth().background(Bg).statusBarsPadding().padding(start = 18.dp, end = 8.dp).height(60.dp), verticalAlignment = Alignment.CenterVertically) {
    Logo(66)
    Spacer(Modifier.weight(1f))
    IconButton({ vm.mood(light) }, Modifier.testTag("mood")) { Icon(if (light) Icons.Outlined.DarkMode else Icons.Outlined.LightMode, t("Switch between daylight and dark", "দিনের বা রাতের রং বদলান"), tint = Ink) }
    TextButton({ vm.choose(if (vm.bn) "en" else "bn") }, Modifier.testTag("lang")) { Body(if (vm.bn) "English, $" else "বাংলা, ৳", bold = true, color = Ink) }
}

@Composable private fun Welcome(vm: Vm) = Column(Modifier.fillMaxSize().background(Bg).verticalScroll(rememberScrollState()).safeDrawingPadding().padding(26.dp), verticalArrangement = Arrangement.SpaceBetween) {
    Box(Modifier.padding(vertical = 60.dp)) { Logo(200) }
    Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
        Title("Images, video and ads that sell.", 40, Ink, Modifier.padding(bottom = 20.dp))
        Big("English, prices in US dollars", Modifier.fillMaxWidth().testTag("pick_en"), Pop, On) { vm.choose("en") }
        CompositionLocalProvider(LocalBn provides true) { Big("বাংলা, দাম টাকায়", Modifier.fillMaxWidth().testTag("pick_bn"), null, Ink, Edge) { vm.choose("bn") } }
    }
}

@Composable private fun Home(vm: Vm) {
    val c = LocalContext.current; val k = vm.content; val bn = vm.bn
    LazyColumn(Modifier.testTag("home")) {
        item {
            Box {
                Image(painterResource(if (light) R.drawable.hero_light else R.drawable.hero), null, Modifier.fillMaxWidth().aspectRatio(.92f).drawWithContent { drawContent(); drawRect(Brush.verticalGradient(listOf(Color.Transparent, Bg), size.height * .56f, size.height * .86f)) }, contentScale = ContentScale.Crop)
                Column(Modifier.padding(20.dp, 0.dp, 20.dp, 8.dp)) {
                    Spacer(Modifier.fillMaxWidth().aspectRatio(1.22f))
                    Title(k.title.get(bn).ifEmpty { t("Images, video and ads that sell.", "ছবি, ভিডিও আর বিজ্ঞাপন, যা বিক্রি বাড়ায়") }, 38)
                    Body(k.text.get(bn).ifEmpty { t("Send a plain photo of what you sell. Get back clean listing images and realistic model shots.", "মোবাইলে তোলা একটি ছবি পাঠান, মডেলসহ বিজ্ঞাপনের ছবি নিন।") }, Modifier.padding(top = 10.dp, bottom = 20.dp), 17, color = Soft)
                    if (k.sample) Big(t("Try one photo free", "একটি ছবি ফ্রি এডিট করান"), Modifier.fillMaxWidth().testTag("sample")) { vm.open("sample") }
                    Big(t("See packages", "প্যাকেজ দেখুন"), Modifier.padding(top = 10.dp).fillMaxWidth(), null, Ink, Edge) { vm.tab = Tab.PACKS }
                }
            }
        }
        item { Row(Modifier.padding(18.dp, 20.dp, 18.dp, 0.dp).height(IntrinsicSize.Max), Arrangement.spacedBy(12.dp)) {
            Make(listOf(R.drawable.ad2, R.drawable.ad1, R.drawable.ad3), 1f, t("Photo design", "ফটো ডিজাইন"), t("Add your photo, get an ad", "ছবি দিন, বিজ্ঞাপন নিন"), Modifier.weight(1f).testTag("make_ad")) { vm.tab = Tab.DESIGN }
            Make(designs(bn).take(3), .5625f, t("Invitation card", "দাওয়াত কার্ড"), t("Card, video and web link", "কার্ড, ভিডিও আর লিংক"), Modifier.weight(1f).testTag("make_iv")) { vm.tool = "invitation-maker" }
        } }
        k.offer?.let { o -> item {
            Row(Modifier.padding(18.dp, 14.dp, 18.dp, 0.dp).fillMaxWidth().clip(Sq).background(Pop).clickable { vm.code = o.code; vm.tab = Tab.PACKS }.padding(22.dp, 14.dp).testTag("offer"), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) { Body(o.text.get(bn).ifEmpty { t("${o.pct}% off with code ${o.code}", "${o.code} কোডে ${bnNum("${o.pct}")}% ছাড়") }, bold = true, color = On); if (o.ends.isNotEmpty()) Body(t("until ${niceDate(o.ends, false)}", "${niceDate(o.ends, true)} পর্যন্ত"), size = 14, color = On) }
                Icon(Icons.AutoMirrored.Rounded.KeyboardArrowRight, null, tint = On)
            }
        } }
        vm.feed.tip(vm.day)?.let { tip -> item {
            Column(Modifier.padding(18.dp, 22.dp, 18.dp, 0.dp).fillMaxWidth().clip(Sq).background(Mist).padding(20.dp).testTag("tip")) {
                Body(t("Tip of the day", "আজকের টিপস"), bold = true, color = Acc); Body(tip.get(bn), Modifier.padding(top = 4.dp), 17)
            }
        } }
        item { Title(t("What do you need?", "আপনার কী লাগবে?"), modifier = Modifier.padding(22.dp, 38.dp, 22.dp, 12.dp)) }
        // The picture of a service is the first piece of work shown for it, the same as on the website.
        val (seen, plain) = k.shown(bn).partition { vm.cover(it.id) != null }
        items(seen.chunked(2) + plain.chunked(2), { it.first().id }) { two ->
            Row(Modifier.fillMaxWidth().padding(18.dp, 7.dp).height(IntrinsicSize.Max), horizontalArrangement = Arrangement.spacedBy(12.dp)) {
                two.forEach { s -> val pic = vm.cover(s.id)
                    Column(Modifier.weight(1f).fillMaxHeight().clip(Sq).background(Mist).clickable { vm.service = s.id; vm.tab = Tab.PACKS }.testTag("svc_${s.id}")) {
                        if (pic != null) Pic(pic, null, Modifier.fillMaxWidth().aspectRatio(1f), align = if (s.id == "model" || s.id == "invite") Alignment.TopCenter else Alignment.Center)
                        Column(Modifier.weight(1f).padding(14.dp, 11.dp, 14.dp, 13.dp)) {
                            Body(s.name.get(bn), Modifier.weight(1f), 17, true)
                            val low = s.from(bn)
                            Body(if (low == null) t("Get a quote", "দাম জেনে নিন") else if (s.id == "ads") "প্রতি ডলার $low" else if (s.packs.isEmpty() && s.rates.size == 1) low else t("From $low", "$low থেকে"), Modifier.padding(top = 2.dp), 15, color = Acc)
                        }
                    }
                }
                if (two.size == 1) Spacer(Modifier.weight(1f))
            }
        }
        val fresh = vm.feed.posts.take(8)
        if (fresh.isNotEmpty()) item {
            Title(t("Fresh from our page", "আমাদের পেজ থেকে নতুন"), modifier = Modifier.padding(22.dp, 38.dp, 22.dp, 14.dp))
            androidx.compose.foundation.lazy.LazyRow(contentPadding = PaddingValues(horizontal = 18.dp), horizontalArrangement = Arrangement.spacedBy(12.dp)) { items(fresh, { it.id }) { p ->
                Column(Modifier.width(250.dp).clip(Sq).background(Mist).clickable(enabled = p.link.isNotEmpty()) { go(c, p.link) }) {
                    if (p.img.isNotEmpty()) Pic(p.img, null, Modifier.fillMaxWidth().aspectRatio(1f))
                    Column(Modifier.padding(16.dp)) { Body(niceDate(today(p.time), bn), size = 13, color = Soft); Title(p.title.get(bn), 21); Text(p.text.get(bn), Modifier.padding(top = 4.dp), style = bodyStyle(15, color = Soft), maxLines = 3, overflow = TextOverflow.Ellipsis) }
                }
            } }
        }
        item { Steps() }
        item {
            Column(Modifier.padding(18.dp, 34.dp, 18.dp, 0.dp).clip(Sq).background(Mist)) {
                Image(painterResource(R.drawable.shazib), t("Shazib, founder of Design Masters", "Shazib, Design Masters-এর প্রতিষ্ঠাতা"), Modifier.fillMaxWidth().aspectRatio(1.15f), contentScale = ContentScale.Crop, alignment = Alignment.TopCenter)
                Column(Modifier.padding(22.dp, 28.dp)) {
                    Title(t("You work with Shazib directly", "সরাসরি Shazib-এর সাথে কাজ করুন"), 27)
                    Body(t("The person who answers your message is the person who edits your photos.", "যিনি আপনার মেসেজের উত্তর দেন, তিনিই আপনার ছবি এডিট করেন।"), Modifier.padding(top = 10.dp), color = Soft)
                }
            }
        }
        val g = vm.feed.live(vm.day).take(3)
        if (g.isNotEmpty()) item { Title(t("Guides", "গাইড"), modifier = Modifier.padding(22.dp, 38.dp, 22.dp, 6.dp)) }
        items(g, { "g" + it.slug }) { GuideRow(vm, it) }
        if (g.isNotEmpty()) item { Big(t("All guides", "সব গাইড"), Modifier.padding(22.dp, 8.dp).fillMaxWidth(), null, Ink, Edge) { vm.tab = Tab.GUIDES } }
        item { Reach(vm) }
        item { Foot(vm) }
    }
}
/** A tool the customer uses alone, with three of its designs on top. */
@Composable private fun Make(pics: List<Int>, shape: Float, name: String, line: String, modifier: Modifier, f: () -> Unit) = Column(modifier.fillMaxHeight().clip(Sq).background(Mist).clickable(role = Role.Button, onClick = f)) {
    Box(Modifier.fillMaxWidth().height(150.dp).background(Pop), Alignment.Center) { pics.forEachIndexed { i, d -> val k = listOf(-1, 1, 0)[i]
        Image(painterResource(d), null, Modifier.height(if (shape < 1f) 124.dp else 92.dp).aspectRatio(shape).graphicsLayer { translationX = k * (if (shape < 1f) 42 else 34).dp.toPx(); translationY = kotlin.math.abs(k) * 6.dp.toPx(); rotationZ = k * 9f }.clip(RoundedCornerShape(9.dp)), contentScale = ContentScale.Crop)
    } }
    Column(Modifier.padding(14.dp, 11.dp, 14.dp, 14.dp)) { Body(name, size = 18, bold = true); Body(line, size = 14, color = Soft) }
}
@Composable private fun Reach(vm: Vm) {
    val c = LocalContext.current; val k = vm.content.contact
    Column(Modifier.padding(22.dp, 36.dp)) {
        Title(t("Talk to us", "যোগাযোগ করুন")); Spacer(Modifier.height(10.dp))
        Way(Icons.Outlined.Chat, "WhatsApp", k.phone) { go(c, waLink(k.whatsapp, "Hello Design Masters!")) }
        if (k.messenger.isNotEmpty()) Way(Icons.Outlined.Forum, "Messenger", "Design Masters") { go(c, k.messenger) }
        Way(Icons.Outlined.Call, t("Call", "কল করুন"), k.phone) { go(c, "tel:" + k.phone.filter { it.isDigit() || it == '+' }) }
        Way(Icons.Outlined.MailOutline, t("Email", "ইমেইল"), k.email) { go(c, "mailto:" + k.email) }
    }
}
@Composable private fun Foot(vm: Vm) {
    val c = LocalContext.current; val k = vm.content.contact
    Column(Modifier.fillMaxWidth().testTag("foot").padding(22.dp, 40.dp, 22.dp, 28.dp)) {
        Logo(130)
        Body(t("Photos, video, design, ads and websites for online stores and brands.", "অনলাইন শপ ও ব্র্যান্ডের জন্য ছবি, ভিডিও, ডিজাইন, বিজ্ঞাপন ও ওয়েবসাইট।"), Modifier.padding(top = 18.dp, bottom = 14.dp), color = Soft)
        listOf("Facebook" to k.facebook, t("Upwork profile", "Upwork প্রোফাইল") to k.upwork, t("Privacy policy", "প্রাইভেসি পলিসি") to BuildConfig.SITE + "/privacy").filter { it.second.isNotEmpty() }.forEach { (n, u) ->
            Row(Modifier.fillMaxWidth().clickable(role = Role.Button) { go(c, u) }.padding(vertical = 13.dp), verticalAlignment = Alignment.CenterVertically) { Body(n, Modifier.weight(1f), bold = true, color = Ink); Icon(Icons.AutoMirrored.Rounded.KeyboardArrowRight, null, tint = Soft) }
        }
        HorizontalDivider(Modifier.padding(vertical = 14.dp), color = Line)
        Body(t("© 2026 Design Masters. Gulshan 2, Dhaka", "© 2026 Design Masters। গুলশান 2, ঢাকা"), size = 14, color = Soft)
    }
}
@Composable private fun Way(i: ImageVector, a: String, b: String, f: () -> Unit) = Row(Modifier.fillMaxWidth().clickable(role = Role.Button, onClick = f).padding(vertical = 14.dp), verticalAlignment = Alignment.CenterVertically) {
    Icon(i, null, tint = Acc); Column(Modifier.padding(start = 16.dp)) { Body(a, bold = true); Body(b, size = 15, color = Soft) }
}

@Composable private fun Packs(vm: Vm) {
    val bn = vm.bn; val all = vm.content.shown(bn); val s = all.firstOrNull { it.id == vm.service } ?: all.first(); val list = rememberLazyListState()
    LaunchedEffect(s.id) { list.scrollToItem(0) }
    Column(Modifier.fillMaxSize()) {
        Row(Modifier.fillMaxWidth().horizontalScroll(rememberScrollState()).padding(16.dp, 10.dp), Arrangement.spacedBy(8.dp)) {
            all.forEach { x -> val on = x.id == s.id
                Box(Modifier.clip(Pill).background(if (on) Ink else Bg).border(1.5.dp, if (on) Ink else Line, Pill).selectableTab(on) { vm.service = x.id }.testTag("chip_${x.id}").heightIn(min = 48.dp).padding(horizontal = 16.dp), Alignment.Center) { Body(x.name.get(bn), bold = true, color = if (on) Bg else Ink) }
            }
        }
        LazyColumn(Modifier.testTag("packs"), list, PaddingValues(16.dp, 20.dp, 16.dp, 30.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            item { Row(verticalAlignment = Alignment.CenterVertically) { Column(Modifier.weight(1f)) { Title(s.name.get(bn), 32); Body(s.line.get(bn), Modifier.padding(top = 6.dp), color = Soft) }; vm.cover(s.id)?.let { Pic(it, null, Modifier.padding(start = 14.dp).size(96.dp).clip(Sq)) } } }
            if (s.id == "invite") item { androidx.compose.foundation.lazy.LazyRow(Modifier.testTag("designs"), horizontalArrangement = Arrangement.spacedBy(12.dp)) { items(designs(bn)) { d -> Image(painterResource(d), null, Modifier.width(148.dp).aspectRatio(.5625f).clip(RoundedCornerShape(12.dp))) } } }
            if (s.link.isNotEmpty()) item { val c = LocalContext.current; Big(if (s.id == "invite") t("Make one yourself, free", "নিজে ফ্রিতে বানান") else t("Try it yourself", "নিজে দেখে নিন"), Modifier.fillMaxWidth()) { if (s.id == "invite") vm.tool = "invitation-maker" else go(c, s.link) } }
            items(s.packs, { it.id }) { p -> val ink = if (p.top) On else Ink; val dim = if (p.top) On else Soft
                Column(Modifier.fillMaxWidth().clip(Sq).background(if (p.top) Pop else Mist).padding(22.dp)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Title(p.name.get(bn), 27, ink, Modifier.weight(1f))
                        if (p.top) Body(t("Recommended", "আমাদের পরামর্শ"), Modifier.clip(Pill).background(On).padding(11.dp, 3.dp), 13, true, Wine)
                    }
                    Body(p.qty.get(bn), color = dim)
                    Row(Modifier.padding(top = 14.dp), verticalAlignment = Alignment.Bottom) { Num(p.price(bn), 44, ink); if (s.monthly) Body(t(" / month", " / মাস"), Modifier.padding(bottom = 7.dp), color = ink) }
                    Body(if (s.monthly) t("Renews only if you ask", "পরের মাস শুধু আপনি চাইলে") else t("Delivered in ${p.days} days", "${bnNum(p.days.toString())} দিনে ডেলিভারি"), size = 15, color = dim)
                    HorizontalDivider(Modifier.padding(vertical = 16.dp), color = if (p.top) Color(0x59FFFFFF) else Line)
                    p.items(bn).forEach { Row(Modifier.padding(bottom = 8.dp)) { Icon(Icons.Rounded.Check, null, Modifier.padding(top = 3.dp).size(18.dp), if (p.top) On else Acc); Body(it, Modifier.padding(start = 10.dp), color = ink) } }
                    Big(t("Choose this package", "এই প্যাকেজ নিন"), Modifier.fillMaxWidth().padding(top = 12.dp).testTag("take_${p.id}"), if (p.top) On else Ink, if (p.top) Wine else Bg) { vm.open(p.id) }
                }
            }
            items(s.rates.mapNotNull { id -> vm.content.single(bn).firstOrNull { it.id == id } }, { "s" + it.id }) { r -> Column(Modifier.fillMaxWidth().clip(Sq).background(Mist).padding(22.dp)) {
                Title(r.name.get(bn), 22); Num(vm.price(r.id), 36, modifier = Modifier.padding(top = 8.dp)); Body(r.unit.get(bn), size = 15, color = Soft)
                Big(t("Order", "অর্ডার"), Modifier.fillMaxWidth().padding(top = 14.dp), if (s.packs.isEmpty()) Pop else Ink, if (s.packs.isEmpty()) On else Bg) { vm.open(r.id) }
            } }
            if (s.packs.isEmpty() && s.rates.isEmpty()) item { Column(Modifier.fillMaxWidth().clip(Sq).background(Mist).padding(22.dp)) {
                Title(t("This one is priced for you", "আপনার কাজ দেখে দাম জানাব"), 27); Body(t("Tell us what you need in a few lines. We reply with a fixed price and a date.", "কী লাগবে কয়েক লাইনে লিখুন। নির্দিষ্ট দাম ও তারিখ জানিয়ে দেব।"), Modifier.padding(top = 8.dp, bottom = 16.dp), color = Soft)
                Big(t("Ask for a price", "দাম জানতে চাই"), Modifier.fillMaxWidth()) { vm.open("custom", s.name.get(bn)) }
            } }
            item { Title(t("Need just one thing?", "শুধু একটি কাজ লাগবে?"), 28, modifier = Modifier.padding(top = 18.dp)) }
            items(vm.content.single(bn), { it.id }) { r -> Row(Modifier.fillMaxWidth().clip(Sq).background(Mist).clickable { vm.open(r.id) }.padding(18.dp, 14.dp), verticalAlignment = Alignment.CenterVertically) {
                Column(Modifier.weight(1f)) { Body(r.name.get(bn), bold = true); Body(r.unit.get(bn), size = 14, color = Soft) }; Num(vm.price(r.id), 22, modifier = Modifier.padding(start = 12.dp))
            } }
            item { Big(t("Something else? Get a quote", "অন্য কিছু লাগবে? দাম জানুন"), Modifier.fillMaxWidth(), null, Ink, Edge) { vm.open("custom") } }
        }
    }
}
private fun Modifier.selectableTab(on: Boolean, f: () -> Unit) = this.then(Modifier.clickable(role = Role.Tab, onClick = f).semantics { this[androidx.compose.ui.semantics.SemanticsProperties.Selected] = on })

@Composable private fun Work(vm: Vm) {
    val bn = vm.bn; val pairs = vm.feed.works.filter { it.before.isNotEmpty() }; val single = vm.feed.works.filter { it.before.isEmpty() }
    LazyColumn(Modifier.testTag("work"), contentPadding = PaddingValues(18.dp, 24.dp, 18.dp, 34.dp), verticalArrangement = Arrangement.spacedBy(14.dp)) {
        item { Title(t("See the work before you order", "অর্ডারের আগে কাজ দেখুন"), 32); Body(t("Drag the red line to compare.", "লাল দাগটি টেনে আগের ও পরের ছবি দেখুন।"), Modifier.padding(top = 6.dp, bottom = 6.dp), color = Soft) }
        pairs.firstOrNull()?.let { w -> item { Wipe(w.before, w.after, w.name.get(bn), Modifier.clip(Sq).fillMaxWidth().aspectRatio(.8f)); Note(vm, w) } }
        items(pairs.drop(1).chunked(2)) { two -> Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            two.forEach { w -> Column(Modifier.weight(1f)) { Wipe(w.before, w.after, w.name.get(bn), Modifier.clip(Sq).fillMaxWidth().aspectRatio(.8f)); Note(vm, w) } }
            if (two.size == 1) Spacer(Modifier.weight(1f))
        } }
        items(single.chunked(2), { it.first().id }) { two -> Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            two.forEach { w -> Column(Modifier.weight(1f)) { Pic(w.after, w.name.get(bn), Modifier.fillMaxWidth().aspectRatio(1f).clip(Sq)); Note(vm, w) } }
            if (two.size == 1) Spacer(Modifier.weight(1f))
        } }
        if (single.any { it.demo }) item { Body(t("Pieces marked “sample design” were made for invented brands to show the style.", "“নমুনা ডিজাইন” লেখা কাজগুলো স্টাইল দেখানোর জন্য কাল্পনিক ব্র্যান্ড দিয়ে বানানো।"), size = 14, color = Soft) }
        item { Big(t("See packages", "প্যাকেজ দেখুন"), Modifier.fillMaxWidth().padding(top = 18.dp)) { vm.tab = Tab.PACKS } }
    }
}

/** How an order goes. */
@Composable private fun Steps() {
    val list = listOf(t("Choose", "বাছাই করুন") to t("Pick a package and tell us what you sell.", "একটি প্যাকেজ নিন আর জানান কী বিক্রি করেন।"), t("Send files", "ছবি পাঠান") to t("Share a Drive link, or send photos on WhatsApp as documents.", "Drive লিংক দিন, অথবা WhatsApp-এ Document হিসেবে পাঠান।"),
        t("Review", "দেখে নিন") to t("See the edited images and ask for changes.", "এডিট করা ছবি দেখুন, দরকার হলে বদলাতে বলুন।"), t("Download", "ডাউনলোড করুন") to t("Get final files, sized for your store.", "আপনার শপের মাপে ফাইল বুঝে নিন।"))
    Column(Modifier.padding(22.dp, 38.dp, 22.dp, 0.dp)) {
        Title(t("From your phone to your store", "আপনার মোবাইল থেকে আপনার শপে"), modifier = Modifier.padding(bottom = 18.dp))
        list.forEachIndexed { i, (h, b) -> Row(Modifier.padding(bottom = 18.dp)) {
            Box(Modifier.size(38.dp).clip(Pill).background(Pop), Alignment.Center) { Body("${i + 1}", bold = true, color = On) }
            Column(Modifier.padding(start = 16.dp)) { Title(h, 20); Body(b, Modifier.padding(top = 2.dp), color = Soft) }
        } }
    }
}

@Composable private fun GuideRow(vm: Vm, g: Guide) = Row(Modifier.fillMaxWidth().clickable { vm.guide = g.slug }.padding(22.dp, 12.dp).testTag("guide_${g.slug}")) {
    if (g.img.isNotEmpty()) Pic(g.img, null, Modifier.size(96.dp).clip(Sq)) else Box(Modifier.size(96.dp).clip(Sq).background(Mist), Alignment.Center) { Logo(76) }
    Column(Modifier.padding(start = 16.dp)) { Body(niceDate(g.date, vm.bn), size = 13, color = Soft); Title(g.title.get(vm.bn), 18); Text(g.desc.get(vm.bn), Modifier.padding(top = 4.dp), style = bodyStyle(15, color = Soft), maxLines = 2, overflow = TextOverflow.Ellipsis) }
}
@Composable private fun Guides(vm: Vm) = LazyColumn(Modifier.testTag("guides"), contentPadding = PaddingValues(bottom = 30.dp)) {
    item { Column(Modifier.fillMaxWidth().padding(22.dp, 26.dp, 22.dp, 30.dp)) { Title(t("Guides for better product photos", "ভালো প্রোডাক্ট ছবির গাইড"), 34, Ink); Body(t("Short, practical and free to use.", "ছোট, কাজের এবং বিনামূল্যে।"), Modifier.padding(top = 8.dp), color = Ink) }; Spacer(Modifier.height(14.dp)) }
    items(vm.feed.live(vm.day), { it.slug }) { GuideRow(vm, it) }
}
@Composable private fun Read(vm: Vm, g: Guide) {
    val c = LocalContext.current; val bn = vm.bn
    Column(Modifier.fillMaxSize().background(Bg)) {
        Row(Modifier.fillMaxWidth().background(Bg).statusBarsPadding().height(60.dp), verticalAlignment = Alignment.CenterVertically) {
            IconButton({ vm.guide = null }) { Icon(Icons.AutoMirrored.Rounded.ArrowBack, t("Back", "ফিরে যান"), tint = Ink) }
            Title(t("Guide", "গাইড"), 24, Ink, Modifier.weight(1f))
            IconButton({ share(c, "${g.title.get(bn)} ${BuildConfig.SITE}${if (bn) "/bn" else ""}/guides/${g.slug}") }) { Icon(Icons.Outlined.Share, t("Share", "শেয়ার"), tint = Ink) }
        }
        LazyColumn(Modifier.testTag("read"), contentPadding = PaddingValues(bottom = 40.dp)) {
            item { Column(Modifier.fillMaxWidth().padding(22.dp, 24.dp, 22.dp, 28.dp)) { Title(g.title.get(bn), 34, Ink, Modifier.rise()); Body(niceDate(g.date, bn), Modifier.padding(top = 10.dp), 15, color = Ink) } }
            if (g.img.isNotEmpty()) item { Pic(g.img, null, Modifier.fillMaxWidth().aspectRatio(1.5f)) }
            item { Spacer(Modifier.height(16.dp)) }
            items(blocks(g.body.get(bn))) { (k, x) -> val m = Modifier.padding(horizontal = 22.dp)
                when (k) {
                    Kind.HEAD -> Title(x, 26, modifier = m.padding(top = 22.dp, bottom = 6.dp))
                    Kind.TEXT -> Body(x, m.padding(vertical = 7.dp), 18)
                    Kind.ITEM -> Row(m.padding(vertical = 5.dp)) { Box(Modifier.padding(top = 10.dp).size(7.dp).clip(Pill).background(Pop)); Body(x, Modifier.padding(start = 16.dp), 18) }
                }
            }
            item { Column(Modifier.padding(22.dp).fillMaxWidth().clip(Sq).background(Mist).padding(22.dp)) {
                Title(t("Want this done for you?", "কাজটা আমাদের দিয়ে করাবেন?"), 26); Body(t("Send one photo and judge the quality first.", "একটি ছবি পাঠান, আগে মান দেখে নিন।"), Modifier.padding(top = 6.dp, bottom = 14.dp), color = Soft)
                Big(t("Send a photo", "ছবি পাঠান"), Modifier.fillMaxWidth()) { vm.open(if (vm.content.sample) "sample" else "custom") }
            } }
        }
    }
}
@Composable private fun Note(vm: Vm, w: Work) = Column(Modifier.padding(top = 7.dp)) { Body(w.name.get(vm.bn), size = 15, bold = true); val s = vm.content.services.firstOrNull { it.id == w.service }?.name?.get(vm.bn).orEmpty(); Body(if (w.demo) t("Sample design", "নমুনা ডিজাইন") else s, size = 13, color = Soft) }

@Composable private fun Orders(vm: Vm) {
    val c = LocalContext.current; val bn = vm.bn
    LaunchedEffect(Unit) { vm.check() }
    LazyColumn(Modifier.testTag("orders"), contentPadding = PaddingValues(20.dp, 26.dp), verticalArrangement = Arrangement.spacedBy(16.dp)) {
        item { Row(verticalAlignment = Alignment.CenterVertically) { Title(t("My orders", "আমার অর্ডার"), 34, modifier = Modifier.weight(1f)); if (vm.checking) CircularProgressIndicator(Modifier.size(24.dp), strokeWidth = 2.dp) else if (vm.orders.isNotEmpty()) IconButton({ vm.check() }) { Icon(Icons.Outlined.Refresh, t("Refresh", "রিফ্রেশ"), tint = Acc) } } }
        if (vm.orders.isEmpty()) item {
            Body(t("Orders you send from this phone show up here, with their progress and your finished files.", "এই ফোন থেকে পাঠানো অর্ডার, কাজ কতদূর হলো আর তৈরি ফাইল এখানে দেখা যাবে।"), color = Soft)
            Big(t("Choose a package", "প্যাকেজ বেছে নিন"), Modifier.fillMaxWidth().padding(top = 22.dp)) { vm.tab = Tab.PACKS }
        }
        items(vm.orders, { it.id }) { o ->
            Column(Modifier.fillMaxWidth().clip(Sq).background(Mist).padding(20.dp)) {
                Body(o.label, size = 18, bold = true); Body("${o.id}, ${o.price}", size = 15, color = Soft)
                if (o.status == "cancelled") Body(t("Cancelled", "বাতিল হয়েছে"), Modifier.padding(top = 14.dp), bold = true, color = Acc)
                else { val at = listOf("new", "confirmed", "working", "review", "delivered").indexOf(o.status).coerceAtLeast(0)
                    listOf(t("Received", "অর্ডার পেয়েছি"), t("Price and date confirmed", "দাম ও তারিখ নিশ্চিত"), t("In progress", "কাজ চলছে"), t("Ready for your review", "আপনার দেখার জন্য তৈরি"), t("Delivered", "ডেলিভারি হয়েছে")).forEachIndexed { i, s -> Row(Modifier.padding(top = 12.dp), verticalAlignment = Alignment.CenterVertically) { Dot(i <= at); Body(s, Modifier.padding(start = 12.dp), bold = i == at, color = if (i <= at) Ink else Soft) } } }
                if (o.link.isNotEmpty()) Big(t("Open my files", "আমার ফাইল খুলুন"), Modifier.fillMaxWidth().padding(top = 18.dp), null, Ink, Edge) { go(c, o.link) }
                Big(t("Messages and files", "মেসেজ ও ফাইল"), Modifier.fillMaxWidth().padding(top = 18.dp).testTag("open_${o.id}")) { vm.watch(o.id) }
                Big(t("Ask on WhatsApp", "WhatsApp-এ জিজ্ঞেস করুন"), Modifier.fillMaxWidth().padding(top = 10.dp), null, Ink, Edge) { go(c, waLink(vm.content.contact.whatsapp, if (bn) "আমার অর্ডার ${o.id} সম্পর্কে জানতে চাই।" else "Hello, I have a question about my order ${o.id}.")) }
            }
        }
    }
}

/** One order: approval, files, payment, messages and the review at the end. */
@Composable private fun Track(vm: Vm) {
    val c = LocalContext.current; val bn = vm.bn; val o = vm.orders.firstOrNull { it.id == vm.track } ?: return; val d = vm.detail
    var text by rememberSaveable { mutableStateOf("") }; var change by rememberSaveable { mutableStateOf(false) }; var ref by rememberSaveable { mutableStateOf("") }; var review by rememberSaveable { mutableStateOf("") }; var stars by rememberSaveable { mutableIntStateOf(5) }
    val ask = rememberLauncherForActivityResult(ActivityResultContracts.RequestPermission()) {}
    val pick = rememberLauncherForActivityResult(ActivityResultContracts.PickMultipleVisualMedia(10)) { if (it.isNotEmpty()) vm.attach(it) }
    LaunchedEffect(o.id) { if (android.os.Build.VERSION.SDK_INT >= 33 && o.status !in setOf("delivered", "cancelled")) ask.launch(android.Manifest.permission.POST_NOTIFICATIONS); while (true) { kotlinx.coroutines.delay(30_000); vm.load() } }
    Column(Modifier.fillMaxSize().background(Bg)) {
        Row(Modifier.fillMaxWidth().background(Bg).statusBarsPadding().height(60.dp), verticalAlignment = Alignment.CenterVertically) {
            IconButton({ vm.watch(null) }) { Icon(Icons.AutoMirrored.Rounded.ArrowBack, t("Back", "ফিরে যান"), tint = Ink) }
            Title(o.id, 24, Ink, Modifier.weight(1f))
            IconButton({ vm.load() }) { Icon(Icons.Outlined.Refresh, t("Refresh", "রিফ্রেশ"), tint = Ink) }
        }
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).imePadding().navigationBarsPadding().padding(18.dp, 22.dp).testTag("track"), verticalArrangement = Arrangement.spacedBy(14.dp)) {
            if (vm.busy.isNotEmpty()) Body(vm.busy, Modifier.semantics { liveRegion = LiveRegionMode.Polite }, bold = true, color = Bad)
            if (d == null) { if (vm.busy.isEmpty()) CircularProgressIndicator(Modifier.align(Alignment.CenterHorizontally).padding(40.dp)); return@Column }
            Title(when (d.status) { "new" -> t("Received", "অর্ডার পেয়েছি"); "confirmed" -> t("Confirmed", "নিশ্চিত হয়েছে"); "working" -> t("In progress", "কাজ চলছে"); "review" -> t("Ready for your review", "আপনার দেখার জন্য তৈরি"); "delivered" -> t("Delivered", "ডেলিভারি শেষ"); else -> t("Cancelled", "বাতিল") }, 36)
            Body(d.label, size = 18, bold = true)
            if (d.amt > 0) Panel { listOf(t("Price", "দাম") to d.amt, t("Paid", "দেওয়া হয়েছে") to d.paid, t("Left to pay", "বাকি") to d.due).forEach { (n, v) -> Row(Modifier.padding(vertical = 3.dp)) { Body(n, Modifier.weight(1f), color = Soft); Body(d.cash(v, bn), bold = true) } } }
            if (d.link.isNotEmpty()) Big(t("Download your files", "ফাইল ডাউনলোড করুন"), Modifier.fillMaxWidth()) { go(c, d.link) }
            Panel {
                Title(t("Files", "ফাইল"), 25)
                d.files.filter { !it.mine }.let { if (it.isNotEmpty()) { Body(t("From Design Masters", "Design Masters পাঠিয়েছে"), Modifier.padding(top = 8.dp), 15, true); Files(it) } }
                if (d.status == "review") {
                    Big(t("Approve", "ঠিক আছে, অনুমোদন দিলাম"), Modifier.fillMaxWidth().padding(top = 12.dp)) { vm.say("ok", "") }
                    if (!change) Big(t("Ask for changes", "কিছু বদলাতে হবে"), Modifier.fillMaxWidth().padding(top = 8.dp), null, Ink, Edge) { change = true }
                    else { Field(t("What should we change?", "কী বদলাতে হবে লিখুন"), text, 1500, "t_change", KeyboardOptions(KeyboardCapitalization.Sentences), 3) { text = it }; Big(t("Send", "পাঠান"), Modifier.fillMaxWidth().padding(top = 8.dp), enabled = text.isNotBlank()) { vm.say("change", text) { text = ""; change = false } } }
                }
                d.files.filter { it.mine }.let { if (it.isNotEmpty()) { Body(t("From you", "আপনি পাঠিয়েছেন"), Modifier.padding(top = 8.dp), 15, true); Files(it) } }
                if (d.status != "delivered" && d.status != "cancelled") Big(t("Add photos", "ছবি যোগ করুন"), Modifier.fillMaxWidth().padding(top = 12.dp), null, Ink, Edge) { pick.launch(PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)) }
            }
            if (d.payTo.isNotEmpty() && d.due > 0) Panel {
                Title(t("How to pay", "যেভাবে টাকা দেবেন"), 25)
                if (d.advance in 1..99 && d.paid == 0.0) { val m = d.cash(kotlin.math.ceil(d.amt * d.advance / 100), bn); Body(t("${d.advance}% to start: $m, the rest on delivery", "শুরুতে ${bnNum("${d.advance}")}%: $m, বাকিটা ডেলিভারির সময়"), Modifier.padding(top = 6.dp)) }
                androidx.compose.foundation.text.selection.SelectionContainer { Body(d.payTo, Modifier.padding(vertical = 10.dp), bold = true) }
                Field(t("Transaction ID or reference", "ট্রানজেকশন আইডি (TrxID)"), ref, 120, "t_pay", KeyboardOptions.Default) { ref = it }
                Big(t("I have paid", "টাকা পাঠিয়েছি"), Modifier.fillMaxWidth().padding(top = 8.dp), enabled = ref.isNotBlank()) { vm.say("pay", ref) { ref = "" } }
            }
            Panel {
                Title(t("Messages", "মেসেজ"), 25)
                if (d.messages.isEmpty()) Body(t("Ask anything about this order. We reply here and on WhatsApp.", "এই অর্ডার নিয়ে যা জানতে চান লিখুন। আমরা এখানে ও WhatsApp-এ উত্তর দিই।"), Modifier.padding(top = 6.dp), color = Soft)
                d.messages.takeLast(60).forEach { m -> Column(Modifier.fillMaxWidth().padding(top = 8.dp), horizontalAlignment = if (m.mine) Alignment.End else Alignment.Start) {
                    Column(Modifier.widthIn(max = 290.dp).clip(Sq).background(if (m.mine) Pop else Card).padding(14.dp, 10.dp)) { val ink = if (m.mine) On else Ink
                        when (m.kind) { "ok" -> t("Approved the images", "ছবি অনুমোদন দিয়েছেন"); "change" -> t("Asked for changes", "বদলাতে বলেছেন"); "pay" -> t("Payment reference", "পেমেন্টের তথ্য"); else -> "" }.let { if (it.isNotEmpty()) Body(it, bold = true, color = ink) }
                        if (m.text.isNotEmpty()) Body(m.text, color = ink)
                    }
                } }
                if (!change) { Field(t("Write a message", "মেসেজ লিখুন"), text, 1500, "t_msg", KeyboardOptions(KeyboardCapitalization.Sentences), 2) { text = it }; Big(t("Send", "পাঠান"), Modifier.fillMaxWidth().padding(top = 8.dp), enabled = text.isNotBlank()) { vm.say("msg", text) { text = "" } } }
            }
            if (d.status == "delivered" && !d.rated) Panel {
                Title(t("How did we do?", "কাজটি কেমন লাগল?"), 25)
                Row { (1..5).forEach { n -> IconButton({ stars = n }) { Icon(if (n <= stars) Icons.Rounded.Star else Icons.Rounded.StarBorder, t("$n of 5 stars", "5-এর মধ্যে ${bnNum("$n")} তারা"), Modifier.size(34.dp), Acc) } } }
                Field(t("A few words about the work", "কাজ নিয়ে দু-এক কথা লিখুন"), review, 600, "t_review", KeyboardOptions(KeyboardCapitalization.Sentences), 3) { review = it }
                Big(t("Send review", "রিভিউ পাঠান"), Modifier.fillMaxWidth().padding(top = 8.dp), enabled = review.isNotBlank()) { vm.say("review", review, stars) { review = "" } }
            }
        }
    }
}
@Composable private fun Panel(body: @Composable ColumnScope.() -> Unit) = Column(Modifier.fillMaxWidth().clip(Sq).background(Mist).padding(18.dp), content = body)
@Composable private fun Files(l: List<Att>) { val c = LocalContext.current
    l.chunked(3).forEach { r -> Row(Modifier.padding(top = 8.dp), horizontalArrangement = Arrangement.spacedBy(8.dp)) { r.forEach { f ->
        Box(Modifier.weight(1f).aspectRatio(1f).clip(Sq).background(Mist).clickable { go(c, BuildConfig.SITE + "/api/file/" + f.id + if (f.image) "" else "?get") }, Alignment.Center) { if (f.image) Pic("/api/file/${f.id}", f.name, Modifier.fillMaxSize()) else Body(f.name, Modifier.padding(6.dp), 12) }
    }; repeat(3 - r.size) { Spacer(Modifier.weight(1f)) } } }
}

@Composable private fun Form(vm: Vm) {
    val c = LocalContext.current; val bn = vm.bn; val pack = vm.form ?: return
    Column(Modifier.fillMaxSize().background(Bg)) {
        Row(Modifier.fillMaxWidth().background(Bg).statusBarsPadding().height(60.dp), verticalAlignment = Alignment.CenterVertically) {
            IconButton({ vm.close() }) { Icon(Icons.AutoMirrored.Rounded.ArrowBack, t("Back", "ফিরে যান"), tint = Ink) }
            Title(t("Your order", "আপনার অর্ডার"), 24, Ink)
        }
        val d = vm.done
        Column(Modifier.weight(1f).verticalScroll(rememberScrollState()).imePadding().navigationBarsPadding().padding(20.dp, 24.dp).testTag("form"), verticalArrangement = Arrangement.spacedBy(16.dp)) {
            if (d != null) {
                Title(if (d.saved) t("Order received", "অর্ডার পেয়েছি") else t("One more step", "আর একটি ধাপ"), 36)
                if (d.saved) Body(t("Order number: ", "অর্ডার নম্বর: ") + d.id, size = 18, bold = true)
                Body(if (d.saved) t("Send the message on WhatsApp so we can talk about your files right away. You pay only after we confirm the price and date.", "মেসেজটি WhatsApp-এ পাঠান, তাহলে এখনই ছবি নিয়ে কথা বলা যাবে। দাম ও তারিখ নিশ্চিত হওয়ার পরেই টাকা দেবেন।")
                    else t("We could not save the order. Send it on WhatsApp instead: everything you typed is already in the message.", "অর্ডারটি জমা হয়নি। WhatsApp-এ পাঠিয়ে দিন, আপনার লেখা সবকিছু মেসেজে আছে।"))
                Big(t("Continue on WhatsApp", "WhatsApp-এ চালিয়ে যান"), Modifier.fillMaxWidth()) { go(c, waLink(vm.content.contact.whatsapp, d.message)) }
                if (d.saved) Big(t("Add photos, see progress", "ছবি দিন, কাজের খবর দেখুন"), Modifier.fillMaxWidth(), null, Ink, Edge) { vm.close(); vm.tab = Tab.ORDERS; vm.watch(d.id) }
                return@Column
            }
            Pick(t("Package", "প্যাকেজ"), vm.label(pack), (if (vm.content.sample) listOf("sample") else emptyList()) + vm.content.shown(bn).flatMap { s -> s.packs.map { it.id } } + vm.content.single(bn).map { it.id } + "custom", { vm.label(it) + "  " + vm.price(it) }) { vm.pick(it) }
            if (vm.many(pack)) Field(t("How many? ", "কতটি? ") + vm.unit(pack), vm.qty, 5, "f_qty", KeyboardOptions(keyboardType = KeyboardType.Number, imeAction = ImeAction.Next)) { vm.qty = it }
            Field(t("Your name", "আপনার নাম"), vm.name, 80, "f_name", KeyboardOptions(KeyboardCapitalization.Words, imeAction = ImeAction.Next)) { vm.name = it }
            Field(t("WhatsApp or email", "মোবাইল / WhatsApp নম্বর"), vm.contact, 120, "f_contact", KeyboardOptions(keyboardType = KeyboardType.Email, imeAction = ImeAction.Next)) { vm.contact = it }
            var more by rememberSaveable { mutableStateOf(vm.note.isNotEmpty() || vm.files.isNotEmpty() || vm.code.isNotEmpty() || pack == "custom") }
            if (!more) TextButton({ more = true }, Modifier.testTag("f_more")) { Body(t("Add a note, link or offer code", "কিছু লিখতে বা অফার কোড দিতে চান?"), bold = true, color = Acc) }
            if (more) {
            Field(t("Link to your photos (optional)", "ছবির লিংক (না থাকলেও চলবে)"), vm.files, 400, "f_files", KeyboardOptions(keyboardType = KeyboardType.Uri, imeAction = ImeAction.Next)) { vm.files = it }
            Field(t("What should we know? (optional)", "কী ধরনের কাজ চান? (না লিখলেও চলবে)"), vm.note, 1500, "f_note", KeyboardOptions(KeyboardCapitalization.Sentences), 4) { vm.note = it }
            val ways = vm.content.pay(bn)
            if (pack != "sample" && ways.isNotEmpty()) Pick(t("How you would like to pay", "কীভাবে টাকা দেবেন"), vm.pay.ifEmpty { ways.first() }, ways, { it }) { vm.pay = it }
            if (pack != "sample" && pack != "custom") Field(t("Offer code (optional)", "অফার কোড (থাকলে)"), vm.code, 20, "f_code", KeyboardOptions(KeyboardCapitalization.Characters, imeAction = ImeAction.Done)) { vm.code = it }
            }
            HorizontalDivider(color = Line)
            Row(verticalAlignment = Alignment.CenterVertically) { Body(t("Package price", "প্যাকেজের দাম"), Modifier.weight(1f)); Num(vm.price(pack), 30) }
            if (vm.error.isNotEmpty()) Body(vm.error, Modifier.testTag("err").semantics { liveRegion = LiveRegionMode.Polite }, bold = true, color = Bad)
            Big(if (vm.sending) t("Sending…", "পাঠানো হচ্ছে…") else t("Send order", "অর্ডার পাঠান"), Modifier.fillMaxWidth().testTag("send"), enabled = !vm.sending) { vm.send() }
            Body(t("No payment now. We confirm the price and date first.", "এখন কোনো টাকা লাগবে না। আগে দাম ও তারিখ নিশ্চিত করা হবে।"), size = 14, color = Soft)
        }
    }
}
@Composable private fun Field(label: String, v: String, max: Int, tag: String, k: KeyboardOptions, lines: Int = 1, f: (String) -> Unit) =
    OutlinedTextField(v, { f(it.take(max)) }, Modifier.fillMaxWidth().testTag(tag), textStyle = bodyStyle(17), label = { Body(label, size = 14) }, singleLine = lines == 1, minLines = lines, keyboardOptions = k, shape = Sq)
@Composable private fun Pick(label: String, now: String, all: List<String>, show: (String) -> String, f: (String) -> Unit) {
    var open by remember { mutableStateOf(false) }
    Box {
        Row(Modifier.fillMaxWidth().clip(Sq).border(1.dp, Edge, Sq).clickable(role = Role.DropdownList) { open = true }.padding(16.dp, 10.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f)) { Body(label, size = 13, color = Soft); Body(now, size = 17) }; Icon(Icons.Rounded.KeyboardArrowDown, null, tint = Acc)
        }
        DropdownMenu(open, { open = false }, containerColor = Card) { all.forEach { x -> DropdownMenuItem({ Body(show(x)) }, { f(x); open = false }) } }
    }
}
