import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";
import { connectDB } from "@/lib/mongodb";
import Issue from "@/models/Issue";
import { getUserFromRequest } from "@/lib/auth";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid issue ID." }, { status: 400 });
    }

    const body = await req.json();
    const { title, description, priority, status } = body;

    const updates: Record<string, string> = {};

    if (title !== undefined) {
      if (typeof title !== "string" || title.trim().length < 3) {
        return NextResponse.json(
          { error: "Title must be at least 3 characters." },
          { status: 400 }
        );
      }
      updates.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string" || !description.trim()) {
        return NextResponse.json(
          { error: "Description cannot be empty." },
          { status: 400 }
        );
      }
      updates.description = description.trim();
    }

    if (priority !== undefined) {
      if (!["Low", "Medium", "High"].includes(priority)) {
        return NextResponse.json(
          { error: "Invalid priority value." },
          { status: 400 }
        );
      }
      updates.priority = priority;
    }

    if (status !== undefined) {
      if (!["Open", "In Progress", "Resolved"].includes(status)) {
        return NextResponse.json(
          { error: "Invalid status value." },
          { status: 400 }
        );
      }
      updates.status = status;
    }

    await connectDB();

    // Atomic ownership check: only updates if _id matches AND userId matches authenticated user
    const updatedIssue = await Issue.findOneAndUpdate(
      { _id: id, userId: user.userId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updatedIssue) {
      return NextResponse.json(
        { error: "Issue not found or you do not have permission to edit it." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Issue updated successfully", issue: updatedIssue },
      { status: 200 }
    );
  } catch (error) {
    console.error("PATCH /api/issues/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to update issue." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const user = await getUserFromRequest(req);
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ error: "Invalid issue ID." }, { status: 400 });
    }

    await connectDB();

    // Atomic ownership check: only deletes if _id matches AND userId matches authenticated user
    const deletedIssue = await Issue.findOneAndDelete({
      _id: id,
      userId: user.userId,
    });

    if (!deletedIssue) {
      return NextResponse.json(
        { error: "Issue not found or you do not have permission to delete it." },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Issue deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("DELETE /api/issues/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete issue." },
      { status: 500 }
    );
  }
}
