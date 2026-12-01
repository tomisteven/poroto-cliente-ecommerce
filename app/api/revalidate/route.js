import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(request) {
  let payload = null;
  try {
    payload = await request.json();
  } catch (error) {
    return NextResponse.json({ ok: false, error: 'INVALID_BODY' }, { status: 400 });
  }

  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || payload?.secret !== secret) {
    return NextResponse.json({ ok: false, error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const tags = Array.isArray(payload.tags) ? payload.tags.filter(Boolean) : [];
  const paths = Array.isArray(payload.paths) ? payload.paths.filter(Boolean) : [];

  tags.forEach((tag) => revalidateTag(tag, 'max'));
  paths.forEach((path) => revalidatePath(path));

  return NextResponse.json({ ok: true, revalidatedTags: tags, revalidatedPaths: paths });
}
