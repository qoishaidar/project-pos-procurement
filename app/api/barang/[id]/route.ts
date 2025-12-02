import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  // cookies() must be awaited as it's now async
  const cookieStore = await cookies()

  // Supabase Server Client
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      cookies: {
        get(name: string) {
          return cookieStore.get(name)?.value
        },
        set() { },
        remove() { },
      }
    }
  )

  try {
    const { item_name, item_description, vendor, vendor_address, default_price } = await req.json()
    const { id } = await params;

    // Service role key bypasses RLS, no need to check session
    // Middleware already ensures user is authenticated to access the frontend

    const { data, error } = await supabase
      .from('ItemCatalog')
      .update({ item_name, item_description, vendor, vendor_address, default_price })
      .eq('id', id)
      .select()

    if (error) {
      // Log the error for more details
      console.error('Supabase update error:', error);
      return new NextResponse(JSON.stringify({ error: error.message }), { status: 403 })
    }

    return new NextResponse(JSON.stringify(data), { status: 200 })
  } catch (e: any) {
    return new NextResponse(JSON.stringify({ error: e.message }), { status: 500 })
  }
}
