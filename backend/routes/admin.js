import { Router } from "express";
import { supabase } from "../lib/supabase.js";
import { adminAuth } from "../lib/middleware.js";

const router = Router();

router.use(adminAuth);

router.get("/registrations", async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from("registrations")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(500);
    if (error) throw error;
    res.json({ registrations: data });
  } catch (e) { next(e); }
});

router.patch("/registrations/:id", async (req, res, next) => {
  try {
    const status = req.body.status;
    if (!["pending", "confirmed", "cancelled"].includes(status)) {
      return res.status(400).json({ error: "잘못된 상태값입니다." });
    }
    const { data, error } = await supabase
      .from("registrations")
      .update({ status })
      .eq("id", req.params.id)
      .select("id,status")
      .single();
    if (error) throw error;
    res.json({ registration: data });
  } catch (e) { next(e); }
});

router.delete("/guestbook/:id", async (req, res, next) => {
  try {
    const { error } = await supabase
      .from("guestbook")
      .delete()
      .eq("id", req.params.id);
    if (error) throw error;
    res.json({ ok: true });
  } catch (e) { next(e); }
});

router.get("/contact", async (req, res, next) => {
  try {
    const { data, error } = await supabase
      .from("contact_inquiries")
      .select("*")
      .order("created_at", { ascending: false })
      .limit(200);
    if (error) throw error;
    res.json({ inquiries: data });
  } catch (e) { next(e); }
});

router.patch("/contact/:id", async (req, res, next) => {
  try {
    const status = req.body.status;
    if (!["new", "read", "replied", "closed"].includes(status)) {
      return res.status(400).json({ error: "잘못된 상태값입니다." });
    }
    const { data, error } = await supabase
      .from("contact_inquiries")
      .update({ status })
      .eq("id", req.params.id)
      .select("id,status")
      .single();
    if (error) throw error;
    res.json({ inquiry: data });
  } catch (e) { next(e); }
});

router.get("/stats", async (req, res, next) => {
  try {
    const [reg, gb, clicks, contact] = await Promise.all([
      supabase.from("registrations").select("*").order("created_at", { ascending: false }).limit(500),
      supabase.from("guestbook").select("*").order("created_at", { ascending: false }).limit(500),
      supabase.rpc("get_click_counts"),
      supabase.from("contact_inquiries").select("*").order("created_at", { ascending: false }).limit(200),
    ]);
    [reg, gb, contact].forEach((r) => { if (r.error) throw r.error; });
    if (clicks.error) throw clicks.error;
    res.json({
      registrations: reg.data,
      guestbook: gb.data,
      inquiries: contact.data,
      click_counts: clicks.data,
    });
  } catch (e) { next(e); }
});

export default router;
