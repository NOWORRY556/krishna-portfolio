import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { analytics } from '@/db/schema';
import { eq, like, and, gte, lte, desc } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');

    // Single record fetch by ID
    if (id) {
      if (!id || isNaN(parseInt(id))) {
        return NextResponse.json(
          { 
            error: 'Valid ID is required',
            code: 'INVALID_ID'
          },
          { status: 400 }
        );
      }

      const record = await db.select()
        .from(analytics)
        .where(eq(analytics.id, parseInt(id)))
        .limit(1);

      if (record.length === 0) {
        return NextResponse.json(
          { error: 'Analytics record not found' },
          { status: 404 }
        );
      }

      return NextResponse.json(record[0], { status: 200 });
    }

    // List with pagination, search, and filtering
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');
    const search = searchParams.get('search');
    const metricName = searchParams.get('metricName');
    const startDate = searchParams.get('startDate');
    const endDate = searchParams.get('endDate');

    let query = db.select().from(analytics);

    // Build where conditions
    const conditions = [];

    if (search) {
      conditions.push(like(analytics.metricName, `%${search}%`));
    }

    if (metricName) {
      conditions.push(eq(analytics.metricName, metricName));
    }

    if (startDate) {
      conditions.push(gte(analytics.date, startDate));
    }

    if (endDate) {
      conditions.push(lte(analytics.date, endDate));
    }

    if (conditions.length > 0) {
      query = query.where(and(...conditions));
    }

    const results = await query
      .orderBy(desc(analytics.date))
      .limit(limit)
      .offset(offset);

    return NextResponse.json(results, { status: 200 });
  } catch (error) {
    console.error('GET error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { metricName, metricValue, date } = body;

    // Validate required fields
    if (!metricName) {
      return NextResponse.json(
        {
          error: 'metricName is required',
          code: 'MISSING_METRIC_NAME'
        },
        { status: 400 }
      );
    }

    if (metricValue === undefined || metricValue === null) {
      return NextResponse.json(
        {
          error: 'metricValue is required',
          code: 'MISSING_METRIC_VALUE'
        },
        { status: 400 }
      );
    }

    if (typeof metricValue !== 'number' || isNaN(metricValue)) {
      return NextResponse.json(
        {
          error: 'metricValue must be a valid number',
          code: 'INVALID_METRIC_VALUE'
        },
        { status: 400 }
      );
    }

    if (!date) {
      return NextResponse.json(
        {
          error: 'date is required',
          code: 'MISSING_DATE'
        },
        { status: 400 }
      );
    }

    // Validate date format (YYYY-MM-DD)
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return NextResponse.json(
        {
          error: 'date must be in YYYY-MM-DD format',
          code: 'INVALID_DATE_FORMAT'
        },
        { status: 400 }
      );
    }

    // Validate date is a valid date
    const dateObj = new Date(date);
    if (isNaN(dateObj.getTime())) {
      return NextResponse.json(
        {
          error: 'date must be a valid date',
          code: 'INVALID_DATE'
        },
        { status: 400 }
      );
    }

    // Create new analytics record
    const newRecord = await db.insert(analytics)
      .values({
        metricName: metricName.trim(),
        metricValue: parseInt(metricValue),
        date: date.trim(),
        createdAt: new Date().toISOString()
      })
      .returning();

    return NextResponse.json(newRecord[0], { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');

    // Validate ID
    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        {
          error: 'Valid ID is required',
          code: 'INVALID_ID'
        },
        { status: 400 }
      );
    }

    // Check if record exists
    const existing = await db.select()
      .from(analytics)
      .where(eq(analytics.id, parseInt(id)))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json(
        { error: 'Analytics record not found' },
        { status: 404 }
      );
    }

    const body = await request.json();
    const { metricName, metricValue, date } = body;

    // Build update object with only provided fields
    const updates: {
      metricName?: string;
      metricValue?: number;
      date?: string;
    } = {};

    if (metricName !== undefined) {
      if (!metricName || metricName.trim() === '') {
        return NextResponse.json(
          {
            error: 'metricName cannot be empty',
            code: 'INVALID_METRIC_NAME'
          },
          { status: 400 }
        );
      }
      updates.metricName = metricName.trim();
    }

    if (metricValue !== undefined) {
      if (typeof metricValue !== 'number' || isNaN(metricValue)) {
        return NextResponse.json(
          {
            error: 'metricValue must be a valid number',
            code: 'INVALID_METRIC_VALUE'
          },
          { status: 400 }
        );
      }
      updates.metricValue = parseInt(metricValue);
    }

    if (date !== undefined) {
      if (!date || date.trim() === '') {
        return NextResponse.json(
          {
            error: 'date cannot be empty',
            code: 'INVALID_DATE'
          },
          { status: 400 }
        );
      }

      // Validate date format (YYYY-MM-DD)
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(date)) {
        return NextResponse.json(
          {
            error: 'date must be in YYYY-MM-DD format',
            code: 'INVALID_DATE_FORMAT'
          },
          { status: 400 }
        );
      }

      // Validate date is a valid date
      const dateObj = new Date(date);
      if (isNaN(dateObj.getTime())) {
        return NextResponse.json(
          {
            error: 'date must be a valid date',
            code: 'INVALID_DATE'
          },
          { status: 400 }
        );
      }

      updates.date = date.trim();
    }

    // Update record
    const updated = await db.update(analytics)
      .set(updates)
      .where(eq(analytics.id, parseInt(id)))
      .returning();

    return NextResponse.json(updated[0], { status: 200 });
  } catch (error) {
    console.error('PUT error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');

    // Validate ID
    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        {
          error: 'Valid ID is required',
          code: 'INVALID_ID'
        },
        { status: 400 }
      );
    }

    // Check if record exists
    const existing = await db.select()
      .from(analytics)
      .where(eq(analytics.id, parseInt(id)))
      .limit(1);

    if (existing.length === 0) {
      return NextResponse.json(
        { error: 'Analytics record not found' },
        { status: 404 }
      );
    }

    // Delete record
    const deleted = await db.delete(analytics)
      .where(eq(analytics.id, parseInt(id)))
      .returning();

    return NextResponse.json(
      {
        message: 'Analytics record deleted successfully',
        record: deleted[0]
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('DELETE error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}