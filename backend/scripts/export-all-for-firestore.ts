/**
 * Export ALL database tables to a single JSON file for Firestore migration.
 *
 * Usage:
 *   cd backend && bun run scripts/export-all-for-firestore.ts
 *
 * Output:
 *   backend/migration/full-export.json
 */

import { PrismaClient } from '@prisma/client';
import { writeFileSync, mkdirSync } from 'fs';
import path from 'path';

const prisma = new PrismaClient();

async function safeQuery<T>(name: string, fn: () => Promise<T[]>): Promise<T[]> {
  try {
    return await fn();
  } catch (e: any) {
    console.warn(`⚠️  ${name}: error al exportar — ${e.message?.split('\n')[0]}`);
    return [];
  }
}

async function main() {
  console.log('🔍 Exportando todas las tablas...');

  const [
    devotionals,
    users,
    userSessions,
    userSupports,
    storeItems,
    seasons,
    userInventory,
    weeklyChallenges,
    weeklyProgress,
    userFavorites,
    biblePassages,
    pointLedger,
    transferCodes,
    promoCodes,
    promoRedemptions,
    prayerRequests,
    dailyPrayers,
    appBranding,
    collectionClaims,
    userChapterProgress,
    devotionalCompletions,
    streakSnapshots,
    supportTickets,
    supportTicketEvents,
    giftDrops,
    userGifts,
    biblicalCardInventory,
    collectionCardRewards,
    adminAuditLogs,
    testimonies,
    testimonyLikes,
    devotionalComments,
    devotionalCommentLikes,
    giftTransactions,
    giftNotifications,
    cardTrades,
    appEvents,
    duelMatches,
    duelQueues,
    duelRoundAnswers,
  ] = await Promise.all([
    safeQuery('devotionals', () => prisma.devotional.findMany({ orderBy: { date: 'asc' } })),
    safeQuery('users', () => prisma.user.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('userSessions', () => prisma.userSession.findMany({ orderBy: { startedAt: 'asc' } })),
    safeQuery('userSupports', () => prisma.userSupport.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('storeItems', () => prisma.storeItem.findMany({ orderBy: { sortOrder: 'asc' } })),
    safeQuery('seasons', () => prisma.season.findMany({ orderBy: { startDate: 'asc' } })),
    safeQuery('userInventory', () => prisma.userInventory.findMany({ orderBy: { acquiredAt: 'asc' } })),
    safeQuery('weeklyChallenges', () => prisma.weeklyChallenge.findMany({ orderBy: { startDate: 'asc' } })),
    safeQuery('weeklyProgress', () => prisma.weeklyProgress.findMany()),
    safeQuery('userFavorites', () => prisma.userFavorite.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('biblePassages', () => prisma.biblePassage.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('pointLedger', () => prisma.pointLedger.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('transferCodes', () => prisma.transferCode.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('promoCodes', () => prisma.promoCode.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('promoRedemptions', () => prisma.promoRedemption.findMany({ orderBy: { redeemedAt: 'asc' } })),
    safeQuery('prayerRequests', () => prisma.prayerRequest.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('dailyPrayers', () => prisma.dailyPrayer.findMany({ orderBy: { dateId: 'asc' } })),
    safeQuery('appBranding', () => prisma.appBranding.findMany()),
    safeQuery('collectionClaims', () => prisma.collectionClaim.findMany({ orderBy: { claimedAt: 'asc' } })),
    safeQuery('userChapterProgress', () => prisma.userChapterProgress.findMany()),
    safeQuery('devotionalCompletions', () => prisma.devotionalCompletion.findMany({ orderBy: { completedAt: 'asc' } })),
    safeQuery('streakSnapshots', () => prisma.streakSnapshot.findMany({ orderBy: { snapshotDate: 'asc' } })),
    safeQuery('supportTickets', () => prisma.supportTicket.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('supportTicketEvents', () => prisma.supportTicketEvent.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('giftDrops', () => prisma.giftDrop.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('userGifts', () => prisma.userGift.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('biblicalCardInventory', () => prisma.biblicalCardInventory.findMany({ orderBy: { acquiredAt: 'asc' } })),
    safeQuery('collectionCardRewards', () => prisma.collectionCardReward.findMany({ orderBy: { claimedAt: 'asc' } })),
    safeQuery('adminAuditLogs', () => prisma.adminAuditLog.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('testimonies', () => prisma.testimony.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('testimonyLikes', () => prisma.testimonyLike.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('devotionalComments', () => prisma.devotionalComment.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('devotionalCommentLikes', () => prisma.devotionalCommentLike.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('giftTransactions', () => prisma.giftTransaction.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('giftNotifications', () => prisma.giftNotification.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('cardTrades', () => prisma.cardTrade.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('appEvents', () => prisma.appEvent.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('duelMatches', () => prisma.duelMatch.findMany({ orderBy: { createdAt: 'asc' } })),
    safeQuery('duelQueues', () => prisma.duelQueue.findMany({ orderBy: { joinedAt: 'asc' } })),
    safeQuery('duelRoundAnswers', () => prisma.duelRoundAnswer.findMany({ orderBy: { answeredAt: 'asc' } })),
  ]);

  const output = {
    exportedAt: new Date().toISOString(),
    exportedFrom: 'dev',
    summary: {
      devotionals: devotionals.length,
      users: users.length,
      userSessions: userSessions.length,
      userSupports: userSupports.length,
      storeItems: storeItems.length,
      seasons: seasons.length,
      userInventory: userInventory.length,
      weeklyChallenges: weeklyChallenges.length,
      weeklyProgress: weeklyProgress.length,
      userFavorites: userFavorites.length,
      biblePassages: biblePassages.length,
      pointLedger: pointLedger.length,
      transferCodes: transferCodes.length,
      promoCodes: promoCodes.length,
      promoRedemptions: promoRedemptions.length,
      prayerRequests: prayerRequests.length,
      dailyPrayers: dailyPrayers.length,
      appBranding: appBranding.length,
      collectionClaims: collectionClaims.length,
      userChapterProgress: userChapterProgress.length,
      devotionalCompletions: devotionalCompletions.length,
      streakSnapshots: streakSnapshots.length,
      supportTickets: supportTickets.length,
      supportTicketEvents: supportTicketEvents.length,
      giftDrops: giftDrops.length,
      userGifts: userGifts.length,
      biblicalCardInventory: biblicalCardInventory.length,
      collectionCardRewards: collectionCardRewards.length,
      adminAuditLogs: adminAuditLogs.length,
      testimonies: testimonies.length,
      testimonyLikes: testimonyLikes.length,
      devotionalComments: devotionalComments.length,
      devotionalCommentLikes: devotionalCommentLikes.length,
      giftTransactions: giftTransactions.length,
      giftNotifications: giftNotifications.length,
      cardTrades: cardTrades.length,
      appEvents: appEvents.length,
      duelMatches: duelMatches.length,
      duelQueues: duelQueues.length,
      duelRoundAnswers: duelRoundAnswers.length,
    },
    data: {
      devotionals,
      users,
      userSessions,
      userSupports,
      storeItems,
      seasons,
      userInventory,
      weeklyChallenges,
      weeklyProgress,
      userFavorites,
      biblePassages,
      pointLedger,
      transferCodes,
      promoCodes,
      promoRedemptions,
      prayerRequests,
      dailyPrayers,
      appBranding,
      collectionClaims,
      userChapterProgress,
      devotionalCompletions,
      streakSnapshots,
      supportTickets,
      supportTicketEvents,
      giftDrops,
      userGifts,
      biblicalCardInventory,
      collectionCardRewards,
      adminAuditLogs,
      testimonies,
      testimonyLikes,
      devotionalComments,
      devotionalCommentLikes,
      giftTransactions,
      giftNotifications,
      cardTrades,
      appEvents,
      duelMatches,
      duelQueues,
      duelRoundAnswers,
    },
  };

  const outDir = path.join(import.meta.dir, '../migration');
  mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'full-export.json');

  writeFileSync(outFile, JSON.stringify(output, null, 2), 'utf-8');

  console.log('\n✅ Export completo');
  console.log(`   Archivo: ${outFile}`);
  console.log('\n📊 Registros exportados:');
  for (const [table, count] of Object.entries(output.summary)) {
    if ((count as number) > 0) {
      console.log(`   ${table.padEnd(25)} ${count}`);
    }
  }

  await prisma.$disconnect();
}

main().catch(e => {
  console.error(e);
  process.exit(1);
});
