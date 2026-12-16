// User manual shown in the "Guide" tab of every trip.
// Screenshots live in public/guide/*.webp and come from a made-up demo trip (no real data).
// Marker boxes (in % of each picture) are in guideShots.js; both are made by the screenshot script
// described in CLAUDE.md. Text in a step can use **bold**.
import React from "react";
import SHOTS from "./guideShots";

const O = "#FF5C28", K = "#111111", Y = "#FFD93D", CREAM = "#FFF5E4";

const SECTIONS = [
  {
    id: "join", emoji: "👋", title: "Joining a trip", color: "#3EC6F0",
    intro: "You only do this once per phone or computer. After that, WanderBoard remembers you.",
    blocks: [
      { shot: "home", title: "Pick your trip", steps: [
        "Tap your trip's card to open it.",
        "The **⋯** button has more options, like **Edit Details** (name, dates, icon and card color).",
      ]},
      { shot: "join-pass", title: "Type the trip password", steps: [
        "Type the password the trip organiser sent you. Tap 👁 to see what you typed.",
        "Tap **Enter Trip**.",
      ]},
      { shot: "join-who", title: "Tap your name", steps: [
        "Tap your own name. Don't see it? Ask anyone already in the trip to add you (see Members below).",
      ], tip: "Already picked a blob before? Tap **change** next to your name to pick a different one." },
      { shot: "join-blob", title: "Pick your blob", steps: [
        "Choose the little character that shows up next to your name and your votes. Grey ones are already taken by someone in this trip.",
        "Tap **Let's Go!** and you're in.",
      ]},
    ],
    extra: { title: "📱 Put WanderBoard on your home screen", body: [
      "**iPhone (Safari):** tap the Share button (square with an arrow), then **Add to Home Screen**.",
      "**Android (Chrome):** tap **⋮** at the top right, then **Add to Home screen**.",
      "It then opens like an app, straight into your last trip.",
    ]},
  },
  {
    id: "around", emoji: "🧭", title: "Finding your way around", color: Y,
    intro: "The top of every trip looks like this.",
    blocks: [
      { shot: "trip-top", title: "The trip header", steps: [
        "**Back** takes you to the list of all trips.",
        "**👥** opens Members: see who's in, or add someone.",
        "That's you! Your blob and your name.",
        "**Not you?** switches to a different person. Handy on a shared phone or tablet.",
        "The tabs: **Places**, **Itinerary**, **Docs** and this **Guide**.",
      ]},
      { shot: "members", title: "Members", steps: [
        "The person marked **creator** can remove members and hand the creator role to someone else.",
        "Anyone can add a new member: type their name and tap **＋ Add**. They then pick their name and blob when they join.",
      ]},
    ],
  },
  {
    id: "itinerary", emoji: "🗓️", title: "Itinerary: the day-by-day plan", color: O,
    intro: "Each day is a column. Put places on days, in the order you'll visit them.",
    blocks: [
      { shot: "itin-tools", title: "The tools at the top", steps: [
        "**＋ Title Card** adds a colored heading to a day, like \"MORNING\" or \"SHOPPING\".",
        "**＋ Note** adds a little reminder card, like \"Bring cash\" or \"Train leaves 9:10\".",
        "**Export PDF** makes a printable copy of the whole plan.",
        "Search finds a place on any day.",
        "**Filter by:** tap someone's blob to see only the places they voted for. Tap again to clear.",
        "The yellow **Unassigned** tab opens the drawer of places that aren't on a day yet.",
      ]},
      { shot: "drawer", title: "The Unassigned drawer", steps: [
        "Places waiting for a day. Drag one out and drop it onto any day.",
        "On a phone, hold a card for a moment, then drag it to a day.",
        "**＋ Add Place** adds a new place right from here. It lands in this drawer, ready to drag onto a day.",
      ], tip: "Places someone archived are listed under **🗂️ Archived**, just above ＋ Add Place. Open it and tap **↩️** to bring one back." },
      { shot: "drag", title: "Moving cards around", steps: [
        "**On a phone:** press and hold a card for a moment until it lifts, then drag it. An orange dashed line shows where it will land. Let go to drop it.",
      ], more: [
        "**On a computer:** click a card and drag it.",
        "Drag near the edge of the screen to scroll to other days.",
        "Quick swipes still scroll the page as usual. Only a press-and-hold picks a card up.",
      ]},
      { shot: "itin-day", title: "A day", steps: [
        "Hold **⠿** to move the whole day (its places, title and note) to another spot.",
        "The day number and date. Dates follow the order of the days.",
        "The day's title. Tap it to change it.",
        "A note for the whole day. Tap to type.",
        "**🗺️ Day map:** open this day's Google Maps list (see below).",
      ]},
      { shot: "itin-cards", title: "Cards in a day", steps: [
        "A **title card**: a colored heading to split the day up.",
        "**✏️** edits it, **⧉** copies it to other days, **✕** removes it.",
        "A **note card** for reminders.",
        "**📂 1 inside**: a place can hold smaller places (a food stall inside a market). Tap to show or hide them.",
      ]},
      { shot: "itin-open", title: "Tap a place to open it", steps: [
        "**Edit** the name, link, area, notes or icon.",
        "**Archive** hides it from the plan without deleting it. Find it again under **🗂️ Archived** in the Unassigned drawer and tap **↩️** to bring it back.",
        "**Put inside…** tucks it inside another place on the same day.",
        "**Photos & Map** opens its Google Maps page, where you can see photos of the place, reviews and opening hours.",
        "**I'm in** is your vote: tap it if you want to go. The number shows how many people are in.",
      ], tip: "**Delete** removes a place for everyone and can't be undone. Not sure? Use **Archive** instead." },
      { shot: "daymap", title: "Day map: a Google Maps list for one day", steps: [
        "Paste the link to a Google Maps list. In Google Maps: **Saved**, open your list, **Share**, **Copy link**. After that, 🗺️ opens the list in one tap (it shows a green dot).",
        "Tap a place here to open it in Google Maps, then tap **Save** to add it to your list. (Google doesn't let apps add to your lists for you.)",
      ]},
    ],
  },
  {
    id: "places", emoji: "📍", title: "Places: everything you might want to do", color: "#A8E063",
    intro: "Places is the trip's wish list. Add anything that looks fun: food, sights, shops, hotels.",
    blocks: [
      { shot: "places", title: "The Places tab", steps: [
        "**＋ Add** a new place.",
        "Search by name, area or notes.",
        "**Group by Area** puts places near each other together.",
        "**Group by Type** sorts them into food, temples, cafés and so on.",
        "**⋯** on a place lets you **Edit** or **Delete** it. Tap ▼ to read its notes.",
      ]},
      { shot: "place-add", title: "Adding a place", steps: [
        "The place's name (the only thing you must fill in).",
        "A map link. In Google Maps, open the place, tap **Share**, then **Copy link**, and paste it here.",
        "The area or neighborhood, like \"Shibuya\". Places with the same area group together.",
        "Notes: opening hours, what to order, why you love it.",
        "Pick an icon so it's easy to spot.",
      ], tip: "New places land in the yellow **Unassigned** drawer on the Itinerary tab, ready to be dragged onto a day." },
    ],
  },
  {
    id: "docs", emoji: "📄", title: "Docs & Checklist: the paperwork", color: "#FF8DC7",
    intro: "Flights, hotel, bookings, useful links and a shared to-do list, all in one place.",
    blocks: [
      { shot: "docs-ticket", title: "Trip Info", steps: [
        "**Edit** to fill in flights, hotel and notes. It shows up as a boarding pass for everyone.",
      ], tip: "Write flights like **PR 412 · MNL T1 → KIX T1** and the boarding pass splits them neatly." },
      { shot: "docs-bookings", title: "Bookings", steps: [
        "**＋ Upload** a ticket, booking or screenshot (a photo or a PDF) and choose what kind it is.",
        "Tap a pill to see only flights, hotels and so on.",
        "**⋯** to rename it, move it to another group, download it or delete it. Tap a card to view it.",
      ]},
      { shot: "docs-links", title: "Important links", steps: [
        "**＋ Add Link** for websites everyone needs, like an immigration form or the hotel's page. Tap a row to open it.",
      ]},
      { shot: "docs-check", title: "Trip checklist", steps: [
        "Type something to do or pack, then tap **＋**.",
        "Tap **🔗** first to attach a link, like the page where you buy an e-SIM.",
        "Tap a link chip to open it.",
        "Ticked items fold into **✓ Done**. Ticks are shared, so everyone sees what's done.",
      ]},
    ],
  },
];

const TOGETHER = [
  "**Changes show up live.** When someone adds a place, votes or moves a card, it appears on everyone's screen within a few seconds. No need to refresh.",
  "**Coming back to the app?** It catches up by itself when you open it again.",
  "**Yellow \"please redo\" banner?** You and someone else moved things at the same moment. The board reloads with their change. Just make your move again.",
];

const FAQ = [
  ["I picked the wrong name or blob.", "Tap **Not you?** at the top and pick again."],
  ["I forgot the trip password.", "Ask the trip organiser or anyone in the group."],
  ["I deleted something by accident.", "Archived places can be brought back from **🗂️ Archived** in the Unassigned drawer. Deleted places can't, so ask the organiser if it was important."],
  ["Can I use it on a computer?", "Yes. Everything works the same. Use the mouse to drag cards."],
  ["Who can see our trip?", "Anyone who has the trip password can see and change everything in it. Only share it with your travel group, and keep passport numbers and passwords out of notes."],
  ["Can I make a new trip?", "New trips are created by the organiser. Ask them, and they'll send you the password."],
];

function Rich({ text }) {
  const parts = String(text).split(/\*\*(.+?)\*\*/g);
  return <>{parts.map((p, i) => i % 2 ? <b key={i}>{p}</b> : <React.Fragment key={i}>{p}</React.Fragment>)}</>;
}

function Num({ n, size = 24 }) {
  return <span className="ug-num" style={{ width: size, height: size, fontSize: size * 0.5 }}>{n}</span>;
}

function Shot({ name, alt }) {
  const s = SHOTS[name];
  if (!s) return null;
  return (
    <div className="ug-shot" style={{ paddingTop: `${s.ratio * 100}%` }}>
      <img src={`${process.env.PUBLIC_URL}/guide/${name}.webp`} alt={alt} loading="lazy" />
      {s.marks.map((m, i) => (
        <React.Fragment key={i}>
          <span className="ug-box" style={{ left: `${m.x}%`, top: `${m.y}%`, width: `${m.w}%`, height: `${m.h}%` }} />
          <span className="ug-pin" style={{ left: `max(0px, calc(${m.x}% - 11px))`, top: `max(0px, calc(${m.y}% - 11px))` }}>
            <Num n={i + 1} size={22} />
          </span>
        </React.Fragment>
      ))}
    </div>
  );
}

const CSS = `
.ug { max-width: 960px; margin: 0 auto; font-family: 'Nunito', sans-serif; color: ${K}; }
.ug b { font-weight: 900; }
.ug-hero { background: ${O}; color: #fff; border: 3px solid ${K}; border-radius: 22px; box-shadow: 5px 5px 0 ${K};
  padding: 22px 22px 18px; margin-bottom: 18px; }
.ug-hero h2 { margin: 0 0 6px; font-size: 26px; font-weight: 900; }
.ug-hero p { margin: 0 0 14px; font-weight: 700; font-size: 15px; line-height: 1.5; }
.ug-toc { display: flex; flex-wrap: wrap; gap: 8px; }
.ug-toc button { background: #fff; color: ${K}; border: 2.5px solid ${K}; border-radius: 999px; padding: 6px 12px;
  font: 900 13px 'Nunito', sans-serif; cursor: pointer; box-shadow: 2px 2px 0 ${K}; }
.ug-toc button:active { transform: translate(2px,2px); box-shadow: none; }
.ug-sec { background: #fff; border: 3px solid ${K}; border-radius: 22px; box-shadow: 5px 5px 0 ${K};
  margin-bottom: 22px; overflow: hidden; scroll-margin-top: 70px; }
.ug-sechead { padding: 16px 20px; border-bottom: 3px solid ${K}; }
.ug-sechead h3 { margin: 0; font-size: 21px; font-weight: 900; }
.ug-sechead p { margin: 4px 0 0; font-weight: 700; font-size: 14px; }
.ug-block { display: grid; grid-template-columns: 300px 1fr; gap: 22px; padding: 20px; align-items: start; }
.ug-block + .ug-block { border-top: 2px dashed #e5dccb; }
.ug-block h4 { margin: 2px 0 10px; font-size: 17px; font-weight: 900; }
.ug-steps { list-style: none; margin: 0; padding: 0; display: flex; flex-direction: column; gap: 10px; }
.ug-steps li { display: flex; gap: 10px; align-items: flex-start; font-size: 15px; font-weight: 600; line-height: 1.5; }
.ug-steps li .ug-num { margin-top: 1px; }
.ug-more { margin: 10px 0 0; padding: 0 0 0 4px; list-style: none; display: flex; flex-direction: column; gap: 8px; }
.ug-more li { font-size: 15px; font-weight: 600; line-height: 1.5; }
.ug-more li::before { content: "•"; color: ${O}; font-weight: 900; margin-right: 8px; }
.ug-num { flex-shrink: 0; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%;
  background: ${O}; color: #fff; border: 2px solid ${K}; font-weight: 900; line-height: 1; }
.ug-tip { margin-top: 14px; background: ${CREAM}; border: 2px solid ${K}; border-radius: 14px; padding: 10px 12px;
  font-size: 14px; font-weight: 600; line-height: 1.5; }
.ug-shot { position: relative; width: 100%; border: 3px solid ${K}; border-radius: 18px; overflow: hidden;
  box-shadow: 4px 4px 0 ${K}; background: ${CREAM}; }
.ug-shot img { position: absolute; inset: 0; width: 100%; height: 100%; display: block; }
.ug-box { position: absolute; border: 2.5px dashed ${O}; border-radius: 8px; box-shadow: 0 0 0 2px rgba(255,255,255,.75); pointer-events: none; }
.ug-pin { position: absolute; pointer-events: none; }
.ug-extra { margin: 0 20px 20px; background: ${CREAM}; border: 2.5px solid ${K}; border-radius: 16px; padding: 14px 16px; }
.ug-extra h4 { margin: 0 0 8px; font-size: 16px; font-weight: 900; }
.ug-extra p, .ug-plain p { margin: 0 0 8px; font-size: 15px; font-weight: 600; line-height: 1.5; }
.ug-extra p:last-child, .ug-plain p:last-child { margin-bottom: 0; }
.ug-plain { padding: 18px 20px; }
.ug-faq details { border-top: 2px dashed #e5dccb; padding: 12px 20px; }
.ug-faq details:first-child { border-top: none; }
.ug-faq summary { font-weight: 900; font-size: 15px; cursor: pointer; list-style: none; display: flex; justify-content: space-between; gap: 10px; }
.ug-faq summary::-webkit-details-marker { display: none; }
.ug-faq summary::after { content: "＋"; color: ${O}; font-weight: 900; }
.ug-faq details[open] summary::after { content: "－"; }
.ug-faq details p { margin: 8px 0 0; font-size: 15px; font-weight: 600; line-height: 1.5; }
.ug-top { display: block; margin: 0 auto 30px; background: ${Y}; border: 3px solid ${K}; border-radius: 999px;
  padding: 10px 22px; font: 900 14px 'Nunito', sans-serif; box-shadow: 3px 3px 0 ${K}; cursor: pointer; color: ${K}; }
@media (max-width: 768px) {
  .ug-hero { border-radius: 18px; padding: 18px 16px 14px; }
  .ug-hero h2 { font-size: 22px; }
  .ug-block { grid-template-columns: 1fr; gap: 16px; padding: 16px; }
  .ug-block .ug-shot { max-width: 340px; margin: 0 auto; }
  .ug-sechead { padding: 14px 16px; }
  .ug-sechead h3 { font-size: 19px; }
  .ug-extra { margin: 0 16px 16px; }
  .ug-plain { padding: 16px; }
  .ug-faq details { padding: 12px 16px; }
}
`;

export default function UserGuide() {
  const jump = id => document.getElementById("ug-" + id)?.scrollIntoView({ behavior: "smooth", block: "start" });
  const toc = [...SECTIONS.map(s => [s.id, s.emoji, s.title.split(":")[0]]), ["together", "🤝", "Planning together"], ["faq", "❓", "Questions"]];
  return (
    <div className="ug">
      <style>{CSS}</style>
      <div className="ug-hero">
        <h2>📖 How to use WanderBoard</h2>
        <p>WanderBoard is where our group plans the trip together: a wish list of places, a day-by-day plan everyone can shuffle, and all the bookings in one spot. Here's a quick tour. The orange numbers on each picture match the steps beside it.</p>
        <div className="ug-toc">
          {toc.map(([id, e, t]) => <button key={id} onClick={() => jump(id)}>{e} {t}</button>)}
        </div>
      </div>

      {SECTIONS.map(sec => (
        <section key={sec.id} id={"ug-" + sec.id} className="ug-sec">
          <div className="ug-sechead" style={{ background: sec.color }}>
            <h3>{sec.emoji} {sec.title}</h3>
            <p>{sec.intro}</p>
          </div>
          {sec.blocks.map(b => (
            <div key={b.shot} className="ug-block">
              <Shot name={b.shot} alt={b.title} />
              <div>
                <h4>{b.title}</h4>
                <ol className="ug-steps">
                  {b.steps.map((t, i) => <li key={i}><Num n={i + 1} /><span><Rich text={t} /></span></li>)}
                </ol>
                {b.more && <ul className="ug-more">{b.more.map((t, i) => <li key={i}><Rich text={t} /></li>)}</ul>}
                {b.tip && <div className="ug-tip">💡 <Rich text={b.tip} /></div>}
              </div>
            </div>
          ))}
          {sec.extra && (
            <div className="ug-extra">
              <h4>{sec.extra.title}</h4>
              {sec.extra.body.map((t, i) => <p key={i}><Rich text={t} /></p>)}
            </div>
          )}
        </section>
      ))}

      <section id="ug-together" className="ug-sec">
        <div className="ug-sechead" style={{ background: "#C77DFF" }}>
          <h3>🤝 Planning together</h3>
          <p>Everyone can add, vote and move things at the same time.</p>
        </div>
        <div className="ug-plain">{TOGETHER.map((t, i) => <p key={i}><Rich text={t} /></p>)}</div>
      </section>

      <section id="ug-faq" className="ug-sec ug-faq">
        <div className="ug-sechead" style={{ background: Y }}>
          <h3>❓ Questions</h3>
        </div>
        <div>
          {FAQ.map(([q, a], i) => (
            <details key={i}><summary>{q}</summary><p><Rich text={a} /></p></details>
          ))}
        </div>
      </section>

      <button className="ug-top" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>↑ Back to top</button>
    </div>
  );
}
