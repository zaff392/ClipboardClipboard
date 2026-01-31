import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// PUT /api/clipboard/[id] - Mettre à jour un élément
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { content, contentType, contentSubtype, tags } = body;

    const item = await db.clipboardItem.update({
      where: { id: params.id },
      data: {
        ...(content !== undefined && { content }),
        ...(contentType !== undefined && { contentType }),
        ...(contentSubtype !== undefined && { contentSubtype }),
        ...(tags !== undefined && { tags: JSON.stringify(tags) }),
      },
    });

    return NextResponse.json(item);
  } catch (error) {
    console.error('Error updating clipboard item:', error);
    return NextResponse.json(
      { error: 'Failed to update clipboard item' },
      { status: 500 }
    );
  }
}

// DELETE /api/clipboard/[id] - Supprimer un élément
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    await db.clipboardItem.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting clipboard item:', error);
    return NextResponse.json(
      { error: 'Failed to delete clipboard item' },
      { status: 500 }
    );
  }
}
