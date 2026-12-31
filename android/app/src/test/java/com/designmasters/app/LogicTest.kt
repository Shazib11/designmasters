package com.designmasters.app

import org.junit.Assert.*
import org.junit.Test
import java.io.File

class LogicTest {
    private val text = File("src/main/assets/content.json").readText()
    @Test fun bundledListIsComplete() {
        val c = parse(text)!!
        assertEquals(19, c.services.size)
        for (bn in listOf(false, true)) c.shown(bn).forEach { s -> assertTrue(s.name.get(bn).isNotEmpty() && s.line.get(bn).isNotEmpty()); s.packs.forEach { assertTrue(it.id, it.items(bn).isNotEmpty() && it.qty.get(bn).isNotEmpty()) }; assertTrue(s.id, s.packs.count { it.top } <= 1); assertTrue(s.id, s.ask || s.from(bn) != null) }
        assertEquals("8801843791918", c.contact.whatsapp)
    }
    @Test fun prices() { val p = parse(text)!!.find("p3")!!.second; assertEquals("$299", p.price(false)); assertEquals("৳\u200A14,000", p.price(true)) }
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
    @Test fun dhakaDay() { assertEquals("2026-12-28", today(1798394400000L)); assertEquals("28 ডিসেম্বর, 2026", niceDate("2026-12-28", true)); assertEquals("December 28, 2026", niceDate("2026-12-28", false)) }
    @Test fun guideText() = assertEquals(listOf(Kind.TEXT to "a", Kind.HEAD to "b", Kind.ITEM to "c"), blocks("a\n\n## b\n- c"))
    @Test fun eachLanguageHasItsOwnList() {
        val c = parse(File("src/main/assets/content.json").readText())!!
        assertEquals("seo has three packages in dollars and one in taka", 3, c.shown(false).first { it.id == "seo" }.packs.size); assertEquals(1, c.shown(true).first { it.id == "seo" }.packs.size); assertEquals("৳\u200A3,000", c.shown(true).first { it.id == "logo" }.from(true)); assertEquals("৳\u200A160", c.shown(true).first { it.id == "ads" }.from(true)); assertEquals(null, c.shown(false).first { it.id == "ads" }.from(false)); assertTrue(c.shown(true).none { it.id == "content" })
        assertTrue(c.single(true).any { it.id == "r-boost" }); assertTrue(c.single(false).none { it.id == "r-boost" })
    }
    @Test fun orderNews() {
        val d = parseDetail("""{"status":"review","label":"x","cur":"BDT","amt":5000,"paid":2000,"link":"javascript:1","adv":50,"payto":"","rated":false,"messages":[{"who":"a","kind":"msg","text":"hi","t":1}],"files":[{"id":"a","who":"a","name":"n","type":"image/heic"}]}""")!!
        val o = Order("DM-1", "k", "x", "", "working", "", 0)
        assertEquals("", d.link); assertEquals("৳\u200A3,000", d.cash(d.due, true)); assertFalse(d.files[0].image)
        assertEquals("Your images are ready to review", news(o, d, false)); assertEquals("New message from Design Masters", news(o.copy(status = "review"), d, false)); assertNull(news(o.copy(status = "review", seen = 1), d, false))
        assertEquals(o.copy(seen = 4), ordersFrom(ordersTo(listOf(o.copy(seen = 4)))).first())
    }
    @Test fun onlyTheToolsOpenInside() {
        val b = BuildConfig.SITE
        for (u in listOf("$b/bn/design-maker", "$b/design-maker#chini", "$b/bn/invitation-maker?d=nodi")) assertTrue(u, toolUrl(u))
        for (u in listOf("$b/bn", "$b/admin", "http://designmasters.pages.dev/design-maker", "https://evil.com/design-maker", "$b.evil.com/design-maker", "$b/design-maker/x", "javascript:1")) assertFalse(u, toolUrl(u))
        assertEquals("a-b.jpg", plainName("../x/a b.jpg")); assertEquals("design.jpg", plainName("..")) 
    }
}
