-- Automatic replies to speaking, workshop and coaching inquiries, with prices.
-- Prices are NOT shown on the website; they go only in this email.
-- Edit them in the Business Portal > Email Marketing > Inquiry auto-replies.
insert into public.settings (key, value) values ('inquiry_replies', $json$
{
  "enabled": true,
  "booking_url": "https://calendar.app.google/11XNmBU3vB7Axv6A8",
  "footer_note": "Nonprofit, church and education organizations receive 15% off. Copies of Cut the Crap Leadership can be added for your group at bulk pricing (10 or more copies, 10% to 30% off).",
  "speaking": {
    "label": "speaking",
    "intro": "Every talk is tailored to your audience, with real stories and one clear framework your people can use on Monday morning.",
    "items": [
      ["Signature keynote, in person", "$5,000", "45 to 60 minutes, tailored to your event"],
      ["Virtual keynote", "$2,500", "45 to 60 minutes, live online"],
      ["Breakout or workshop-style session", "$3,000", "60 to 90 minutes, interactive"],
      ["Panel or fireside chat", "$1,500", ""]
    ],
    "note": "Travel and lodging are added for events outside Middle Tennessee."
  },
  "workshops": {
    "label": "team workshops",
    "intro": "Hands-on sessions that turn the book into decisions your team actually makes. Your team leaves with a shared language, a prioritized list of what to cut first, clear owners and a plan.",
    "items": [
      ["The CRAP Audit, 60 minutes (virtual)", "$1,500", "Up to 30 people"],
      ["The CRAP Audit, half day", "$4,500", "Up to 30 people, participant workbooks included"],
      ["Leadership Team Retreat, 1 day", "$8,500", "Senior teams, workbooks included"],
      ["Leadership Team Retreat, 2 days", "$14,000", "Senior teams, workbooks included"],
      ["The 30-Day Challenge series", "$6,500", "5 guided sessions over 30 days, up to 30 people"]
    ],
    "note": "Travel and lodging are added for in-person sessions outside Middle Tennessee."
  },
  "coaching": {
    "label": "coaching",
    "intro": "Candid, practical coaching focused on your goals, your decisions and the specific CRAP in your way.",
    "items": [
      ["Executive coaching, 3 months", "$3,000", "6 one-on-one sessions plus email support"],
      ["Leadership cohort, 8 weeks", "$1,200 per person", "Small group with peer accountability"],
      ["Emerging leaders, 6 sessions", "$1,500", "For new managers and rising leaders"],
      ["Single strategy session", "$450", "90 minutes"]
    ],
    "note": ""
  }
}
$json$::jsonb)
on conflict (key) do nothing;
