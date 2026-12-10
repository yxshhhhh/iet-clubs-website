
import "server-only";

import { connection, NextResponse } from "next/server";
import {
  Document,
  HeadingLevel,
  PageOrientation,
  Packer,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  WidthType,
} from "docx";

import { getStaff } from "@/lib/staff-auth";
import { supabaseAdmin } from "@/lib/supabase-admin";


const PAGE_SIZE = 500;
const MAX_REGISTRATIONS = 10000;

type EventRecord = {
  slug: string;
  title: string;
  club_slug: string;
};

type Registration = {
  id: string;
  event_slug: string;
  full_name: string;
  student_id: string;
  email: string;
  phone: string | null;
  department: string;
  year_of_study: string;
  status: string;
  created_at: string;
};

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN");
}

function cell(text: string, bold = false): TableCell {
  return new TableCell({
    children: [
      new Paragraph({
        children: [
          new TextRun({
            text,
            bold,
            size: 16,
          }),
        ],
      }),
    ],
  });
}

export async function GET(request: Request) {
  await connection();
  try {
    const staff = await getStaff();

    if (!staff) {
      return NextResponse.json(
        { error: "You are not authorized to export registrations." },
        { status: 401 },
      );
    }

    const { searchParams } = new URL(request.url);
    const eventSlug = (searchParams.get("event") ?? "").trim();

    if (eventSlug.length > 100) {
      return NextResponse.json(
        { error: "Invalid event selection." },
        { status: 400 },
      );
    }

    let eventsQuery = supabaseAdmin
      .from("events")
      .select("slug, title, club_slug")
      .order("created_at", { ascending: false });

    if (staff.role !== "admin") {
      if (!staff.clubSlugs?.length) {
        eventsQuery = eventsQuery.eq("club_slug", "__no_assigned_club__");
      } else {
        eventsQuery = eventsQuery.in("club_slug", staff.clubSlugs);
      }
    }

    const { data: events, error: eventsError } = await eventsQuery;

    if (eventsError) {
      console.error("Registration export event lookup failed:", eventsError);

      return NextResponse.json(
        { error: "Could not load your accessible events." },
        { status: 500 },
      );
    }

    const accessibleEvents = (events ?? []) as EventRecord[];
    const accessibleSlugs = accessibleEvents.map((event) => event.slug);

    if (eventSlug && !accessibleSlugs.includes(eventSlug)) {
      return NextResponse.json(
        { error: "This event is not available to your account." },
        { status: 403 },
      );
    }

    const selectedEvents = eventSlug
      ? accessibleEvents.filter((event) => event.slug === eventSlug)
      : accessibleEvents;

    const selectedSlugs = selectedEvents.map((event) => event.slug);

    let registrations: Registration[] = [];

    if (selectedSlugs.length > 0) {
      let countQuery = supabaseAdmin
        .from("event_registrations")
        .select("id", { count: "exact", head: true })
        .in("event_slug", selectedSlugs);

      if (eventSlug) {
        countQuery = countQuery.eq("event_slug", eventSlug);
      }

      const { count, error: countError } = await countQuery;

      if (countError) {
        console.error("Registration export count failed:", countError);

        return NextResponse.json(
          { error: "Could not count registrations." },
          { status: 500 },
        );
      }

      const total = count ?? 0;

      if (total > MAX_REGISTRATIONS) {
        return NextResponse.json(
          {
            error: `This export contains ${total} registrations. The current limit is ${MAX_REGISTRATIONS}.`,
          },
          { status: 413 },
        );
      }

      for (let offset = 0; offset < total; offset += PAGE_SIZE) {
        let query = supabaseAdmin
          .from("event_registrations")
          .select(
            "id, event_slug, full_name, student_id, email, phone, department, year_of_study, status, created_at",
          )
          .in("event_slug", selectedSlugs)
          .order("created_at", { ascending: true })
          .range(
            offset,
            Math.min(offset + PAGE_SIZE - 1, total - 1),
          );

        if (eventSlug) {
          query = query.eq("event_slug", eventSlug);
        }

        const { data, error } = await query;

        if (error) {
          console.error("Registration export fetch failed:", error);

          return NextResponse.json(
            { error: "Could not load registrations for export." },
            { status: 500 },
          );
        }

        registrations.push(...((data ?? []) as Registration[]));
      }
    }

    const eventTitles = new Map(
      selectedEvents.map((event) => [event.slug, event.title]),
    );

    const reportTitle = eventSlug
      ? selectedEvents[0]?.title ?? "Event registrations"
      : "All accessible event registrations";

    const rows = [
      new TableRow({
        tableHeader: true,
        children: [
          cell("Student", true),
          cell("Student ID", true),
          cell("Email", true),
          cell("Phone", true),
          cell("Department", true),
          cell("Year", true),
          cell("Event", true),
          cell("Registered", true),
        ],
      }),
      ...registrations.map(
        (registration) =>
          new TableRow({
            children: [
              cell(registration.full_name || "—"),
              cell(registration.student_id || "—"),
              cell(registration.email || "—"),
              cell(registration.phone || "—"),
              cell(registration.department || "—"),
              cell(registration.year_of_study || "—"),
              cell(eventTitles.get(registration.event_slug) ?? registration.event_slug),
              cell(formatDate(registration.created_at)),
            ],
          }),
      ),
    ];

    const children = [
      new Paragraph({
        text: "Event Registration Report",
        heading: HeadingLevel.TITLE,
      }),
      new Paragraph({
        children: [
          new TextRun({ text: "Report: ", bold: true }),
          new TextRun(reportTitle),
        ],
      }),
      new Paragraph({
        children: [
          new TextRun({ text: "Generated: ", bold: true }),
          new TextRun(new Date().toLocaleString("en-IN")),
        ],
      }),
      new Paragraph({
        children: [
          new TextRun({ text: "Total registrations: ", bold: true }),
          new TextRun(String(registrations.length)),
        ],
      }),
      new Paragraph({ text: "" }),
    ];

    if (registrations.length > 0) {
      children.push(
        new Paragraph({
          text: "Registration Details",
          heading: HeadingLevel.HEADING_1,
        }),
      );
    } else {
      children.push(
        new Paragraph({
          text: "No registrations found for this selection.",
        }),
      );
    }

    const document = new Document({
      sections: [
        {
          properties: {
            page: {
              size: {
                orientation: PageOrientation.LANDSCAPE,
              },
              margin: {
                top: 600,
                bottom: 600,
                left: 500,
                right: 500,
              },
            },
          },
          children: [
            ...children,
            ...(registrations.length > 0
              ? [
                  new Table({
                    rows,
                    width: {
                      size: 100,
                      type: WidthType.PERCENTAGE,
                    },
                  }),
                ]
              : []),
          ],
        },
      ],
    });

    const buffer = await Packer.toBuffer(document);

    const filename = eventSlug
      ? `registrations-${eventSlug}.docx`
      : "all-event-registrations.docx";

    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "Content-Disposition": `attachment; filename="${filename}"`,
        "Cache-Control": "no-store",
      },
    });
  } catch (error) {
    console.error("Registration export failed:", error);

    return NextResponse.json(
      { error: "Something went wrong while generating the document." },
      { status: 500 },
    );
  }
}

