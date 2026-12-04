-- Private client downloads: PDFs live in a private storage bucket.
-- Emails carry signed links that expire after 14 days.
insert into storage.buckets (id, name, public) values ('client-downloads', 'client-downloads', false)
on conflict (id) do update set public = false;

drop policy if exists "admin client downloads" on storage.objects;
create policy "admin client downloads" on storage.objects for all to authenticated
  using (bucket_id = 'client-downloads' and public.is_admin())
  with check (bucket_id = 'client-downloads' and public.is_admin());

-- What each kind of client receives. Edit in the Business Portal > Email Marketing.
insert into public.settings (key, value) values ('client_downloads', $json$
{
  "link_days": 14,
  "kits": {
    "bookclub": {
      "name": "Book Club Kit",
      "subject": "Your Cut the Crap Leadership book club kit",
      "intro": "Thank you for registering your book club. Everything you need to host great conversations is below.",
      "auto": true,
      "files": [
        {"title": "Discussion Guide (10 sessions)", "path": "book-club-discussion-guide.pdf"},
        {"title": "Book Club Leader's Guide", "path": "book-club-leaders-guide.pdf"},
        {"title": "Reading & Action Tracker", "path": "book-club-reading-and-action-tracker.pdf"}
      ],
      "after": "Need copies for your group? Order 10 or more through the Bulk Orders page for group pricing. Want Karen to visit your club virtually? Just reply to this email with two or three dates."
    },
    "audit": {
      "name": "The CRAP Audit Workshop",
      "subject": "Your CRAP Audit workshop materials",
      "intro": "Here are the materials for your CRAP Audit workshop. Please share the participant workbook with everyone attending.",
      "files": [
        {"title": "The CRAP Audit Participant Workbook", "path": "the-crap-audit-participant-workbook.pdf"},
        {"title": "Pre-Session Survey", "path": "pre-session-survey.pdf"}
      ],
      "after": ""
    },
    "retreat": {
      "name": "Leadership Team Retreat",
      "subject": "Your Leadership Team Retreat materials",
      "intro": "Here are the materials for your Leadership Team Retreat. Please share the workbook with each leader attending.",
      "files": [
        {"title": "Leadership Team Retreat Participant Workbook", "path": "leadership-team-retreat-participant-workbook.pdf"},
        {"title": "Pre-Session Survey", "path": "pre-session-survey.pdf"}
      ],
      "after": ""
    },
    "challenge": {
      "name": "The 30-Day Challenge",
      "subject": "Your 30-Day Challenge workbook",
      "intro": "Welcome to the 30-Day Challenge. Your workbook has every daily prompt, your weekly check-ins and your Day 30 report.",
      "files": [
        {"title": "The 30-Day Challenge Participant Workbook", "path": "the-30-day-challenge-participant-workbook.pdf"}
      ],
      "after": ""
    },
    "coaching": {
      "name": "Coaching",
      "subject": "Welcome to coaching: your welcome packet",
      "intro": "I'm glad we're working together. Please complete the intake and the CRAP self-check in your welcome packet before our first session.",
      "files": [
        {"title": "Coaching Welcome Packet", "path": "coaching-welcome-packet.pdf"}
      ],
      "after": ""
    },
    "speaking": {
      "name": "Speaking Event",
      "subject": "Your audience takeaway from Dr. Karen Hamilton",
      "intro": "Thank you for having me. Here is the takeaway handout for your audience. Feel free to share it with everyone who attended.",
      "files": [
        {"title": "Audience Takeaway Handout", "path": "speaking-audience-takeaway.pdf"},
        {"title": "Session Evaluation", "path": "session-evaluation.pdf"}
      ],
      "after": ""
    }
  }
}
$json$::jsonb)
on conflict (key) do nothing;
