import { createServerClient } from '@supabase/ssr'
import { cookies } from 'next/headers'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
  // cookies() harus di-await karena sekarang async
  const cookieStore = await cookies();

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
  );

  try {
    const { item_name, item_description, vendor, vendor_address, default_price } = await req.json()

    // Service role key bypasses RLS, no need to check session
    // Middleware already ensures user is authenticated to access the frontend


    const { data, error } = await supabase
      .from('ItemCatalog')
      .insert([
        {
          item_name,
          item_description,
          vendor,
          vendor_address,
          default_price,
        },
      ])
      .select()

    if (error) {
      console.error('Supabase insert error:', error)
      return NextResponse.json({ error: error.message }, { status: 403 })
    }

    return NextResponse.json(data, { status: 200 })
  } catch (e: any) {
    return NextResponse.json({ error: e.message }, { status: 500 })
  }
}
