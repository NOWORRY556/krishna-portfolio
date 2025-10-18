import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { orderItems, products } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const id = searchParams.get('id');
    const orderId = searchParams.get('orderId');

    // Get single order item by ID
    if (id) {
      if (isNaN(parseInt(id))) {
        return NextResponse.json(
          { error: 'Valid ID is required', code: 'INVALID_ID' },
          { status: 400 }
        );
      }

      const orderItem = await db
        .select({
          id: orderItems.id,
          orderId: orderItems.orderId,
          productId: orderItems.productId,
          quantity: orderItems.quantity,
          price: orderItems.price,
          createdAt: orderItems.createdAt,
          product: products,
        })
        .from(orderItems)
        .leftJoin(products, eq(orderItems.productId, products.id))
        .where(eq(orderItems.id, parseInt(id)))
        .limit(1);

      if (orderItem.length === 0) {
        return NextResponse.json(
          { error: 'Order item not found', code: 'NOT_FOUND' },
          { status: 404 }
        );
      }

      const result = orderItem[0];
      const subtotal = result.quantity * result.price;

      return NextResponse.json({
        ...result,
        subtotal,
      });
    }

    // Get order items for a specific order
    if (orderId) {
      if (isNaN(parseInt(orderId))) {
        return NextResponse.json(
          { error: 'Valid order ID is required', code: 'INVALID_ORDER_ID' },
          { status: 400 }
        );
      }

      const items = await db
        .select({
          id: orderItems.id,
          orderId: orderItems.orderId,
          productId: orderItems.productId,
          quantity: orderItems.quantity,
          price: orderItems.price,
          createdAt: orderItems.createdAt,
          product: products,
        })
        .from(orderItems)
        .leftJoin(products, eq(orderItems.productId, products.id))
        .where(eq(orderItems.orderId, parseInt(orderId)));

      const results = items.map((item) => ({
        ...item,
        subtotal: item.quantity * item.price,
      }));

      return NextResponse.json(results);
    }

    return NextResponse.json(
      { error: 'Either id or orderId parameter is required', code: 'MISSING_PARAMETER' },
      { status: 400 }
    );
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

    // Check if this is a bulk insert (array of items)
    if (Array.isArray(body)) {
      // Validate all items in the array
      for (let i = 0; i < body.length; i++) {
        const item = body[i];
        
        if (!item.orderId || isNaN(parseInt(item.orderId))) {
          return NextResponse.json(
            { error: `Invalid order ID for item at index ${i}`, code: 'INVALID_ORDER_ID' },
            { status: 400 }
          );
        }

        if (!item.productId || isNaN(parseInt(item.productId))) {
          return NextResponse.json(
            { error: `Invalid product ID for item at index ${i}`, code: 'INVALID_PRODUCT_ID' },
            { status: 400 }
          );
        }

        if (!item.quantity || isNaN(parseInt(item.quantity)) || parseInt(item.quantity) <= 0) {
          return NextResponse.json(
            { error: `Quantity must be a positive integer for item at index ${i}`, code: 'INVALID_QUANTITY' },
            { status: 400 }
          );
        }

        if (!item.price || isNaN(parseFloat(item.price)) || parseFloat(item.price) <= 0) {
          return NextResponse.json(
            { error: `Price must be a positive number for item at index ${i}`, code: 'INVALID_PRICE' },
            { status: 400 }
          );
        }
      }

      // Prepare bulk insert data
      const itemsToInsert = body.map((item) => ({
        orderId: parseInt(item.orderId),
        productId: parseInt(item.productId),
        quantity: parseInt(item.quantity),
        price: parseFloat(item.price),
        createdAt: new Date().toISOString(),
      }));

      const newItems = await db.insert(orderItems).values(itemsToInsert).returning();

      return NextResponse.json(newItems, { status: 201 });
    }

    // Single item insert
    const { orderId, productId, quantity, price } = body;

    // Validate orderId
    if (!orderId || isNaN(parseInt(orderId))) {
      return NextResponse.json(
        { error: 'Valid order ID is required', code: 'INVALID_ORDER_ID' },
        { status: 400 }
      );
    }

    // Validate productId
    if (!productId || isNaN(parseInt(productId))) {
      return NextResponse.json(
        { error: 'Valid product ID is required', code: 'INVALID_PRODUCT_ID' },
        { status: 400 }
      );
    }

    // Validate quantity
    if (!quantity || isNaN(parseInt(quantity)) || parseInt(quantity) <= 0) {
      return NextResponse.json(
        { error: 'Quantity must be a positive integer', code: 'INVALID_QUANTITY' },
        { status: 400 }
      );
    }

    // Validate price
    if (!price || isNaN(parseFloat(price)) || parseFloat(price) <= 0) {
      return NextResponse.json(
        { error: 'Price must be a positive number', code: 'INVALID_PRICE' },
        { status: 400 }
      );
    }

    const newItem = await db
      .insert(orderItems)
      .values({
        orderId: parseInt(orderId),
        productId: parseInt(productId),
        quantity: parseInt(quantity),
        price: parseFloat(price),
        createdAt: new Date().toISOString(),
      })
      .returning();

    return NextResponse.json(newItem[0], { status: 201 });
  } catch (error) {
    console.error('POST error:', error);
    return NextResponse.json(
      { error: 'Internal server error: ' + error },
      { status: 500 }
    );
  }
}