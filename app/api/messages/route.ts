import { createClient } from "@/lib/supabase/server"

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url)
  const action = searchParams.get("action")
  const conversationWith = searchParams.get("conversationWith")

  const supabase = await createClient()

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return Response.json({ error: "Not authenticated" }, { status: 401 })
    }

    if (action === "get-conversations") {
      // Get all unique conversations (people the user has messaged with)
      const { data: messages, error } = await supabase
        .from("messages")
        .select(
          `
          id,
          sender_id,
          recipient_id,
          message_text,
          is_read,
          created_at,
          sender:profiles!messages_sender_id_fkey(id, full_name, email),
          recipient:profiles!messages_recipient_id_fkey(id, full_name, email)
        `,
        )
        .or(`sender_id.eq.${user.id},recipient_id.eq.${user.id}`)
        .order("created_at", { ascending: false })

      if (error) {
        console.error("[v0] Error fetching conversations:", error)
        throw error
      }

      // Group messages by conversation partner
      const conversationsMap = new Map()

      messages?.forEach((message: any) => {
        const partnerId = message.sender_id === user.id ? message.recipient_id : message.sender_id
        const partner = message.sender_id === user.id ? message.recipient : message.sender

        if (!conversationsMap.has(partnerId)) {
          conversationsMap.set(partnerId, {
            partnerId,
            partnerName: partner.full_name,
            partnerEmail: partner.email,
            lastMessage: message.message_text,
            lastMessageTime: message.created_at,
            unreadCount: 0,
          })
        }

        // Count unread messages from this partner
        if (message.recipient_id === user.id && !message.is_read) {
          const conv = conversationsMap.get(partnerId)
          conv.unreadCount++
        }
      })

      const conversations = Array.from(conversationsMap.values())

      return Response.json({ conversations })
    }

    if (action === "get-messages" && conversationWith) {
      // Get all messages in a conversation with a specific user
      const { data: messages, error } = await supabase
        .from("messages")
        .select(
          `
          id,
          sender_id,
          recipient_id,
          message_text,
          is_read,
          created_at,
          sender:profiles!messages_sender_id_fkey(full_name, email),
          recipient:profiles!messages_recipient_id_fkey(full_name, email)
        `,
        )
        .or(
          `and(sender_id.eq.${user.id},recipient_id.eq.${conversationWith}),and(sender_id.eq.${conversationWith},recipient_id.eq.${user.id})`,
        )
        .order("created_at", { ascending: true })

      if (error) {
        console.error("[v0] Error fetching messages:", error)
        throw error
      }

      return Response.json({ messages })
    }

    if (action === "get-unread-count") {
      // Get count of unread messages
      const { count, error } = await supabase
        .from("messages")
        .select("*", { count: "exact", head: true })
        .eq("recipient_id", user.id)
        .eq("is_read", false)

      if (error) {
        console.error("[v0] Error fetching unread count:", error)
        throw error
      }

      return Response.json({ unreadCount: count || 0 })
    }

    return Response.json({ error: "Invalid action" }, { status: 400 })
  } catch (error) {
    console.error("[v0] Messages API error:", error)
    return Response.json({ error: "Failed to fetch messages" }, { status: 500 })
  }
}
