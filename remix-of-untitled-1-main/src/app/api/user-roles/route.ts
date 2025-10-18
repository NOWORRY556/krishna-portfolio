import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { userRoles, user } from '@/db/schema';
import { eq, like, and } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (id) {
      if (!id || isNaN(parseInt(id))) {
        return NextResponse.json({ 
          error: "Valid ID is required",
          code: "INVALID_ID" 
        }, { status: 400 });
      }

      const record = await db.select()
        .from(userRoles)
        .where(eq(userRoles.id, parseInt(id)))
        .limit(1);

      if (record.length === 0) {
        return NextResponse.json({ 
          error: 'User role not found',
          code: 'NOT_FOUND' 
        }, { status: 404 });
      }

      return NextResponse.json(record[0], { status: 200 });
    }

    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');
    const search = searchParams.get('search');

    let query = db.select().from(userRoles);

    if (search) {
      query = query.where(like(userRoles.role, `%${search}%`));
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
    const { userId, role } = body;

    if (!userId) {
      return NextResponse.json({ 
        error: "userId is required",
        code: "MISSING_USER_ID" 
      }, { status: 400 });
    }

    if (!role) {
      return NextResponse.json({ 
        error: "role is required",
        code: "MISSING_ROLE" 
      }, { status: 400 });
    }

    if (role !== 'admin' && role !== 'user') {
      return NextResponse.json({ 
        error: "role must be 'admin' or 'user'",
        code: "INVALID_ROLE" 
      }, { status: 400 });
    }

    const userExists = await db.select()
      .from(user)
      .where(eq(user.id, userId))
      .limit(1);

    if (userExists.length === 0) {
      return NextResponse.json({ 
        error: "User with provided userId does not exist",
        code: "USER_NOT_FOUND" 
      }, { status: 400 });
    }

    const newUserRole = await db.insert(userRoles)
      .values({
        userId: userId,
        role: role,
        createdAt: new Date().toISOString()
      })
      .returning();

    return NextResponse.json(newUserRole[0], { status: 201 });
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
    const { userId, role } = body;

    if (role && role !== 'admin' && role !== 'user') {
      return NextResponse.json({ 
        error: "role must be 'admin' or 'user'",
        code: "INVALID_ROLE" 
      }, { status: 400 });
    }

    if (userId) {
      const userExists = await db.select()
        .from(user)
        .where(eq(user.id, userId))
        .limit(1);

      if (userExists.length === 0) {
        return NextResponse.json({ 
          error: "User with provided userId does not exist",
          code: "USER_NOT_FOUND" 
        }, { status: 400 });
      }
    }

    const existing = await db.select()
      .from(userRoles)
      .where(eq(userRoles.id, parseInt(id)))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ 
        error: 'User role not found',
        code: 'NOT_FOUND' 
      }, { status: 404 });
    }

    const updates: { userId?: string; role?: string } = {};
    if (userId !== undefined) updates.userId = userId;
    if (role !== undefined) updates.role = role;

    const updated = await db.update(userRoles)
      .set(updates)
      .where(eq(userRoles.id, parseInt(id)))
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

    const existing = await db.select()
      .from(userRoles)
      .where(eq(userRoles.id, parseInt(id)))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json({ 
        error: 'User role not found',
        code: 'NOT_FOUND' 
      }, { status: 404 });
    }

    const deleted = await db.delete(userRoles)
      .where(eq(userRoles.id, parseInt(id)))
      .returning();

    return NextResponse.json({ 
      message: 'User role deleted successfully',
      deleted: deleted[0]
    }, { status: 200 });
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json({ 
      error: 'Internal server error: ' + error 
    }, { status: 500 });
  }
}