import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/db';
import { cart, products } from '@/db/schema';
import { eq, and } from 'drizzle-orm';

export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams;
    const userId = searchParams.get('userId');

    if (!userId || userId.trim() === '') {
      return NextResponse.json(
        { error: 'User ID is required', code: 'MISSING_USER_ID' },
        { status: 400 }
      );
    }

    const cartItems = await db
      .select({
        id: cart.id,
        quantity: cart.quantity,
        createdAt: cart.createdAt,
        updatedAt: cart.updatedAt,
        product: {
          id: products.id,
          name: products.name,
          description: products.description,
          price: products.price,
          imageUrl: products.imageUrl,
          stock: products.stock,
          categoryId: products.categoryId,
          createdAt: products.createdAt,
          updatedAt: products.updatedAt,
        },
      })
      .from(cart)
      .leftJoin(products, eq(cart.productId, products.id))
      .where(eq(cart.userId, userId));

    const cartWithSubtotals = cartItems.map((item) => ({
      id: item.id,
      quantity: item.quantity,
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
      product: item.product,
      subtotal: item.product ? item.quantity * item.product.price : 0,
    }));

    return NextResponse.json(cartWithSubtotals, { status: 200 });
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
    const { userId, productId, quantity = 1 } = body;

    if (!userId || userId.trim() === '') {
      return NextResponse.json(
        { error: 'User ID is required', code: 'MISSING_USER_ID' },
        { status: 400 }
      );
    }

    if (!productId || isNaN(parseInt(productId.toString()))) {
      return NextResponse.json(
        { error: 'Valid product ID is required', code: 'INVALID_PRODUCT_ID' },
        { status: 400 }
      );
    }

    if (!quantity || parseInt(quantity.toString()) <= 0 || isNaN(parseInt(quantity.toString()))) {
      return NextResponse.json(
        { error: 'Quantity must be a positive integer', code: 'INVALID_QUANTITY' },
        { status: 400 }
      );
    }

    const parsedProductId = parseInt(productId.toString());
    const parsedQuantity = parseInt(quantity.toString());

    const product = await db
      .select()
      .from(products)
      .where(eq(products.id, parsedProductId))
      .limit(1);

    if (product.length === 0) {
      return NextResponse.json(
        { error: 'Product not found', code: 'PRODUCT_NOT_FOUND' },
        { status: 404 }
      );
    }

    const existingCartItem = await db
      .select()
      .from(cart)
      .where(and(eq(cart.userId, userId), eq(cart.productId, parsedProductId)))
      .limit(1);

    const timestamp = new Date().toISOString();

    if (existingCartItem.length > 0) {
      const newQuantity = existingCartItem[0].quantity + parsedQuantity;
      
      const updated = await db
        .update(cart)
        .set({
          quantity: newQuantity,
          updatedAt: timestamp,
        })
        .where(eq(cart.id, existingCartItem[0].id))
        .returning();

      return NextResponse.json(updated[0], { status: 200 });
    } else {
      const newCartItem = await db
        .insert(cart)
        .values({
          userId: userId,
          productId: parsedProductId,
          quantity: parsedQuantity,
          createdAt: timestamp,
          updatedAt: timestamp,
        })
        .returning();

      return NextResponse.json(newCartItem[0], { status: 201 });
    }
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
        { error: 'Valid cart item ID is required', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const body = await request.json();
    const { quantity } = body;

    if (!quantity || parseInt(quantity.toString()) <= 0 || isNaN(parseInt(quantity.toString()))) {
      return NextResponse.json(
        { error: 'Quantity must be a positive integer', code: 'INVALID_QUANTITY' },
        { status: 400 }
      );
    }

    const parsedId = parseInt(id);
    const parsedQuantity = parseInt(quantity.toString());

    const existingItem = await db
      .select()
      .from(cart)
      .where(eq(cart.id, parsedId))
      .limit(1);

    if (existingItem.length === 0) {
      return NextResponse.json(
        { error: 'Cart item not found', code: 'CART_ITEM_NOT_FOUND' },
        { status: 404 }
      );
    }

    const updated = await db
      .update(cart)
      .set({
        quantity: parsedQuantity,
        updatedAt: new Date().toISOString(),
      })
      .where(eq(cart.id, parsedId))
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
        { error: 'Valid cart item ID is required', code: 'INVALID_ID' },
        { status: 400 }
      );
    }

    const parsedId = parseInt(id);

    const existingItem = await db
      .select()
      .from(cart)
      .where(eq(cart.id, parsedId))
      .limit(1);

    if (existingItem.length === 0) {
      return NextResponse.json(
        { error: 'Cart item not found', code: 'CART_ITEM_NOT_FOUND' },
        { status: 404 }
      );
    }

    const deleted = await db
      .delete(cart)
      .where(eq(cart.id, parsedId))
      .returning();

    return NextResponse.json(
      {
        message: 'Cart item deleted successfully',
        deletedItem: deleted[0],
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