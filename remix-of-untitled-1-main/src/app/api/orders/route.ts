import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { orders, cart, products } from '@/db/schema';
import { eq, and, desc } from 'drizzle-orm';

const ALLOWED_STATUSES = ['pending', 'processing', 'shipped', 'delivered', 'cancelled'];

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');
    const userId = searchParams.get('userId');
    const status = searchParams.get('status');
    const limit = Math.min(parseInt(searchParams.get('limit') || '10'), 100);
    const offset = parseInt(searchParams.get('offset') || '0');

    // Single order by ID
    if (id) {
      const orderId = parseInt(id);
      if (isNaN(orderId)) {
        return NextResponse.json(
          { error: 'Valid ID is required', code: 'INVALID_ID' },
          { status: 400 }
        );
      }

      const order = await db
        .select()
        .from(orders)
        .where(eq(orders.id, orderId))
        .limit(1);

      if (order.length === 0) {
        return NextResponse.json(
          { error: 'Order not found', code: 'ORDER_NOT_FOUND' },
          { status: 404 }
        );
      }

      return NextResponse.json(order[0], { status: 200 });
    }

    // List orders - userId is required
    if (!userId) {
      return NextResponse.json(
        { error: 'User ID is required', code: 'MISSING_USER_ID' },
        { status: 400 }
      );
    }

    let conditions = [eq(orders.userId, userId)];

    // Optional status filter
    if (status) {
      if (!ALLOWED_STATUSES.includes(status)) {
        return NextResponse.json(
          { error: 'Invalid status value', code: 'INVALID_STATUS' },
          { status: 400 }
        );
      }
      conditions.push(eq(orders.status, status));
    }

    const userOrders = await db
      .select()
      .from(orders)
      .where(and(...conditions))
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset);

    return NextResponse.json(userOrders, { status: 200 });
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
    const { userId, shippingAddress, cartItems } = body;

    // Validation
    if (!userId || typeof userId !== 'string' || userId.trim() === '') {
      return NextResponse.json(
        { error: 'Valid user ID is required', code: 'MISSING_USER_ID' },
        { status: 400 }
      );
    }

    if (!shippingAddress || typeof shippingAddress !== 'string' || shippingAddress.trim() === '') {
      return NextResponse.json(
        { error: 'Shipping address is required', code: 'MISSING_SHIPPING_ADDRESS' },
        { status: 400 }
      );
    }

    let orderTotal = 0;
    let itemsToProcess = cartItems;

    // If cartItems not provided, fetch from cart table
    if (!itemsToProcess || itemsToProcess.length === 0) {
      const userCartItems = await db
        .select({
          id: cart.id,
          productId: cart.productId,
          quantity: cart.quantity,
          price: products.price,
          productName: products.name,
        })
        .from(cart)
        .innerJoin(products, eq(cart.productId, products.id))
        .where(eq(cart.userId, userId));

      if (userCartItems.length === 0) {
        return NextResponse.json(
          { error: 'Cart is empty', code: 'EMPTY_CART' },
          { status: 400 }
        );
      }

      itemsToProcess = userCartItems;
    }

    // Validate cart is not empty
    if (itemsToProcess.length === 0) {
      return NextResponse.json(
        { error: 'Cart is empty', code: 'EMPTY_CART' },
        { status: 400 }
      );
    }

    // Calculate total from cart items
    for (const item of itemsToProcess) {
      const itemTotal = item.quantity * item.price;
      orderTotal += itemTotal;
    }

    // Validate total is positive
    if (orderTotal <= 0) {
      return NextResponse.json(
        { error: 'Order total must be positive', code: 'INVALID_TOTAL' },
        { status: 400 }
      );
    }

    const now = new Date().toISOString();

    // Create order
    const newOrder = await db
      .insert(orders)
      .values({
        userId: userId.trim(),
        total: orderTotal,
        status: 'pending',
        shippingAddress: shippingAddress.trim(),
        createdAt: now,
        updatedAt: now,
      })
      .returning();

    return NextResponse.json(newOrder[0], { status: 201 });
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

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { error: 'Valid ID is required', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const orderId = parseInt(id);
    const body = await request.json();
    const { status } = body;

    // Validate status is provided
    if (!status || typeof status !== 'string') {
      return NextResponse.json(
        { error: 'Status is required', code: 'MISSING_STATUS' },
        { status: 400 }
      );
    }

    // Validate status value
    if (!ALLOWED_STATUSES.includes(status)) {
      return NextResponse.json(
        {
          error: `Invalid status. Allowed values: ${ALLOWED_STATUSES.join(', ')}`,
          code: 'INVALID_STATUS',
        },
        { status: 400 }
      );
    }

    // Check if order exists
    const existingOrder = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    if (existingOrder.length === 0) {
      return NextResponse.json(
        { error: 'Order not found', code: 'ORDER_NOT_FOUND' },
        { status: 404 }
      );
    }

    // Update order status
    const updated = await db
      .update(orders)
      .set({
        status: status,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(orders.id, orderId))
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

    if (!id || isNaN(parseInt(id))) {
      return NextResponse.json(
        { error: 'Valid ID is required', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const orderId = parseInt(id);

    // Check if order exists
    const existingOrder = await db
      .select()
      .from(orders)
      .where(eq(orders.id, orderId))
      .limit(1);

    if (existingOrder.length === 0) {
      return NextResponse.json(
        { error: 'Order not found', code: 'ORDER_NOT_FOUND' },
        { status: 404 }
      );
    }

    // Soft delete by updating status to cancelled
    const cancelled = await db
      .update(orders)
      .set({
        status: 'cancelled',
        updatedAt: new Date().toISOString(),
      })
      .where(eq(orders.id, orderId))
      .returning();

    return NextResponse.json(
      {
        message: 'Order cancelled successfully',
        order: cancelled[0],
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