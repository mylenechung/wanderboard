// src/db.js
// ─────────────────────────────────────────────────────────────
// All Supabase data operations for Wanderboard.
// Import these functions in trip-planner.jsx and call them
// instead of the localStorage helpers that were there before.
// ─────────────────────────────────────────────────────────────
import { supabase } from "./supabaseClient";

// ─── Helpers ─────────────────────────────────────────────────
function uid() {
  return Math.random().toString(36).slice(2, 9);
}

// ─── TRIPS ───────────────────────────────────────────────────

/** Load all trips (list view). Members + location counts included. */
export async function fetchAllTrips() {
  const { data, error } = await supabase
    .from("trips")
    .select(`
      *,
      members(*),
      locations(id)
    `)
    .order("created_at", { ascending: false });

  if (error) throw error;

  // Reshape to the shape the app already expects
  return data.map((t) => ({
    id:         t.id,
    name:       t.name,
    location:   t.location,
    startDate:  t.start_date,
    endDate:    t.end_date,
    numDays:    t.num_days,
    password:   t.password,
    icon:       t.icon  || null,   // home card icon (null = default suitcase)
    color:      t.color || null,   // home card color (null = color by position)
    createdAt:  new Date(t.created_at).getTime(),
    members:    t.members.map(normaliseMember),
    locations:  [], // loaded lazily when a trip is opened
    _locationCount: t.locations.length,
  }));
}

/** Load a single trip with all its data (for the canvas). */
export async function fetchTrip(tripId) {
  const [tripRes, locRes] = await Promise.all([
    supabase
      .from("trips")
      .select("*, members(*)")
      .eq("id", tripId)
      .single(),
    supabase
      .from("locations")
      .select("*")
      .eq("trip_id", tripId)
      .order("created_at", { ascending: true }),
  ]);

  if (tripRes.error) throw tripRes.error;
  if (locRes.error)  throw locRes.error;

  const t = tripRes.data;
  return {
    id:        t.id,
    name:      t.name,
    location:  t.location,
    startDate: t.start_date,
    endDate:   t.end_date,
    numDays:   t.num_days,
    password:  t.password,
    icon:      t.icon  || null,
    color:     t.color || null,
    createdAt: new Date(t.created_at).getTime(),
    members:   t.members.map(normaliseMember),
    locations: locRes.data.map(normaliseLocation),
  };
}

/**
 * Create a brand-new trip with its initial members.
 * Optional (used by Duplicate): `locations` (places, already given new ids)
 * and `itinerary` + `dayTitles` + `dayNotes` (the day columns).
 * If anything after the trip row fails, the half-made new trip is removed,
 * so a failed duplicate leaves nothing behind. Only the new trip is touched.
 */
export async function createTrip({ id, name, location, startDate, endDate, numDays, password, members,
                                   locations, itinerary, dayTitles, dayNotes, icon, color }) {
  const tripId = id || uid();

  const { error: tripErr } = await supabase.from("trips").insert({
    id:         tripId,
    name,
    location,
    start_date: startDate || null,
    end_date:   endDate   || null,
    num_days:   numDays   || 1,
    password,
    ...(icon  ? { icon }  : {}),
    ...(color ? { color } : {}),
  });
  if (tripErr) throw tripErr;

  // From here on the new trip row exists; on any failure, remove just that new trip.
  try {
    if (members?.length) {
      const { error: memErr } = await supabase.from("members").insert(
        members.map((m) => ({
          id:      m.id || uid(),
          trip_id: tripId,
          name:    m.name,
          avatar:  m.avatar || null,
        }))
      );
      if (memErr) throw memErr;
    }

    if (locations?.length) {
      const { error: locErr } = await supabase.from("locations").insert(
        locations.map((l) => ({
          id:         l.id,
          trip_id:    tripId,
          name:       l.name,
          map_link:   l.mapLink || null,
          area:       l.area    || null,
          notes:      l.notes   || null,
          icon:       l.icon    || "pin",
          added_by:   l.addedBy || null,
          votes:      l.votes   || [],
          // keep the original order of places
          ...(l.createdAt ? { created_at: new Date(l.createdAt).toISOString() } : {}),
        }))
      );
      if (locErr) throw locErr;
    }

    if (itinerary) {
      await saveItinerary(tripId, itinerary, dayTitles || {}, dayNotes || {}, []);
    }
  } catch (e) {
    await supabase.from("trips").delete().eq("id", tripId);
    throw e;
  }

  return fetchTrip(tripId);
}

/** Delete a trip (cascades to all related rows via FK). */
export async function deleteTrip(tripId) {
  const { error } = await supabase.from("trips").delete().eq("id", tripId);
  if (error) throw error;
}

/** Update trip details (name, location, dates, password). */
export async function updateTrip(tripId, fields) {
  const { data, error } = await supabase
    .from("trips")
    .update({
      name:       fields.name,
      location:   fields.location,
      start_date: fields.startDate || null,
      end_date:   fields.endDate   || null,
      num_days:   fields.numDays   || 1,
      password:   fields.password,
      // only touch icon/color when the caller passes them
      ...(fields.icon  !== undefined ? { icon:  fields.icon  || null } : {}),
      ...(fields.color !== undefined ? { color: fields.color || null } : {}),
    })
    .eq("id", tripId)
    .select()
    .single();
  if (error) throw error;
  return data;
}

// ─── MEMBERS ─────────────────────────────────────────────────

/** Add a member to an existing trip. */
export async function addMember(tripId, name) {
  const id = uid();
  const { error } = await supabase.from("members").insert({
    id,
    trip_id: tripId,
    name,
    avatar:  null,
  });
  if (error) throw error;
  return { id, name, avatar: null };
}

/** Remove a member from a trip. */
export async function removeMember(memberId) {
  const { error } = await supabase.from("members").delete().eq("id", memberId);
  if (error) throw error;
}

/** Persist a member's chosen avatar. */
export async function saveMemberAvatar(memberId, avatar) {
  const { error } = await supabase
    .from("members")
    .update({ avatar })
    .eq("id", memberId);
  if (error) throw error;
}

// ─── LOCATIONS ───────────────────────────────────────────────

/** Add a new place to a trip. */
export async function addLocation(tripId, form, addedBy) {
  const id = uid();
  const { data, error } = await supabase
    .from("locations")
    .insert({
      id,
      trip_id:  tripId,
      name:     form.name,
      map_link: form.mapLink  || null,
      area:     form.area     || null,
      notes:    form.notes    || null,
      icon:     form.icon     || "pin",
      added_by: addedBy,
      votes:    [],
    })
    .select()
    .single();
  if (error) throw error;
  return normaliseLocation(data);
}

/** Update an existing place. */
export async function updateLocation(locationId, form) {
  const { data, error } = await supabase
    .from("locations")
    .update({
      name:     form.name,
      map_link: form.mapLink  || null,
      area:     form.area     || null,
      notes:    form.notes    || null,
      icon:     form.icon     || "pin",
    })
    .eq("id", locationId)
    .select()
    .single();
  if (error) throw error;
  return normaliseLocation(data);
}

/** Delete a place. */
export async function deleteLocation(locationId) {
  const { error } = await supabase
    .from("locations")
    .delete()
    .eq("id", locationId);
  if (error) throw error;
}

/** Toggle a member's vote on a place. */
export async function toggleVote(locationId, memberName, currentVotes) {
  // Start from the latest votes in the database, so we don't erase someone else's vote
  const { data: latest } = await supabase
    .from("locations").select("votes").eq("id", locationId).maybeSingle();
  if (latest) currentVotes = latest.votes || [];
  const has    = currentVotes.includes(memberName);
  const votes  = has
    ? currentVotes.filter((n) => n !== memberName)
    : [...currentVotes, memberName];

  const { data, error } = await supabase
    .from("locations")
    .update({ votes })
    .eq("id", locationId)
    .select()
    .single();
  if (error) throw error;
  return normaliseLocation(data);
}

// ─── ITINERARY ───────────────────────────────────────────────

/** Load saved itinerary for a trip. Returns null if none. */
export async function fetchItinerary(tripId) {
  const { data, error } = await supabase
    .from("itineraries")
    .select("*")
    .eq("trip_id", tripId)
    .maybeSingle();
  if (error) throw error;
  if (!data)  return null;
  return { itinerary: data.itinerary, dayTitles: data.day_titles, dayNotes: data.day_notes || {},
           archived: data.archived || [], version: data.version ?? 0 };
}

/**
 * Save the board only if nobody changed it since we loaded version `expectedVersion`.
 * expectedVersion === null means "no board saved yet for this trip".
 * Returns { ok: true, version } on success, or { ok: false } if someone else saved first.
 */
export async function saveItineraryIfUnchanged(tripId, { itinerary, dayTitles, dayNotes, archived }, expectedVersion) {
  const fields = { itinerary, day_titles: dayTitles || {}, day_notes: dayNotes || {}, archived: archived || [] };

  if (expectedVersion === null) {
    const { error } = await supabase
      .from("itineraries")
      .insert({ trip_id: tripId, ...fields, version: 1 });
    if (error) {
      if (error.code === "23505") return { ok: false }; // someone created it first
      throw error;
    }
    return { ok: true, version: 1 };
  }

  const { data, error } = await supabase
    .from("itineraries")
    .update({ ...fields, version: expectedVersion + 1 })
    .eq("trip_id", tripId)
    .eq("version", expectedVersion)
    .select("version");
  if (error) throw error;
  if (!data || data.length === 0) return { ok: false };
  return { ok: true, version: data[0].version };
}

/**
 * Listen for changes to a trip's places, members and board made on other screens.
 * `onChange(kind)` is called with "places", "members" or "board".
 * Returns a function that stops listening.
 */
export function subscribeToTrip(tripId, { onChange, isOurPlace, isOurMember, onReconnect }) {
  const byTrip = `trip_id=eq.${tripId}`;
  let firstConnect = true;
  const channel = supabase
    .channel(`trip-${tripId}-${uid()}`)
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "locations",   filter: byTrip }, () => onChange("places"))
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "locations",   filter: byTrip }, () => onChange("places"))
    // Deletes can't be filtered by trip, so check the id ourselves
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "locations" },
        (p) => { if (isOurPlace(p.old?.id)) onChange("places"); })
    .on("postgres_changes", { event: "INSERT", schema: "public", table: "members",     filter: byTrip }, () => onChange("members"))
    .on("postgres_changes", { event: "UPDATE", schema: "public", table: "members",     filter: byTrip }, () => onChange("members"))
    .on("postgres_changes", { event: "DELETE", schema: "public", table: "members" },
        (p) => { if (isOurMember(p.old?.id)) onChange("members"); })
    .on("postgres_changes", { event: "*",      schema: "public", table: "itineraries", filter: byTrip }, () => onChange("board"))
    .subscribe((status) => {
      if (status === "SUBSCRIBED") {
        // After a dropped connection, catch up on anything we missed
        if (!firstConnect && onReconnect) onReconnect();
        firstConnect = false;
      }
    });
  return () => { supabase.removeChannel(channel); };
}

/** Upsert (save or overwrite) the itinerary. */
export async function saveItinerary(tripId, itinerary, dayTitles, dayNotes, archived) {
  const { error } = await supabase
    .from("itineraries")
    .upsert(
      { trip_id: tripId, itinerary, day_titles: dayTitles, day_notes: dayNotes || {}, archived: archived || [] },
      { onConflict: "trip_id" }
    );
  if (error) throw error;
}

// ─── DOCUMENTS ───────────────────────────────────────────────

/** Fetch all documents for a trip. */
export async function fetchDocuments(tripId) {
  const { data, error } = await supabase
    .from("documents")
    .select("*")
    .eq("trip_id", tripId)
    .order("uploaded_at", { ascending: true });
  if (error) throw error;
  return data.map(normaliseDoc);
}

/** Upload a new document (data is a base64 data-url string). */
export async function uploadDocument(tripId, { name, category, type, data, uploadedBy }) {
  const id = uid();
  const { data: row, error } = await supabase
    .from("documents")
    .insert({
      id,
      trip_id:     tripId,
      name,
      category,
      type,
      data,
      uploaded_by: uploadedBy,
    })
    .select()
    .single();
  if (error) throw error;
  return normaliseDoc(row);
}

/** Rename a document or move it to another category. */
export async function updateDocument(docId, { name, category }) {
  const { data: row, error } = await supabase
    .from("documents")
    .update({ name, category })
    .eq("id", docId)
    .select()
    .single();
  if (error) throw error;
  return normaliseDoc(row);
}

/** Delete a document. */
export async function deleteDocument(docId) {
  const { error } = await supabase.from("documents").delete().eq("id", docId);
  if (error) throw error;
}

// ─── CHECKLIST ───────────────────────────────────────────────

/** Fetch all checklist items for a trip. */
export async function fetchChecklist(tripId) {
  const { data, error } = await supabase
    .from("checklist_items")
    .select("*")
    .eq("trip_id", tripId)
    .order("created_at", { ascending: true });
  if (error) throw error;
  return data.map(normaliseCheckItem).sort((a, b) => a.sortKey - b.sortKey);
}

/** Add a checklist item. */
export async function addCheckItem(tripId, text) {
  const id = uid();
  const { data, error } = await supabase
    .from("checklist_items")
    .insert({ id, trip_id: tripId, text, done: false })
    .select()
    .single();
  if (error) throw error;
  return normaliseCheckItem(data);
}

/** Toggle done on a checklist item. */
export async function toggleCheckItem(itemId, done) {
  const { data, error } = await supabase
    .from("checklist_items")
    .update({ done })
    .eq("id", itemId)
    .select()
    .single();
  if (error) throw error;
  return normaliseCheckItem(data);
}

/** Change a checklist item's text (the link lives inside the text). */
export async function updateCheckItemText(itemId, text) {
  const { data, error } = await supabase
    .from("checklist_items")
    .update({ text })
    .eq("id", itemId)
    .select()
    .single();
  if (error) throw error;
  return normaliseCheckItem(data);
}

/** Move a checklist item: save its new position number (needs the checklist_items.position column). */
export async function moveCheckItem(itemId, position) {
  const { data, error } = await supabase
    .from("checklist_items")
    .update({ position })
    .eq("id", itemId)
    .select()
    .single();
  if (error) throw error;
  return normaliseCheckItem(data);
}

/** Delete a checklist item. */
export async function deleteCheckItem(itemId) {
  const { error } = await supabase
    .from("checklist_items")
    .delete()
    .eq("id", itemId);
  if (error) throw error;
}

// ─── SESSION (stays in localStorage — device-only) ───────────
/** Fetch trip info card for a trip. */
export async function fetchTripInfo(tripId) {
  const { data, error } = await supabase
    .from("trip_info")
    .select("*")
    .eq("trip_id", tripId)
    .maybeSingle();
  if (error) throw error;
  return data ? data.fields : null;
}

/** Save (upsert) trip info card for a trip. */
export async function saveTripInfo(tripId, fields) {
  const { error } = await supabase
    .from("trip_info")
    .upsert({ trip_id: tripId, fields }, { onConflict: "trip_id" });
  if (error) throw error;
}

export function saveSession(tripId, member) {
  try { localStorage.setItem(`wb2_session_${tripId}`, JSON.stringify(member)); } catch {}
}
export function loadSession(tripId) {
  try {
    const v = localStorage.getItem(`wb2_session_${tripId}`);
    return v ? JSON.parse(v) : null;
  } catch { return null; }
}
export function clearSession(tripId) {
  try { localStorage.removeItem(`wb2_session_${tripId}`); } catch {}
}

// ─── Avatar choice (stays in localStorage — cosmetic only) ───
export function saveAvatarChoice(tripId, memberId, avatar) {
  try { localStorage.setItem(`wb2_av_${tripId}_${memberId}`, JSON.stringify(avatar)); } catch {}
}
export function loadAvatarChoice(tripId, memberId) {
  try {
    const v = localStorage.getItem(`wb2_av_${tripId}_${memberId}`);
    return v ? JSON.parse(v) : null;
  } catch { return null; }
}

// ─── Normalisers (DB row → app shape) ────────────────────────
function normaliseMember(m) {
  return { id: m.id, name: m.name, avatar: m.avatar || null };
}

function normaliseLocation(l) {
  return {
    id:        l.id,
    name:      l.name,
    mapLink:   l.map_link  || "",
    area:      l.area      || "",
    notes:     l.notes     || "",
    icon:      l.icon      || "pin",
    addedBy:   l.added_by  || "",
    votes:     l.votes     || [],
    createdAt: new Date(l.created_at).getTime(),
  };
}

function normaliseDoc(d) {
  return {
    id:         d.id,
    name:       d.name,
    category:   d.category,
    type:       d.type,
    data:       d.data,
    uploadedBy: d.uploaded_by,
    uploadedAt: new Date(d.uploaded_at).getTime(),
  };
}

function normaliseCheckItem(c) {
  // sortKey: the saved position if the item was ever moved, otherwise the time it was added
  const pos = c.position;
  return { id: c.id, text: c.text, done: c.done,
    sortKey: (pos !== null && pos !== undefined) ? Number(pos) : new Date(c.created_at).getTime() };
}
