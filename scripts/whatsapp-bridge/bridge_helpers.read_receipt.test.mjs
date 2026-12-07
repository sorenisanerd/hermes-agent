/**
 * Unit tests for the read-receipt key the bridge hands back to the Python adapter.
 *
 * Regression: readReceiptKey carried the sender as ``participant`` on 1:1 chats. Baileys copies
 * ``participant`` onto the receipt stanza, WhatsApp treats the receipt as group-shaped and drops
 * it, and the conversation stays unread forever (blue ticks never appear). A DM key has no
 * participant of its own; only groups do.
 */

import { strict as assert } from 'node:assert';
import { test } from 'node:test';

import { extractBridgeEvent } from './bridge_helpers.js';

function textMsg(key) {
  return {
    key,
    pushName: 'Tester',
    messageTimestamp: 1796678000,
    message: { conversation: 'hello' },
  };
}

test('1:1 readReceiptKey omits participant', async () => {
  const event = await extractBridgeEvent({
    msg: textMsg({ remoteJid: '175771536629791@lid', id: 'ABC123', fromMe: false }),
    chatId: '175771536629791@lid',
    senderId: '4528287542@s.whatsapp.net',
    senderNumber: '4528287542',
  });
  assert.deepEqual(event.readReceiptKey, {
    remoteJid: '175771536629791@lid',
    id: 'ABC123',
    fromMe: false,
  });
});

test('group readReceiptKey keeps the participant', async () => {
  const event = await extractBridgeEvent({
    msg: textMsg({
      remoteJid: '120363001234567890@g.us',
      id: 'GRP123',
      participant: '4528287542@s.whatsapp.net',
      fromMe: false,
    }),
    chatId: '120363001234567890@g.us',
    senderId: '4528287542@s.whatsapp.net',
    senderNumber: '4528287542',
    isGroup: true,
  });
  assert.deepEqual(event.readReceiptKey, {
    remoteJid: '120363001234567890@g.us',
    id: 'GRP123',
    participant: '4528287542@s.whatsapp.net',
    fromMe: false,
  });
});
