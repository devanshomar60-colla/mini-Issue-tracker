import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Issue from "@/models/Issue";
import { getUserFromRequest } from "@/lib/auth";

function escapeRegex(str: string) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function GET(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await connectDB();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status") || "";
    const priority = searchParams.get("priority") || "";

    // Strict ownership enforcement: users can only see their own issues
    const filter: Record<string, unknown> = { userId: user.userId };

    if (search) {
      filter.title = { $regex: escapeRegex(search), $options: "i" };
    }

    if (status && ["Open", "In Progress", "Resolved"].includes(status)) {
      filter.status = status;
    }

    if (priority && ["Low", "Medium", "High"].includes(priority)) {
      filter.priority = priority;
    }

    const issues = await Issue.find(filter).sort({ createdAt: -1 });

    return NextResponse.json({ issues }, { status: 200 });
  } catch (error) {
    console.error("GET /api/issues error:", error);
    return NextResponse.json(
      { error: "Failed to fetch issues." },
      { status: 500 }
    );
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { title, description, priority, status } = body;

    if (!title || typeof title !== "string" || title.trim().length < 3) {
      return NextResponse.json(
        { error: "Title is required and must be at least 3 characters." },
        { status: 400 }
      );
    }

    if (!description || typeof description !== "string" || !description.trim()) {
      return NextResponse.json(
        { error: "Description is required." },
        { status: 400 }
      );
    }

    const validPriorities = ["Low", "Medium", "High"];
    const validStatuses = ["Open", "In Progress", "Resolved"];

    const issuePriority = validPriorities.includes(priority) ? priority : "Medium";
    const issueStatus = validStatuses.includes(status) ? status : "Open";

    await connectDB();

    const newIssue = await Issue.create({
      title: title.trim(),
      description: description.trim(),
      priority: issuePriority,
      status: issueStatus,
      userId: user.userId,
    });

    return NextResponse.json(
      { message: "Issue created successfully", issue: newIssue },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/issues error:", error);
    return NextResponse.json(
      { error: "Failed to create issue." },
      { status: 500 }
    );
  }
}
