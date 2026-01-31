import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// PUT /api/snippets/[id] - Mettre à jour un snippet
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const body = await request.json();
    const { name, content, category, shortcut } = body;

    const snippet = await db.snippet.update({
      where: { id: params.id },
      data: {
        ...(name !== undefined && { name }),
        ...(content !== undefined && { content }),
        ...(category !== undefined && { category }),
        ...(shortcut !== undefined && { shortcut }),
      },
    });

    return NextResponse.json(snippet);
  } catch (error) {
    console.error('Error updating snippet:', error);
    return NextResponse.json(
      { error: 'Failed to update snippet' },
      { status: 500 }
    );
  }
}

// DELETE /api/snippets/[id] - Supprimer un snippet
export async function DELETE(
  request: NextRequest,
  { params: { id: string } }
) {
  try {
    await db.snippet.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting snippet:', error);
    return NextResponse.json(
      { error: 'Failed to delete snippet' },
      { status: 500 }
    );
  }
}
