import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { notifications } from '@/db/schema';
import { eq, like, and, or } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    // Single record fetch
    if (id) {
      if (!id || isNaN(parseInt(id))) {
        return NextResponse.json({ 
          error: "Valid ID is required",
          code: "INVALID_ID" 
        }, { status: 400 });
      }

      const notification = await db.select()
        .from(notifications)
        .where(eq(notifications.id, parseInt(id)))
        .limit(1);

      if (notification.length === 0) {
        return NextResponse.json({ error: 'Notification not found' }, { status: 404 });
      }

      return NextResponse.json(notification[0], { status: 200 });
    }

    // List with pagination, search, and filtering
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');
    const search = searchParams.get('search');
    const userId = searchParams.get('userId');
    const readFilter = searchParams.get('read');

    let query = db.select().from(notifications);

    // Build conditions
    const conditions = [];

    if (userId) {
      conditions.push(eq(notifications.userId, userId));
    }

    if (search) {
      conditions.push(
        or(
          like(notifications.title, `%${search}%`),
          like(notifications.message, `%${search}%`)
        )!
      );
    }

    if (readFilter !== null) {
      const readBoolean = readFilter === 'true' ? 1 : 0;
      conditions.push(eq(notifications.read, readBoolean));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const results = await query.limit(limit).offset(offset);

    return NextResponse.json(results, { status: 200 });
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error 
    }, { status: 500 });
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { userId, title, message, read } = body;

    // Validate required fields
    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      return NextResponse.json({ 
        error: "User ID is required",
        code: "MISSING_USER_ID" 
      }, { status: 400 });
    }

    if (!title) {
      return NextResponse.json({ 
        error: "Title is required",
        code: "MISSING_TITLE" 
      }, { status: 400 });
    }

    if (!message) {
      return NextResponse.json({ 
        error: "Message is required",
        code: "MISSING_MESSAGE" 
      }, { status: 400 });
    }

    // Sanitize inputs
    const sanitizedTitle = title.trim();
    const sanitizedMessage = message.trim();

    if (!sanitizedTitle) {
      return NextResponse.json({ 
        error: "Title cannot be empty",
        code: "EMPTY_TITLE" 
      }, { status: 400 });
    }

    if (!sanitizedMessage) {
      return NextResponse.json({ 
        error: "Message cannot be empty",
        code: "EMPTY_MESSAGE" 
      }, { status: 400 });
    }

    // Create notification with auto-generated fields
    const newNotification = await db.insert(notifications)
      .values({
        userId: userId.trim(),
        title: sanitizedTitle,
        message: sanitizedMessage,
        read: read !== undefined ? (read ? 1 : 0) : 0,
        createdAt: new Date().toISOString()
      })
      .returning();

    return NextResponse.json(newNotification[0], { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error 
    }, { status: 500 });
  }
}

export async function PUT(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json({ 
        error: "Valid ID is required",
        code: "INVALID_ID" 
      }, { status: 400 });
    }

    const body = await request.json();

    // Check if notification exists
    const existing = await db.select()
      .from(notifications)
      .where(eq(notifications.id, parseInt(id)))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ error: 'Notification not found' }, { status: 404 });
    }

    const { userId, title, message, read } = body;

    // Build update object with only provided fields
    const updates: Record<string, any> = {};

    if (userId !== undefined) {
      if (typeof userId !== 'string' || userId.trim() === '') {
        return NextResponse.json({ 
          error: "User ID must be a non-empty string",
          code: "INVALID_USER_ID" 
        }, { status: 400 });
      }
      updates.userId = userId.trim();
    }

    if (title !== undefined) {
      const sanitizedTitle = title.trim();
      if (!sanitizedTitle) {
        return NextResponse.json({ 
          error: "Title cannot be empty",
          code: "EMPTY_TITLE" 
        }, { status: 400 });
      }
      updates.title = sanitizedTitle;
    }

    if (message !== undefined) {
      const sanitizedMessage = message.trim();
      if (!sanitizedMessage) {
        return NextResponse.json({ 
          error: "Message cannot be empty",
          code: "EMPTY_MESSAGE" 
        }, { status: 400 });
      }
      updates.message = sanitizedMessage;
    }

    if (read !== undefined) {
      updates.read = read ? 1 : 0;
    }

    // Update notification
    const updated = await db.update(notifications)
      .set(updates)
      .where(eq(notifications.id, parseInt(id)))
      .returning();

    if (updated.length === 0) {
      return NextResponse.json({ error: 'Notification not found' }, { status: 404 });
    }

    return NextResponse.json(updated[0], { status: 200 });
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error 
    }, { status: 500 });
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json({ 
        error: "Valid ID is required",
        code: "INVALID_ID" 
      }, { status: 400 });
    }

    // Check if notification exists
    const existing = await db.select()
      .from(notifications)
      .where(eq(notifications.id, parseInt(id)))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ error: 'Notification not found' }, { status: 404 });
    }

    // Delete notification
    const deleted = await db.delete(notifications)
      .where(eq(notifications.id, parseInt(id)))
      .returning();

    if (deleted.length === 0) {
      return NextResponse.json({ error: 'Notification not found' }, { status: 404 });
    }

    return NextResponse.json({ 
      message: 'Notification deleted successfully',
      notification: deleted[0]
    }, { status: 200 });
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error 
    }, { status: 500 });
  }
}