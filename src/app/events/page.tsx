
import { connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabase-admin";
import EventsExperience, { type EventItem } from "./EventsExperience";

export default async function EventsPage() {
  await connection();

  const { data, error } = await supabaseAdmin
    .from("events")
    .select(
      "slug, title, category, description, event_date, event_time, location, event_status, created_at"
    )
    .in("event_status", ["upcoming", "completed"])
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Public events query failed:", error.message);
  }

  const events: EventItem[] = data ?? [];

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
