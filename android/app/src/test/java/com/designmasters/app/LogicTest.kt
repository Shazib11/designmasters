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
}
