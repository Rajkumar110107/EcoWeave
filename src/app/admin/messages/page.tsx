import { Suspense } from "react";
import type { Metadata } from "next";
import { MessagesClient } from "@/components/comms/messages-client";
import { AdminShell } from "@/components/ims/admin-shell";
import { StudentPageHeader } from "@/components/student/student-ui";
import { getAuthorizedContacts } from "@/lib/comms-auth";
import { requireRole } from "@/lib/dal";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Admin Messages — EcoWeave Admin",
};

async function Content() {
  const admin = await requireRole(["ADMIN"], "/admin/messages");
  // Strictly scoped to conversations where this admin is a participant (no spying on private mentor-student threads).
  const [contacts, conversations] = await Promise.all([
    getAuthorizedContacts(admin.id, admin.role),
    prisma.conversation.findMany({
      where: { participants: { some: { userId: admin.id } } },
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
    <AdminShell adminName={admin.name ?? "Admin"} adminEmail={admin.email}>
      <StudentPageHeader
        eyebrow="Support Communications"
        title="Administrative Messages"
        description="Manage authorized support conversations you participate in. Unrelated private threads remain hidden."
      />
      <MessagesClient
        currentUserId={admin.id}
        contacts={contacts}
        initialConversations={conversations.map((c) => {
          const me = c.participants.find((p) => p.userId === admin.id);
          const lastMsg = c.messages[0] ?? null;
          return {
            id: c.id,
            subject: c.subject,
            isSupport: c.isSupport,
            lastMessageAt: c.lastMessageAt.toISOString(),
            unread:
              Boolean(lastMsg) &&
              lastMsg.senderId !== admin.id &&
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
    </AdminShell>
  );
}

export default function AdminMessagesPage() {
  return (
    <Suspense fallback={<div className="p-10 text-sm text-secondary">Loading messages...</div>}>
      <Content />
    </Suspense>
  );
}
