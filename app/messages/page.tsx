"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import { useToast } from "@/hooks/use-toast"
import { MessageSquare, Send, User, ArrowLeft, LogIn, Mail } from "lucide-react"
import { sendMessage, markMessageAsRead } from "./actions"
import { useSearchParams, useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Separator } from "@/components/ui/separator"

interface Conversation {
  partnerId: string
  partnerName: string
  partnerEmail: string
  lastMessage: string
  lastMessageTime: string
  unreadCount: number
}

interface Message {
  id: string
  sender_id: string
  recipient_id: string
  message_text: string
  is_read: boolean
  created_at: string
  sender: {
    full_name: string
    email: string
  }
  recipient: {
    full_name: string
    email: string
  }
}

export default function MessagesPage() {
  const [conversations, setConversations] = useState<Conversation[]>([])
  const [messages, setMessages] = useState<Message[]>([])
  const [selectedConversation, setSelectedConversation] = useState<string | null>(null)
  const [messageText, setMessageText] = useState("")
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)
  const [currentUserId, setCurrentUserId] = useState<string | null>(null)
  const [currentUserProfile, setCurrentUserProfile] = useState<{
    full_name: string
    email: string
  } | null>(null)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const justSentMessage = useRef(false)
  const { toast } = useToast()
  const searchParams = useSearchParams()
  const router = useRouter()
  const [showAuthPrompt, setShowAuthPrompt] = useState(false)

  useEffect(() => {
    const initializePage = async () => {
      try {
        console.log("[v0] Initializing messages page...")
        setLoading(true)

        const supabase = createClient()
        const {
          data: { user },
        } = await supabase.auth.getUser()

        if (!user) {
          console.log("[v0] No user found, showing auth prompt")
          setShowAuthPrompt(true)
          setLoading(false)
          return
        }

        console.log("[v0] Current user ID:", user.id)
        setCurrentUserId(user.id)

        const { data: profileData } = await supabase
          .from("profiles")
          .select("full_name, email")
          .eq("id", user.id)
          .single()

        if (profileData) {
          setCurrentUserProfile(profileData)
        }

        await loadConversations()

        const recipientId = searchParams.get("recipient")
        if (recipientId) {
          console.log("[v0] Recipient in URL:", recipientId)
          setSelectedConversation(recipientId)
          await loadMessages(recipientId)
        }
      } catch (error) {
        console.error("[v0] Error initializing page:", error)
        toast({
          title: "Error",
          description: "Failed to load messages page",
          variant: "destructive",
        })
      } finally {
        setLoading(false)
      }
    }

    initializePage()
  }, [])

  useEffect(() => {
    if (!selectedConversation || !currentUserId) {
      console.log("[v0] Skipping real-time setup - missing conversation or user")
      return
    }

    const supabase = createClient()

    console.log("[v0] Setting up real-time subscription for conversation:", selectedConversation)

    const channel = supabase
      .channel("messages-realtime")
      .on(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          console.log("[v0] New message received via real-time:", payload)
          const newMessage = payload.new as any

          if (
            (newMessage.sender_id === currentUserId && newMessage.recipient_id === selectedConversation) ||
            (newMessage.sender_id === selectedConversation && newMessage.recipient_id === currentUserId)
          ) {
            if (justSentMessage.current && newMessage.sender_id === currentUserId) {
              console.log("[v0] Skipping reload - we just sent this message")
              justSentMessage.current = false
              return
            }

            console.log("[v0] Reloading messages and conversations due to new message")
            loadMessages(selectedConversation)
            loadConversations()
          }
        },
      )
      .on(
        "postgres_changes",
        {
          event: "UPDATE",
          schema: "public",
          table: "messages",
        },
        (payload) => {
          console.log("[v0] Message updated via real-time:", payload)
          const updatedMessage = payload.new as any

          if (
            (updatedMessage.sender_id === currentUserId && updatedMessage.recipient_id === selectedConversation) ||
            (updatedMessage.sender_id === selectedConversation && updatedMessage.recipient_id === currentUserId)
          ) {
            console.log("[v0] Reloading messages due to message update")
            loadMessages(selectedConversation)
          }
        },
      )
      .subscribe((status) => {
        console.log("[v0] Subscription status:", status)
      })

    return () => {
      console.log("[v0] Cleaning up real-time subscription")
      supabase.removeChannel(channel)
    }
  }, [selectedConversation, currentUserId])

  useEffect(() => {
    scrollToBottom()
  }, [messages])

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }

  const loadConversations = async () => {
    try {
      console.log("[v0] Loading conversations...")
      const res = await fetch("/api/messages?action=get-conversations", {
        credentials: "include",
      })

      if (!res.ok) {
        throw new Error(`Failed to load conversations: ${res.status}`)
      }

      const data = await res.json()
      console.log("[v0] Conversations loaded:", data.conversations?.length || 0)
      setConversations(data.conversations || [])
    } catch (error) {
      console.error("[v0] Error loading conversations:", error)
      toast({
        title: "Error",
        description: "Failed to load conversations",
        variant: "destructive",
      })
    }
  }

  const loadMessages = async (partnerId: string) => {
    try {
      console.log("[v0] Loading messages for partner:", partnerId)
      const res = await fetch(`/api/messages?action=get-messages&conversationWith=${partnerId}`, {
        credentials: "include",
      })

      if (!res.ok) {
        throw new Error(`Failed to load messages: ${res.status}`)
      }

      const data = await res.json()
      console.log("[v0] Messages loaded:", data.messages?.length || 0)
      setMessages(data.messages || [])

      const unreadMessages = data.messages?.filter((msg: Message) => !msg.is_read && msg.recipient_id !== msg.sender_id)
      console.log("[v0] Marking", unreadMessages?.length || 0, "messages as read")
      for (const msg of unreadMessages || []) {
        await markMessageAsRead(msg.id)
      }
    } catch (error) {
      console.error("[v0] Error loading messages:", error)
      toast({
        title: "Error",
        description: "Failed to load messages",
        variant: "destructive",
      })
    }
  }

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) {
      e.preventDefault()
    }

    if (!messageText.trim() || !selectedConversation) {
      console.log("[v0] Cannot send message - missing text or conversation")
      return
    }

    console.log("[v0] Sending message to:", selectedConversation)
    setSending(true)
    justSentMessage.current = true

    try {
      const result = await sendMessage(selectedConversation, messageText.trim())

      if (result.error) {
        throw new Error(result.error)
      }

      console.log("[v0] Message sent successfully")
      setMessageText("")
      await loadMessages(selectedConversation)
      await loadConversations()
    } catch (error) {
      console.error("[v0] Error sending message:", error)
      justSentMessage.current = false
      toast({
        title: "Error",
        description: "Failed to send message",
        variant: "destructive",
      })
    } finally {
      setSending(false)
    }
  }

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSendMessage()
    }
  }

  const handleSelectConversation = async (partnerId: string) => {
    console.log("[v0] Selecting conversation:", partnerId)
    setSelectedConversation(partnerId)
    await loadMessages(partnerId)
  }

  const selectedConversationData = conversations.find((c) => c.partnerId === selectedConversation)

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center">
        <div className="text-center">
          <MessageSquare className="w-12 h-12 text-primary mx-auto mb-4 animate-pulse" />
          <p className="text-muted-foreground">Loading messages...</p>
        </div>
      </div>
    )
  }

  if (showAuthPrompt) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 flex items-center justify-center p-4">
        <Card className="max-w-md w-full">
          <CardHeader className="text-center">
            <div className="flex items-center justify-center w-16 h-16 bg-gradient-to-br from-primary to-secondary rounded-2xl shadow-lg mx-auto mb-4">
              <MessageSquare className="w-8 h-8 text-white" />
            </div>
            <CardTitle className="text-2xl">Private Messaging</CardTitle>
            <CardDescription className="text-base">
              Sign in to send and receive messages from other pilots
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-3 text-sm text-muted-foreground">
              <div className="flex items-start gap-2">
                <MessageSquare className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <p>Basic AI Flight Mentor (5 questions per day)</p>
              </div>
              <div className="flex items-start gap-2">
                <Mail className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <p>Community access with private messaging</p>
              </div>
              <div className="flex items-start gap-2">
                <User className="w-4 h-4 mt-0.5 flex-shrink-0" />
                <p>Basic progress tracking</p>
              </div>
            </div>
            <Separator />
            <div className="flex gap-2">
              <Button onClick={() => router.push("/")} className="flex-1 gap-2">
                <LogIn className="w-4 h-4" />
                Sign In
              </Button>
              <Button onClick={() => router.push("/")} variant="outline" className="flex-1">
                Go Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-blue-50 p-4">
      <div className="max-w-7xl mx-auto">
        <Card className="h-[calc(100vh-8rem)]">
          <CardHeader>
            <CardTitle className="text-2xl flex items-center gap-2">
              <MessageSquare className="w-6 h-6 text-primary" />
              Messages
            </CardTitle>
          </CardHeader>
          <CardContent className="p-0">
            <div className="flex h-[calc(100vh-16rem)]">
              <div className="w-80 border-r overflow-y-auto">
                {currentUserProfile && (
                  <div className="p-4 bg-primary/5 border-b">
                    <p className="text-xs font-medium text-muted-foreground mb-2">MY PROFILE</p>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                        <User className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold truncate">{currentUserProfile.full_name}</p>
                        <p className="text-xs text-muted-foreground truncate">{currentUserProfile.email}</p>
                      </div>
                    </div>
                  </div>
                )}

                {conversations.length > 0 && (
                  <div className="p-3 bg-muted/30">
                    <p className="text-xs font-medium text-muted-foreground">CONVERSATIONS</p>
                  </div>
                )}

                {conversations.length === 0 ? (
                  <div className="p-8 text-center">
                    <MessageSquare className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                    <p className="text-muted-foreground text-sm">No conversations yet</p>
                    <Button onClick={() => router.push("/community")} variant="outline" className="mt-4">
                      Find Pilots to Message
                    </Button>
                  </div>
                ) : (
                  conversations.map((conversation) => (
                    <button
                      key={conversation.partnerId}
                      onClick={() => handleSelectConversation(conversation.partnerId)}
                      className={`w-full p-4 text-left hover:bg-muted/50 transition-colors border-b ${
                        selectedConversation === conversation.partnerId ? "bg-muted" : ""
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <User className="w-4 h-4 text-muted-foreground flex-shrink-0" />
                            <p className="font-semibold truncate">{conversation.partnerName}</p>
                          </div>
                          <p className="text-sm text-muted-foreground truncate mt-1">{conversation.lastMessage}</p>
                          <p className="text-xs text-muted-foreground mt-1">
                            {new Date(conversation.lastMessageTime).toLocaleDateString()}
                          </p>
                        </div>
                        {conversation.unreadCount > 0 && (
                          <Badge variant="default" className="ml-2">
                            {conversation.unreadCount}
                          </Badge>
                        )}
                      </div>
                    </button>
                  ))
                )}
              </div>

              <div className="flex-1 flex flex-col">
                {selectedConversation ? (
                  <>
                    <div className="p-4 border-b bg-muted/30">
                      <div className="flex items-center gap-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setSelectedConversation(null)}
                          className="md:hidden"
                        >
                          <ArrowLeft className="w-4 h-4" />
                        </Button>
                        <User className="w-5 h-5 text-muted-foreground" />
                        <div>
                          <p className="font-semibold">{selectedConversationData?.partnerName}</p>
                          <p className="text-xs text-muted-foreground">{selectedConversationData?.partnerEmail}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex-1 overflow-y-auto p-4 space-y-4">
                      {messages.map((message) => {
                        const isSent = message.sender_id !== selectedConversation
                        return (
                          <div key={message.id} className={`flex ${isSent ? "justify-end" : "justify-start"}`}>
                            <div
                              className={`max-w-[70%] rounded-lg p-3 ${
                                isSent ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                              }`}
                            >
                              <p className="text-sm">{message.message_text}</p>
                              <p
                                className={`text-xs mt-1 ${
                                  isSent ? "text-primary-foreground/70" : "text-muted-foreground"
                                }`}
                              >
                                {new Date(message.created_at).toLocaleTimeString([], {
                                  hour: "2-digit",
                                  minute: "2-digit",
                                })}
                              </p>
                            </div>
                          </div>
                        )
                      })}
                      <div ref={messagesEndRef} />
                    </div>

                    <div className="p-4 border-t bg-muted/30">
                      <form onSubmit={handleSendMessage} className="flex gap-2">
                        <Input
                          placeholder="Type a message..."
                          value={messageText}
                          onChange={(e) => setMessageText(e.target.value)}
                          onKeyPress={handleKeyPress}
                          disabled={sending}
                        />
                        <Button type="submit" disabled={sending || !messageText.trim()}>
                          <Send className="w-4 h-4" />
                        </Button>
                      </form>
                    </div>
                  </>
                ) : (
                  <div className="flex-1 flex items-center justify-center">
                    <div className="text-center">
                      <MessageSquare className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                      <p className="text-muted-foreground">Select a conversation to start messaging</p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
