import { ObjectId } from "mongodb";
import { ensureConnected } from "@/lib/connect";
import { client, photos } from "@/lib/db";

export async function GET(_: Request, { params }: RouteContext<"/photos/[id]">) {
  const { id } = await params;
  await ensureConnected(client);
  const photo = /^[0-9a-f]{24}$/.test(id) && (await photos.findOne({ _id: new ObjectId(id) }));
  if (!photo) return new Response(null, { status: 404 });
  return new Response(new Uint8Array(photo.data.value()), {
    headers: {
      "Content-Type": "image/jpeg",
      "X-Content-Type-Options": "nosniff",
      // A photo never changes: a new one gets a new id.
      "Cache-Control": "public, max-age=31536000, s-maxage=31536000, immutable",
    },
  });
}
