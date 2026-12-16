import { connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import EventsExperience, { type EventItem } from "./EventsExperience";

const baseColumns =
  "slug, title, category, description, event_date, event_time, location, event_status, created_at";

function loadEvents(columns: string) {
  return supabaseAdmin
    .from("events")
    .select(columns)
    .in("event_status", ["upcoming", "completed"])
    .order("created_at", { ascending: false });
}

export default async function EventsPage() {
  await connection();

  // Try to load poster_url too; if that column is missing, fall back to the original query
  let result = await loadEvents(`${baseColumns}, poster_url`);

  if (result.error) {
    result = await loadEvents(baseColumns);
  }

  if (result.error) {
    console.error("Public events query failed:", result.error.message);
  }

  const events = (result.data ?? []) as unknown as EventItem[];

  const upcomingEvents = events.filter(
    (event) => event.event_status === "upcoming"
  );

  const pastEvents = events.filter(
    (event) => event.event_status === "completed"
  );

  return (
    <EventsExperience
      upcomingEvents={upcomingEvents}
      pastEvents={pastEvents}
    />
  );
}
