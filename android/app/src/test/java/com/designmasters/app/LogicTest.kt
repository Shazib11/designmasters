package com.designmasters.app

import org.junit.Assert.*
import org.junit.Test
import java.io.File

class LogicTest {
    private val text = File("src/main/assets/content.json").readText()
    @Test fun bundledListIsComplete() {
        val c = parse(text)!!
        assertEquals(4, c.services.size)
        c.services.forEach { s -> assertTrue(s.name.bn.isNotEmpty()); s.packs.forEach { assertTrue(it.id, it.usd > 0 && it.bdt > 0 && it.itemsEn.size == it.itemsBn.size && it.itemsEn.isNotEmpty()) }; assertEquals(1, s.packs.count { it.top }) }
        assertEquals("8801843791918", c.contact.whatsapp)
    }
    @Test fun prices() { val p = parse(text)!!.find("p3")!!.second; assertEquals("$299", p.price(false)); assertEquals("৳\u200A১৪,০০০", p.price(true)) }
    @Test fun brokenListIsRefused() { assertNull(parse("")); assertNull(parse("{}")); assertNull(parse("""{"settings":{"whatsapp":"1"},"services":[]}""")); assertNull(parse("<html>")) }
    @Test fun onlySecureLinks() { assertEquals("", safe("http://a.b")); assertEquals("", safe("javascript:1")); assertEquals("https://a.b", safe("https://a.b")) }
    @Test fun contacts() { assertTrue(contactOk("a@b.co")); assertTrue(contactOk("০১৮৪৩৭৯১৯১৮")); assertTrue(contactOk("+1 (212) 555-0188")); assertFalse(contactOk("hello")); assertFalse(contactOk("123")) }
    @Test fun ordersSurviveSaving() { val o = listOf(Order("DM-ABC234", "k", "লেবেল", "$5", "working", "https://x.y", 5)); assertEquals(o, ordersFrom(ordersTo(o))); assertTrue(ordersFrom("bad").isEmpty()) }
    @Test fun whatsappText() = assertEquals("https://wa.me/880?text=a%20b%0A%26", waLink("880", "a b\n&"))
    @Test fun guidesAppearOnTheirDay() {
        val f = parseFeed(File("src/main/assets/feed.json").readText())!!
        assertEquals(4, f.live("2026-12-27").size); assertEquals(5, f.live("2026-12-31").size); assertEquals("ghost-mannequin-explained", f.live("2026-12-31").first().slug)
        f.guides.forEach { assertTrue(it.slug, it.body.en.length > 300 && it.body.bn.length > 300) }
        assertEquals("Use the 4:5 shape for feed posts. It fills more of the screen.", f.tip("2026-12-27")!!.en); assertNotEquals(f.tip("2026-12-27"), f.tip("2026-12-28"))
        assertNull(parseFeed("{}"))
    }
    @Test fun dhakaDay() { assertEquals("2026-12-28", today(1798394400000L)); assertEquals("২৮ ডিসেম্বর, ২০২৬", niceDate("2026-12-28", true)); assertEquals("December 28, 2026", niceDate("2026-12-28", false)) }
    @Test fun guideText() = assertEquals(listOf(Kind.TEXT to "a", Kind.HEAD to "b", Kind.ITEM to "c"), blocks("a\n\n## b\n- c"))
}
