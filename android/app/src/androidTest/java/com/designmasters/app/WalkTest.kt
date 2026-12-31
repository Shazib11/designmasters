package com.designmasters.app

import android.graphics.Bitmap
import androidx.compose.ui.test.*
import androidx.compose.ui.test.junit4.createAndroidComposeRule
import androidx.test.ext.junit.runners.AndroidJUnit4
import androidx.test.platform.app.InstrumentationRegistry
import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import org.junit.runner.RunWith
import java.io.File

/** Walks through every screen in both languages and takes pictures. It never sends an order. */
@RunWith(AndroidJUnit4::class)
class WalkTest {
    @get:Rule val r = createAndroidComposeRule<MainActivity>()
    private fun shot(n: String) {
        r.waitForIdle(); Thread.sleep(1500)
        val b = InstrumentationRegistry.getInstrumentation().uiAutomation.takeScreenshot() ?: return
        File(File(r.activity.getExternalFilesDir(null), "shots").apply { mkdirs() }, "$n.png").outputStream().use { b.compress(Bitmap.CompressFormat.PNG, 100, it) }
    }
    private fun tap(tag: String) { r.onNodeWithTag(tag).performClick(); r.waitForIdle() }
    private fun back() { r.runOnUiThread { r.activity.onBackPressedDispatcher.onBackPressed() }; r.waitForIdle() }

    @Test fun walk() {
        try { all() } catch (e: Throwable) { runCatching { shot("98-fail") }; r.onRoot().printToLog("WALK", 30); throw e }
    }
    private fun all() {
        if (has("pick_en")) { shot("00-welcome"); tap("pick_en") } else { r.runOnUiThread { r.activity.vm.choose("en") }; r.waitForIdle() }
        for (l in listOf("en", "bn")) {
            shot("$l-1-home"); r.onNodeWithTag("home").performScrollToNode(hasTestTag("make_ad")); shot("$l-1c-make"); r.onNodeWithTag("home").performScrollToIndex(0); if (l == "bn") { tap("mood"); shot("bn-1b-mood") }
            r.onNodeWithTag("home").performScrollToNode(hasTestTag("svc_wedding")); shot("$l-2-services")
            r.onNodeWithTag("home").performScrollToNode(hasTestTag("tip")); shot("$l-2b-tip")
            r.onNodeWithTag("home").performScrollToNode(hasTestTag("foot")); shot("$l-3-contact")
            tap("tab_PACKS"); r.onNodeWithTag("chip_product").performScrollTo(); tap("chip_product"); shot("$l-4-packs")
            r.onNodeWithTag("packs").performScrollToIndex(2); r.onNodeWithTag("take_p2", true).assertExists(); shot("$l-5-pack2")
            r.onNodeWithTag("chip_social").performScrollTo(); tap("chip_social"); shot("$l-6-social"); r.onNodeWithTag("chip_logo").performScrollTo(); tap("chip_logo"); shot("$l-6c-logo"); r.onNodeWithTag("chip_invite").performScrollTo(); tap("chip_invite"); shot("$l-6a-invite"); r.onNodeWithTag("chip_web").performScrollTo(); tap("chip_web"); shot("$l-6b-quote")
            tap("tab_WORK"); shot("$l-7-work"); r.onNodeWithTag("work").performScrollToIndex(3); shot("$l-8-work2")
            r.runOnUiThread { r.activity.vm.tab = Tab.GUIDES }; shot("$l-8b-guides"); r.onNodeWithTag("guides").performScrollToNode(hasTestTag("guide_ai-model-photos-guide")); tap("guide_ai-model-photos-guide"); shot("$l-8c-read"); back(); assertEquals(Tab.GUIDES, r.activity.vm.tab)
            tap("tab_ORDERS"); shot("$l-9-orders"); back(); assertEquals(Tab.HOME, r.activity.vm.tab)
            r.onNodeWithTag("home").performScrollToNode(hasTestTag("sample")); tap("sample")
            r.onNodeWithTag("send").performScrollTo(); tap("send"); r.onNodeWithTag("err").assertExists(); shot("$l-a-form")
            r.onNodeWithTag("f_name").performScrollTo().performTextInput("Test"); r.onNodeWithTag("f_contact").performScrollTo().performTextInput("abc")
            r.onNodeWithTag("send").performScrollTo(); tap("send"); r.onNodeWithTag("err").assertExists()
            r.activityRule.scenario.recreate(); r.waitForIdle(); assertEquals("Test", r.activity.vm.name); assertTrue(r.activity.vm.form == "sample")
            r.runOnUiThread { r.activity.vm.name = ""; r.activity.vm.contact = "" }; back(); r.waitForIdle()
            val detail = parseDetail("""{"status":"review","label":"Store, 100 photos","cur":"BDT","amt":3500,"paid":0,"adv":50,"payto":"bKash 01XXXXXXXXX","rated":false,"messages":[{"who":"a","kind":"msg","text":"First images are up.","t":1},{"who":"c","kind":"change","text":"A softer shadow, please.","t":2}],"files":[]}""")!!
            r.runOnUiThread { r.activity.vm.sample(Order("DM-TEST22", "x".repeat(24), detail.label, "", "delivered", "", 0), detail) }; r.waitForIdle(); shot("$l-b-track")
            r.onNodeWithTag("t_msg").performScrollTo(); shot("$l-c-chat"); back(); r.runOnUiThread { assertEquals(null, r.activity.vm.track) }
            if (l == "en") { r.onNodeWithTag("lang").performClick(); r.waitForIdle(); assertTrue(r.activity.vm.bn) }
        }
    }

    // ---- the design board, on the live website ----
    private fun webs(v: android.view.View): List<android.webkit.WebView> = if (v is android.webkit.WebView) listOf(v) else if (v is android.view.ViewGroup) (0 until v.childCount).flatMap { webs(v.getChildAt(it)) } else emptyList()
    private fun js(code: String): String {
        var out = ""; val l = java.util.concurrent.CountDownLatch(1)
        r.runOnUiThread { val w = webs(r.activity.window.decorView).firstOrNull(); if (w == null) l.countDown() else w.evaluateJavascript(code) { out = it; l.countDown() } }
        l.await(20, java.util.concurrent.TimeUnit.SECONDS); return out
    }
    private fun until(what: String, sec: Int, code: String) { val end = System.currentTimeMillis() + sec * 1000L; var x = ""; while (System.currentTimeMillis() < end) { x = js(code); if (x == "true") return; Thread.sleep(1000) }; shot("97-$what"); throw AssertionError("$what: $x " + js("(window.ERR||[]).join('|')")) }
    private fun has(tag: String) = r.onAllNodesWithTag(tag, true).fetchSemanticsNodes().isNotEmpty()
    @Test fun studio() {
        r.runOnUiThread { r.activity.vm.choose("bn") }; r.waitForIdle(); tap("tab_DESIGN"); if (has("oldweb")) { shot("d0-old"); return }
        until("gallery", 60, "!!window.dma&&document.querySelectorAll('#dzg .ph').length>5"); Thread.sleep(3000); shot("d1-gallery")
        js("window.ERR=[];addEventListener('error',e=>ERR.push(e.message));addEventListener('unhandledrejection',e=>ERR.push(String(e.reason)));location.hash='';history.pushState({dz:'x'},'','#chini');dispatchEvent(new PopStateEvent('popstate'))")
        until("editor", 20, "document.body.classList.contains('dzon')"); r.waitUntil(10_000) { !has("tab_HOME") }; shot("d2-editor")
        js("(async()=>{const b=await fetch('/img/bottle-before.jpg').then(r=>r.blob()),d=new DataTransfer();d.items.add(new File([b],'a.jpg',{type:'image/jpeg'}));const i=document.querySelector('#dzpic');i.files=d.files;i.dispatchEvent(new Event('change',{bubbles:true}))})()")
        until("cut", 300, "!!document.querySelector('.dzz:not([hidden])')"); Thread.sleep(2500); shot("d3-product")
        js("document.querySelector('.dztb [data-t=a]').click()"); shot("d4-ai")
        js("document.querySelector('.dztb .dl').click()"); if (android.os.Build.VERSION.SDK_INT >= 29) { r.waitUntil(20_000) { has("saved") }; shot("d5-saved") } else shot("d5-ask")
        if (android.os.Build.VERSION.SDK_INT >= 29) r.activity.contentResolver.query(android.provider.MediaStore.Images.Media.EXTERNAL_CONTENT_URI, null, "_display_name LIKE 'design-chini%'", null, null).use { assertTrue("in the gallery", (it?.count ?: 0) > 0) } else return
        back(); until("back", 15, "!document.body.classList.contains('dzon')"); r.waitUntil(10_000) { has("tab_HOME") }
        back(); r.waitUntil(10_000) { r.activity.vm.tab == Tab.HOME }
        r.onNodeWithTag("home").performScrollToNode(hasTestTag("make_iv")); tap("make_iv"); until("invite", 60, "!!window.dma&&!!document.querySelector('#iv')"); Thread.sleep(3000); shot("d6-invite")
        back(); r.waitUntil(10_000) { r.activity.vm.tool == null }
    }
}
