import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/lib/db';

// GET /api/snippets - Récupérer tous les snippets
export async function GET(request: NextRequest) {
  try {
    const snippets = await db.snippet.findMany({
      orderBy: [
        { usageCount: 'desc' },
        { createdAt: 'desc' },
      ],
    });

    return NextResponse.json(snippets);
  } catch (error) {
    console.error('Error fetching snippets:', error);
    return NextResponse.json(
      { error: 'Failed to fetch snippets' },
      { status: 500 }
    );
  }
}

// POST /api/snippets - Créer un nouveau snippet
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, content, category, shortcut } = body;

    if (!name || !content) {
      return NextResponse.json(
        { error: 'Name and content are required' },
        { status: 400 }
      );
    }

    const snippet = await db.snippet.create({
      data: {
        name,
        content,
        category: category || 'Général',
        shortcut,
        usageCount: 0,
      },
    });

    return NextResponse.json(snippet, { status: 201 });
  } catch (error) {
    console.error('Error creating snippet:', error);
    return NextResponse.json(
      { error: 'Failed to create snippet' },
      { status: 500 }
    );
  }
}
