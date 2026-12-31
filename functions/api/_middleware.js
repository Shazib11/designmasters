// Lets the panel run inside the Vatara Basi control panel, where the login key comes in a header instead of a cookie.
import {panelIn,panelOut} from '../_lib/panel.js';
export const onRequest=async c=>panelOut(c.request,await c.next(panelIn(c.request)));
