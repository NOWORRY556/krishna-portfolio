import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { userActivity } from '@/db/schema';
import { eq, like, and, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    // Single record fetch
    if (id) {
      if (isNaN(parseInt(id))) {
        return NextResponse.json({ 
          error: "Valid ID is required",
          code: "INVALID_ID" 
        }, { status: 400 });
      }

      const record = await db.select()
        .from(userActivity)
        .where(eq(userActivity.id, parseInt(id)))
        .limit(1);

      if (record.length === 0) {
        return NextResponse.json({ 
          error: 'User activity record not found',
          code: 'NOT_FOUND' 
        }, { status: 404 });
      }

      return NextResponse.json(record[0], { status: 200 });
    }

    // List with pagination, search, and filtering
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');
    const search = searchParams.get('search');
    const filterUserId = searchParams.get('userId');

    let query = db.select().from(userActivity);

    // Build conditions
    const conditions = [];

    if (search) {
      conditions.push(like(userActivity.activityType, `%${search}%`));
    }

    if (filterUserId) {
      conditions.push(eq(userActivity.userId, filterUserId));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const results = await query
      .orderBy(desc(userActivity.createdAt))
      .limit(limit)
      .offset(offset);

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
    const { userId, activityType, description } = body;

    // Validate required fields
    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      return NextResponse.json({ 
        error: "User ID is required",
        code: "MISSING_USER_ID" 
      }, { status: 400 });
    }

    if (!activityType || typeof activityType !== 'string' || activityType.trim() === '') {
      return NextResponse.json({ 
        error: "Activity type is required and must be a non-empty string",
        code: "MISSING_ACTIVITY_TYPE" 
      }, { status: 400 });
    }

    // Prepare insert data
    const insertData = {
      userId: userId.trim(),
      activityType: activityType.trim(),
      description: description ? description.trim() : null,
      createdAt: new Date().toISOString()
    };

    const newRecord = await db.insert(userActivity)
      .values(insertData)
      .returning();

    return NextResponse.json(newRecord[0], { status: 201 });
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

    // Check if record exists
    const existingRecord = await db.select()
      .from(userActivity)
      .where(eq(userActivity.id, parseInt(id)))
      .limit(1);

    if (existingRecord.length === 0) {
      return NextResponse.json({ 
        error: 'User activity record not found',
        code: 'NOT_FOUND' 
      }, { status: 404 });
    }

    const { userId, activityType, description } = body;

    // Prepare update data
    const updateData: Record<string, any> = {};

    if (userId !== undefined) {
      if (typeof userId !== 'string' || userId.trim() === '') {
        return NextResponse.json({ 
          error: "User ID must be a non-empty string",
          code: "INVALID_USER_ID" 
        }, { status: 400 });
      }
      updateData.userId = userId.trim();
    }

    if (activityType !== undefined) {
      if (typeof activityType !== 'string' || activityType.trim() === '') {
        return NextResponse.json({ 
          error: "Activity type must be a non-empty string",
          code: "INVALID_ACTIVITY_TYPE" 
        }, { status: 400 });
      }
      updateData.activityType = activityType.trim();
    }

    if (description !== undefined) {
      updateData.description = description ? description.trim() : null;
    }

    // Only update if there are fields to update
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(existingRecord[0], { status: 200 });
    }

    const updated = await db.update(userActivity)
      .set(updateData)
      .where(eq(userActivity.id, parseInt(id)))
      .returning();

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

    // Check if record exists
    const existingRecord = await db.select()
      .from(userActivity)
      .where(eq(userActivity.id, parseInt(id)))
      .limit(1);

    if (existingRecord.length === 0) {
      return NextResponse.json({ 
        error: 'User activity record not found',
        code: 'NOT_FOUND' 
      }, { status: 404 });
    }

    const deleted = await db.delete(userActivity)
      .where(eq(userActivity.id, parseInt(id)))
      .returning();

    return NextResponse.json({ 
      message: 'User activity record deleted successfully',
      deletedRecord: deleted[0]
    }, { status: 200 });
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error 
    }, { status: 500 });
  }
}