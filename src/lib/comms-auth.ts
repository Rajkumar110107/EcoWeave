import "server-only";
import type { RoleKey } from "@/lib/auth-shared";
import { prisma } from "@/lib/prisma";

/**
 * Checks whether `sender` is authorized to start a conversation with `recipientId`.
 * - Students <-> assigned mentors (internship or approved research) & admins
 * - Mentors <-> assigned students & admins
 * - Ambassadors <-> admins
 * - Partners <-> admins
 * - Admins <-> any user (for authorized support communications)
 */
export async function canInitiateConversation(
  senderId: string,
  senderRole: RoleKey,
  recipientId: string
): Promise<{ allowed: boolean; recipientRole?: RoleKey; reason?: string }> {
  if (senderId === recipientId) {
    return { allowed: false, reason: "You cannot message yourself." };
  }

  const recipient = await prisma.user.findUnique({
    where: { id: recipientId },
    select: { id: true, isActive: true, role: { select: { key: true } } },
  });

  if (!recipient || !recipient.isActive) {
    return { allowed: false, reason: "Recipient not found or inactive." };
  }

  const rRole = recipient.role.key;

  if (senderRole === "ADMIN" || rRole === "ADMIN") {
    return { allowed: true, recipientRole: rRole };
  }

  if (senderRole === "STUDENT" && rRole === "MENTOR") {
    const [internAssign, researchAssign] = await Promise.all([
      prisma.mentorAssignment.findFirst({
        where: { studentId: senderId, mentorId: recipientId },
        select: { id: true },
      }),
      prisma.researchJoinRequest.findFirst({
        where: {
          studentId: senderId,
          status: "APPROVED",
          research: { mentorId: recipientId },
        },
        select: { id: true },
      }),
    ]);
    return internAssign || researchAssign
      ? { allowed: true, recipientRole: rRole }
      : { allowed: false, reason: "You can only message mentors assigned to you." };
  }

  if (senderRole === "MENTOR" && rRole === "STUDENT") {
    const [internAssign, researchAssign] = await Promise.all([
      prisma.mentorAssignment.findFirst({
        where: { mentorId: senderId, studentId: recipientId },
        select: { id: true },
      }),
      prisma.researchJoinRequest.findFirst({
        where: {
          studentId: recipientId,
          status: "APPROVED",
          research: { mentorId: senderId },
        },
        select: { id: true },
      }),
    ]);
    return internAssign || researchAssign
      ? { allowed: true, recipientRole: rRole }
      : { allowed: false, reason: "You can only message students assigned to you." };
  }

  return {
    allowed: false,
    reason: "You are not permitted to start a conversation with this user.",
  };
}

/**
 * Lists authorized messaging contacts for the signed-in user.
 */
export async function getAuthorizedContacts(userId: string, role: RoleKey) {
  const admins = await prisma.user.findMany({
    where: { id: { not: userId }, isActive: true, role: { key: "ADMIN" } },
    select: { id: true, name: true, email: true, role: { select: { key: true } } },
    take: 25,
  });

  if (role === "ADMIN") {
    const others = await prisma.user.findMany({
      where: { id: { not: userId }, isActive: true },
      select: { id: true, name: true, email: true, role: { select: { key: true } } },
      orderBy: { name: "asc" },
      take: 100,
    });
    return others.map((u) => ({
      id: u.id,
      name: u.name ?? u.email,
      email: u.email,
      role: u.role.key,
    }));
  }

  const map = new Map<string, { id: string; name: string; email: string; role: RoleKey }>();
  for (const a of admins) {
    map.set(a.id, { id: a.id, name: a.name ?? a.email, email: a.email, role: a.role.key });
  }

  if (role === "STUDENT") {
    const [internMentors, researchMentors] = await Promise.all([
      prisma.mentorAssignment.findMany({
        where: { studentId: userId },
        select: { mentor: { select: { id: true, name: true, email: true } } },
      }),
      prisma.researchJoinRequest.findMany({
        where: { studentId: userId, status: "APPROVED", research: { mentorId: { not: null } } },
        select: { research: { select: { mentor: { select: { id: true, name: true, email: true } } } } },
      }),
    ]);
    for (const m of internMentors) {
      map.set(m.mentor.id, {
        id: m.mentor.id,
        name: m.mentor.name ?? m.mentor.email,
        email: m.mentor.email,
        role: "MENTOR",
      });
    }
    for (const r of researchMentors) {
      const m = r.research.mentor;
      if (m) {
        map.set(m.id, { id: m.id, name: m.name ?? m.email, email: m.email, role: "MENTOR" });
      }
    }
  } else if (role === "MENTOR") {
    const [internStudents, researchStudents] = await Promise.all([
      prisma.mentorAssignment.findMany({
        where: { mentorId: userId },
        select: { student: { select: { id: true, name: true, email: true } } },
      }),
      prisma.researchJoinRequest.findMany({
        where: { status: "APPROVED", research: { mentorId: userId } },
        select: { student: { select: { id: true, name: true, email: true } } },
      }),
    ]);
    for (const s of internStudents) {
      map.set(s.student.id, {
        id: s.student.id,
        name: s.student.name ?? s.student.email,
        email: s.student.email,
        role: "STUDENT",
      });
    }
    for (const r of researchStudents) {
      map.set(r.student.id, {
        id: r.student.id,
        name: r.student.name ?? r.student.email,
        email: r.student.email,
        role: "STUDENT",
      });
    }
  }

  return Array.from(map.values());
}
