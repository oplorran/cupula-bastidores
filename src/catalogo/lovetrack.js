'use strict';

// Funis LoveTrack (Instagram/WhatsApp). O entregável é o LoveTrack Console.
const FUNIS = ['instagram-en', 'whatsapp-en', 'lovetrack-gram-en', 'lovetrack-zap-en'];

function ehLoveTrack(funilId) {
  return FUNIS.includes(String(funilId || ''));
}

module.exports = { FUNIS, ehLoveTrack };
