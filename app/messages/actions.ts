"use server"

import { createClient } from "@/lib/supabase/server"

export async function sendMessage(recipientId: string, messageText: string) {
  const supabase = await createClient()

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { error: "Not authenticated" }
    }

    const { data, error } = await supabase
      .from("messages")
      .insert({
        sender_id: user.id,
        recipient_id: recipientId,
        message_text: messageText,
        is_read: false,
      })
      .select()
      .single()

    if (error) {
      console.error("[v0] Error sending message:", error)
      return { error: error.message }
    }

    return { message: data }
  } catch (error) {
    console.error("[v0] Error in sendMessage:", error)
    return { error: "Failed to send message" }
  }
}

export async function markMessageAsRead(messageId: string) {
  const supabase = await createClient()

  try {
    const {
      data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
      return { error: "Not authenticated" }
    }

    const { error } = await supabase
      .from("messages")
      .update({ is_read: true })
      .eq("id", messageId)
      .eq("recipient_id", user.id)

    if (error) {
      console.error("[v0] Error marking message as read:", error)
      return { error: error.message }
    }

    return { success: true }
  } catch (error) {
    console.error("[v0] Error in markMessageAsRead:", error)
    return { error: "Failed to mark message as read" }
  }
}
