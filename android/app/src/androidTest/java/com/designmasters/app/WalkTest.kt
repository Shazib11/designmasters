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
        shot("00-welcome"); tap("pick_en")
        for (l in listOf("en", "bn")) {
            shot("$l-1-home"); if (l == "bn") { tap("mood"); shot("bn-1b-mood") }
            r.onNodeWithTag("home").performScrollToNode(hasTestTag("svc_wedding")); shot("$l-2-services")
            r.onNodeWithTag("home").performScrollToNode(hasTestTag("tip")); shot("$l-2b-tip")
            r.onNodeWithTag("home").performScrollToNode(hasTestTag("foot")); shot("$l-3-contact")
            tap("tab_PACKS"); r.onNodeWithTag("chip_product").performScrollTo(); tap("chip_product"); shot("$l-4-packs")
            r.onNodeWithTag("packs").performScrollToIndex(2); r.onNodeWithTag("take_p2", true).assertExists(); shot("$l-5-pack2")
            r.onNodeWithTag("chip_social").performScrollTo(); tap("chip_social"); shot("$l-6-social"); r.onNodeWithTag("chip_logo").performScrollTo(); tap("chip_logo"); shot("$l-6c-logo"); r.onNodeWithTag("chip_invite").performScrollTo(); tap("chip_invite"); shot("$l-6a-invite"); r.onNodeWithTag("chip_web").performScrollTo(); tap("chip_web"); shot("$l-6b-quote")
            tap("tab_WORK"); shot("$l-7-work"); r.onNodeWithTag("work").performScrollToIndex(3); shot("$l-8-work2")
            tap("tab_GUIDES"); shot("$l-8b-guides"); r.onNodeWithTag("guides").performScrollToNode(hasTestTag("guide_ai-model-photos-guide")); tap("guide_ai-model-photos-guide"); shot("$l-8c-read"); back(); assertEquals(Tab.GUIDES, r.activity.vm.tab)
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
}
