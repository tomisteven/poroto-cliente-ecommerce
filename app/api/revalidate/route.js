import crypto from 'node:crypto';
import { revalidatePath, revalidateTag } from 'next/cache';
import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

function safeEqual(left, right) {
  if (typeof left !== 'string' || typeof right !== 'string' || !left || !right) return false;
  const leftBuffer = Buffer.from(left, 'utf8');
  const rightBuffer = Buffer.from(right, 'utf8');
  if (leftBuffer.length !== rightBuffer.length) return false;
  return crypto.timingSafeEqual(leftBuffer, rightBuffer);
}

export async function POST(request) {
  let payload = null;
  try {
    payload = await request.json();
  } catch (error) {
    return NextResponse.json({ ok: false, error: 'INVALID_BODY' }, { status: 400 });
  }

  const secret = process.env.REVALIDATE_SECRET;
  if (!secret || !safeEqual(payload?.secret, secret)) {
    return NextResponse.json({ ok: false, error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const tags = Array.isArray(payload.tags)
    ? payload.tags
        .filter((tag) => typeof tag === 'string' && tag.length > 0 && tag.length <= 100)
        .slice(0, 50)
    : [];
  const paths = Array.isArray(payload.paths)
    ? payload.paths
        .filter((path) => typeof path === 'string' && path.startsWith('/') && path.length <= 500)
        .slice(0, 50)
    : [];

  tags.forEach((tag) => revalidateTag(tag, 'max'));
  paths.forEach((path) => revalidatePath(path));

  return NextResponse.json({ ok: true, revalidatedTags: tags, revalidatedPaths: paths });
}
