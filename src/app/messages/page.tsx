import { Suspense } from "react";
import type { Metadata } from "next";
import { MessagesClient } from "@/components/comms/messages-client";
import { RolePortalShell } from "@/components/comms/role-portal-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { getAuthorizedContacts } from "@/lib/comms-auth";
import { requireUser } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Messages — EcoWeave Technologies",
};

async function MessagesContent() {
  const user = await requireUser();
  const [contacts, conversations] = await Promise.all([
    getAuthorizedContacts(user.id, user.role),
    prisma.conversation.findMany({
      where: { participants: { some: { userId: user.id } } },
      include: {
        participants: {
          include: { user: { select: { id: true, name: true, email: true, role: { select: { key: true } } } } },
        },
        messages: { orderBy: { createdAt: "desc" }, take: 1 },
      },
      orderBy: { lastMessageAt: "desc" },
    }),
  ]);

  return (
    <RolePortalShell
      user={user}
      title="Messages"
      description="Communicate securely with authorized mentors, students, and support staff."
    >
      <StudentPageHeader
        eyebrow="Internal Communication"
        title="Messages"
        description="Permission-scoped conversations with attachment support and read tracking."
      />
      <MessagesClient
        currentUserId={user.id}
        contacts={contacts}
        initialConversations={conversations.map((c) => {
          const me = c.participants.find((p) => p.userId === user.id);
          const lastMsg = c.messages[0] ?? null;
          return {
            id: c.id,
            subject: c.subject,
            isSupport: c.isSupport,
            lastMessageAt: c.lastMessageAt.toISOString(),
            unread:
              Boolean(lastMsg) &&
              lastMsg.senderId !== user.id &&
              (!me?.lastReadAt || lastMsg.createdAt > me.lastReadAt),
            participants: c.participants.map((p) => ({
              id: p.user.id,
              name: p.user.name ?? p.user.email,
              email: p.user.email,
              role: p.user.role.key,
            })),
            lastMessage: lastMsg
              ? { body: lastMsg.body, createdAt: lastMsg.createdAt.toISOString(), senderId: lastMsg.senderId }
              : null,
          };
        })}
      />
    </RolePortalShell>
  );
}

export default function MessagesPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading messages...</div>}>
      <MessagesContent />
    </Suspense>
  );
}
