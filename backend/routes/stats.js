import { Router } from "express";
import { supabase } from "../lib/supabase.js";

const router = Router();

router.get("/", async (req, res, next) => {
  try {
    const [gb, reg, clicks, contact] = await Promise.all([
      supabase.from("guestbook").select("*", { count: "exact", head: true }),
      supabase.from("registrations").select("*", { count: "exact", head: true }),
      supabase.rpc("get_click_counts"),
      supabase.from("contact_inquiries").select("*", { count: "exact", head: true }),
    ]);

    [gb, reg, contact].forEach((r) => { if (r.error) throw r.error; });
    if (clicks.error) throw clicks.error;

    res.json({
      guestbook_count: gb.count || 0,
      registration_count: reg.count || 0,
      inquiry_count: contact.count || 0,
      click_counts: clicks.data || [],
    });
  } catch (e) { next(e); }
});

export default router;
