'use strict';

const { temBanco, query } = require('../db/pool');
const memoria = require('./memoria');
const { gravarAfiliado, gravarSenha, emailNorm } = require('../afiliados/store');
const { hashSenha } = require('../auth/senha');

function catalogoBase() {
  const funis = [
    {
      id: 'whatsapp-en',
      slug: 'whatsapp-en',
      nome: 'WhatsApp Inglês',
      canal: 'whatsapp',
      idioma: 'en',
      dominio: process.env.DOMINIO_WHATSAPP_EN || '',
      caminho_entrada: '/whatsapp-en/light/phone.html',
      pixel_id: process.env.PIXEL_WHATSAPP_EN || '',
      capi_token_env: 'CAPI_TOKEN_WHATSAPP_EN',
      ativo: true,
    },
    {
      id: 'instagram-en',
      slug: 'instagram-en',
      nome: 'Instagram Inglês',
      canal: 'instagram',
      idioma: 'en',
      dominio: process.env.DOMINIO_INSTAGRAM_EN || '',
      caminho_entrada: '/instagram-en/index.html',
      pixel_id: process.env.PIXEL_INSTAGRAM_EN || '',
      capi_token_env: 'CAPI_TOKEN_INSTAGRAM_EN',
      ativo: true,
    },
    {
      id: 'vireon-en',
      slug: 'vireon-en',
      nome: 'Vireon Inglês',
      canal: 'vireon',
      idioma: 'en',
      dominio: process.env.DOMINIO_VIREON_EN || '',
      caminho_entrada: '/vireon-en/index.html',
      pixel_id: process.env.PIXEL_VIREON_EN || '',
      capi_token_env: 'CAPI_TOKEN_VIREON_EN',
      ativo: true,
    },
    {
      id: 'cash-club-en',
      slug: 'cash-club-en',
      nome: 'Cash Club Inglês',
      canal: 'cashclub',
      idioma: 'en',
      dominio: process.env.DOMINIO_CASH_CLUB_EN || '',
      caminho_entrada: '/cash-club-en/pv11/index.html',
      pixel_id: process.env.PIXEL_CASH_CLUB_EN || '',
      capi_token_env: 'CAPI_TOKEN_CASH_CLUB_EN',
      ativo: true,
    },
    {
      id: 'cash-club-pt',
      slug: 'cash-club-pt',
      nome: 'Cash Club Português',
      canal: 'cashclub',
      idioma: 'pt',
      dominio: process.env.DOMINIO_CASH_CLUB_PT || '',
      caminho_entrada: '/cash-club-pt/pv11/index.html',
      pixel_id: process.env.PIXEL_CASH_CLUB_PT || process.env.PIXEL_CASH_CLUB_EN || '',
      capi_token_env: 'CAPI_TOKEN_CASH_CLUB_EN',
      ativo: true,
    },
    {
      id: 'lovetrack-gram-en',
      slug: 'instagram-en/gram',
      nome: 'LoveTrack Gram Inglês',
      canal: 'instagram',
      idioma: 'en',
      dominio: process.env.DOMINIO_LOVETRACK_GRAM_EN || '',
      caminho_entrada: '/instagram-en/gram/index.html',
      pixel_id: process.env.PIXEL_LOVETRACK_GRAM_EN || '',
      capi_token_env: 'CAPI_TOKEN_LOVETRACK_GRAM_EN',
      ativo: true,
    },
    {
      id: 'credits-en',
      slug: 'credits',
      nome: 'Console Boost Inglês',
      canal: 'credits',
      idioma: 'en',
      dominio: process.env.DOMINIO_CREDITS_EN || '',
      caminho_entrada: '/credits/upsell/cu1/index.html',
      pixel_id: process.env.PIXEL_CREDITS_EN || '',
      capi_token_env: 'CAPI_TOKEN_CREDITS_EN',
      ativo: true,
    },
    {
      id: 'lovetrack-zap-en',
      slug: 'whatsapp-en/zap',
      nome: 'LoveTrack Zap Inglês',
      canal: 'whatsapp',
      idioma: 'en',
      dominio: process.env.DOMINIO_LOVETRACK_ZAP_EN || '',
      caminho_entrada: '/whatsapp-en/zap/index.html',
      pixel_id: process.env.PIXEL_LOVETRACK_ZAP_EN || '',
      capi_token_env: 'CAPI_TOKEN_LOVETRACK_ZAP_EN',
      ativo: true,
    },
  ];

  const produtos = [
    {
      id: 'whatsapp-en-basic',
      funil_id: 'whatsapp-en',
      codigo_perfectpay: 'PPU38CQIJ6Q',
      checkout_codigo: 'PPU38CQIJ6Q',
      checkout_url: 'https://go.centerpag.com/PPU38CQIJ6Q?upsell=true',
      tipo: 'front',
      plano: 'basic',
      nome: 'WhatsApp EN 37',
      preco: 37,
      moeda: 'USD',
    },
    {
      id: 'whatsapp-en-complete',
      funil_id: 'whatsapp-en',
      codigo_perfectpay: 'PPU38CQIJ6R',
      checkout_codigo: 'PPU38CQIJ6R',
      checkout_url: 'https://go.centerpag.com/PPU38CQIJ6R?upsell=true',
      tipo: 'front',
      plano: 'complete',
      nome: 'WhatsApp EN 47',
      preco: 47,
      moeda: 'USD',
    },
    {
      id: 'whatsapp-en-17',
      funil_id: 'whatsapp-en',
      codigo_perfectpay: 'PPU38CQIJ6N',
      checkout_codigo: 'PPU38CQIJ6N',
      checkout_url: 'https://go.centerpag.com/PPU38CQIJ6N?upsell=true',
      tipo: 'front',
      plano: 'front17',
      nome: 'WhatsApp EN 17',
      preco: 17,
      moeda: 'USD',
    },
    {
      id: 'whatsapp-en-27',
      funil_id: 'whatsapp-en',
      codigo_perfectpay: 'PPU38CQIJ6P',
      checkout_codigo: 'PPU38CQIJ6P',
      checkout_url: 'https://go.centerpag.com/PPU38CQIJ6P?upsell=true',
      tipo: 'front',
      plano: 'front27',
      nome: 'WhatsApp EN 27',
      preco: 27,
      moeda: 'USD',
    },
    {
      id: 'instagram-en-complete',
      funil_id: 'instagram-en',
      codigo_perfectpay: 'PPU38CQIJ6L',
      checkout_codigo: 'PPU38CQIJ6L',
      checkout_url: 'https://go.centerpag.com/PPU38CQIJ6L?upsell=true',
      tipo: 'front',
      plano: 'complete',
      nome: 'Instagram EN 47',
      preco: 47,
      moeda: 'USD',
    },
    {
      id: 'instagram-en-basic',
      funil_id: 'instagram-en',
      codigo_perfectpay: 'PPU38CQIJ6K',
      checkout_codigo: 'PPU38CQIJ6K',
      checkout_url: 'https://go.centerpag.com/PPU38CQIJ6K?upsell=true',
      tipo: 'front',
      plano: 'basic',
      nome: 'Instagram EN 37',
      preco: 37,
      moeda: 'USD',
    },
    {
      id: 'instagram-en-17',
      funil_id: 'instagram-en',
      codigo_perfectpay: 'PPU38CQIJ6I',
      checkout_codigo: 'PPU38CQIJ6I',
      checkout_url: 'https://go.centerpag.com/PPU38CQIJ6I?upsell=true',
      tipo: 'front',
      plano: 'front17',
      nome: 'Instagram EN 17',
      preco: 17,
      moeda: 'USD',
    },
    {
      id: 'instagram-en-27',
      funil_id: 'instagram-en',
      codigo_perfectpay: 'PPU38CQIJ6J',
      checkout_codigo: 'PPU38CQIJ6J',
      checkout_url: 'https://go.centerpag.com/PPU38CQIJ6J?upsell=true',
      tipo: 'front',
      plano: 'front27',
      nome: 'Instagram EN 27',
      preco: 27,
      moeda: 'USD',
    },
    {
      id: 'whatsapp-en-up1',
      funil_id: 'whatsapp-en',
      codigo_perfectpay: 'PPU38CQIE95',
      checkout_codigo: 'PPU38CQIE95',
      checkout_url: 'https://go.centerpag.com/PPU38CQIE95?upsell=true',
      tipo: 'upsell',
      plano: 'up1',
      nome: 'WhatsApp EN Upsell 1',
      preco: 79.3,
      moeda: 'USD',
    },
    {
      id: 'instagram-en-backredirect',
      funil_id: 'instagram-en',
      codigo_perfectpay: 'PPU38CQIEBA',
      checkout_codigo: 'PPU38CQIEBA',
      checkout_url: 'https://go.centerpag.com/PPU38CQIEBA?upsell=true',
      tipo: 'front',
      plano: 'backredirect',
      nome: 'Instagram EN Backredirect',
      preco: 39,
      moeda: 'USD',
    },
    {
      id: 'instagram-en-up1',
      funil_id: 'instagram-en',
      codigo_perfectpay: 'PPU38CQIEBD',
      checkout_codigo: 'PPU38CQIEBD',
      checkout_url: 'https://go.centerpag.com/PPU38CQIEBD?upsell=true',
      tipo: 'upsell',
      plano: 'up1',
      nome: 'Instagram EN Upsell 1',
      preco: 85.25,
      moeda: 'USD',
    },
    {
      id: 'vireon-en-complete',
      funil_id: 'vireon-en',
      codigo_perfectpay: 'PPU38CQHQEA',
      checkout_codigo: 'PPU38CQHQEA',
      checkout_url: 'https://go.centerpag.com/PPU38CQHQEA?upsell=true',
      tipo: 'front',
      plano: 'complete',
      nome: 'Vireon EN Complete',
      preco: 23,
      moeda: 'USD',
    },
    {
      id: 'vireon-en-essential',
      funil_id: 'vireon-en',
      codigo_perfectpay: 'PPU38CQHQEG',
      checkout_codigo: 'PPU38CQHQEG',
      checkout_url: 'https://go.centerpag.com/PPU38CQHQEG?upsell=true',
      tipo: 'front',
      plano: 'essential',
      nome: 'Vireon EN Essential',
      preco: 14.9,
      moeda: 'USD',
    },
    {
      id: 'vireon-en-discount',
      funil_id: 'vireon-en',
      codigo_perfectpay: 'PPU38CQHH9E',
      checkout_codigo: 'PPU38CQHH9E',
      checkout_url: 'https://go.centerpag.com/PPU38CQHH9E?upsell=true',
      tipo: 'front',
      plano: 'discount',
      nome: 'Vireon EN Discount',
      preco: 11.9,
      moeda: 'USD',
    },
    {
      id: 'vireon-en-up1',
      funil_id: 'vireon-en',
      codigo_perfectpay: 'PPU38CQHQE5',
      checkout_codigo: 'PPU38CQHQE5',
      checkout_url: 'https://go.centerpag.com/PPU38CQHQE5?upsell=true',
      tipo: 'upsell',
      plano: 'up1',
      nome: 'Vireon EN Upsell 1',
      preco: 47,
      moeda: 'USD',
    },
    {
      id: 'vireon-en-up2',
      funil_id: 'vireon-en',
      codigo_perfectpay: 'PPU38CQHQE2',
      checkout_codigo: 'PPU38CQHQE2',
      checkout_url: 'https://go.centerpag.com/PPU38CQHQE2?upsell=true',
      tipo: 'upsell',
      plano: 'up2',
      nome: 'Vireon EN Upsell 2',
      preco: 64.49,
      moeda: 'USD',
    },
    {
      id: 'vireon-en-up3',
      funil_id: 'vireon-en',
      codigo_perfectpay: 'PPU38CQHQEK',
      checkout_codigo: 'PPU38CQHQEK',
      checkout_url: 'https://go.centerpag.com/PPU38CQHQEK?upsell=true',
      tipo: 'upsell',
      plano: 'up3',
      nome: 'Vireon EN Upsell 3',
      preco: 60.31,
      moeda: 'USD',
    },
    {
      id: 'cash-club-en-front',
      funil_id: 'cash-club-en',
      codigo_perfectpay: 'PPU38CQIEA9',
      checkout_codigo: 'PPU38CQIEA9',
      checkout_url: 'https://go.centerpag.com/PPU38CQIEA9?upsell=true',
      tipo: 'front',
      plano: 'complete',
      nome: 'Cash Club EN Front',
      preco: 29.9,
      moeda: 'USD',
    },
    {
      id: 'cash-club-en-up1',
      funil_id: 'cash-club-en',
      codigo_perfectpay: 'PPU38CQIEAL',
      checkout_codigo: 'PPU38CQIEAL',
      checkout_url: 'https://go.centerpag.com/PPU38CQIEAL?upsell=true',
      tipo: 'upsell',
      plano: 'up1',
      nome: 'Cash Club EN Upsell 1',
      preco: 37,
      moeda: 'USD',
    },
    {
      id: 'cash-club-en-up2',
      funil_id: 'cash-club-en',
      codigo_perfectpay: 'PPU38CQIEAP',
      checkout_codigo: 'PPU38CQIEAP',
      checkout_url: 'https://go.centerpag.com/PPU38CQIEAP?upsell=true',
      tipo: 'upsell',
      plano: 'up2',
      nome: 'Cash Club EN Upsell 2',
      preco: 24.9,
      moeda: 'USD',
    },
    {
      id: 'cash-club-en-up3',
      funil_id: 'cash-club-en',
      codigo_perfectpay: 'PPU38CQIEAS',
      checkout_codigo: 'PPU38CQIEAS',
      checkout_url: 'https://go.centerpag.com/PPU38CQIEAS?upsell=true',
      tipo: 'upsell',
      plano: 'up3',
      nome: 'Cash Club EN Upsell 3',
      preco: 27,
      moeda: 'USD',
    },
    {
      id: 'cash-club-en-vip',
      funil_id: 'cash-club-en',
      codigo_perfectpay: 'PPU38CQIFIM',
      checkout_codigo: 'PPU38CQIFIM',
      checkout_url: 'https://go.centerpag.com/PPU38CQIFIM?upsell=true',
      tipo: 'upsell',
      plano: 'vip',
      nome: 'Cash Club EN VIP',
      preco: 67,
      moeda: 'USD',
    },
    {
      id: 'cash-club-pt-front',
      funil_id: 'cash-club-pt',
      codigo_perfectpay: 'PPPBFSJS',
      checkout_codigo: 'PPU38CQIEA9',
      checkout_url: 'https://go.centerpag.com/PPU38CQIEA9?upsell=true',
      tipo: 'front',
      plano: 'complete',
      nome: 'Cash Club PT Front',
      preco: 29.9,
      moeda: 'USD',
    },
    {
      id: 'cash-club-pt-up1',
      funil_id: 'cash-club-pt',
      codigo_perfectpay: 'PPPBFSJT',
      checkout_codigo: 'PPU38CQIEAL',
      checkout_url: 'https://go.centerpag.com/PPU38CQIEAL?upsell=true',
      tipo: 'upsell',
      plano: 'up1',
      nome: 'Cash Club PT Upsell 1',
      preco: 37,
      moeda: 'USD',
    },
    {
      id: 'cash-club-pt-up2',
      funil_id: 'cash-club-pt',
      codigo_perfectpay: 'PPPBFSK0',
      checkout_codigo: 'PPU38CQIEAP',
      checkout_url: 'https://go.centerpag.com/PPU38CQIEAP?upsell=true',
      tipo: 'upsell',
      plano: 'up2',
      nome: 'Cash Club PT Upsell 2',
      preco: 24.9,
      moeda: 'USD',
    },
    {
      id: 'cash-club-pt-up3',
      funil_id: 'cash-club-pt',
      codigo_perfectpay: 'PPPBFSK1',
      checkout_codigo: 'PPU38CQIEAS',
      checkout_url: 'https://go.centerpag.com/PPU38CQIEAS?upsell=true',
      tipo: 'upsell',
      plano: 'up3',
      nome: 'Cash Club PT Upsell 3',
      preco: 27,
      moeda: 'USD',
    },
    {
      id: 'cash-club-pt-vip',
      funil_id: 'cash-club-pt',
      codigo_perfectpay: 'PPU38CQIFIM',
      checkout_codigo: 'PPU38CQIFIM',
      checkout_url: 'https://go.centerpag.com/PPU38CQIFIM?upsell=true',
      tipo: 'upsell',
      plano: 'vip',
      nome: 'Cash Club PT VIP',
      preco: 67,
      moeda: 'USD',
    },
    {
      id: 'lovetrack-gram-en-basic',
      funil_id: 'lovetrack-gram-en',
      codigo_perfectpay: 'PPU38CQIJ6L',
      checkout_codigo: 'PPU38CQIJ6L',
      checkout_url: 'https://go.centerpag.com/PPU38CQIJ6L?upsell=true',
      tipo: 'front',
      plano: 'basic',
      nome: 'LoveTrack Gram EN',
      preco: 47,
      moeda: 'USD',
    },
    {
      id: 'lovetrack-gram-en-full',
      funil_id: 'lovetrack-gram-en',
      codigo_perfectpay: 'PPU38CQIKC2',
      checkout_codigo: 'PPU38CQIKC2',
      checkout_url: 'https://go.centerpag.com/PPU38CQIKC2?upsell=true',
      tipo: 'front',
      plano: 'full',
      nome: 'LoveTrack Gram EN Complete',
      preco: 67,
      moeda: 'USD',
    },
    {
      id: 'lovetrack-gram-en-backredirect',
      funil_id: 'lovetrack-gram-en',
      codigo_perfectpay: 'PPU38CQIEBA',
      checkout_codigo: 'PPU38CQIEBA',
      checkout_url: 'https://go.centerpag.com/PPU38CQIEBA?upsell=true',
      tipo: 'front',
      plano: 'backredirect',
      nome: 'LoveTrack Gram EN Backredirect',
      preco: 39,
      moeda: 'USD',
    },
    {
      id: 'lovetrack-gram-en-up1',
      funil_id: 'lovetrack-gram-en',
      codigo_perfectpay: 'PPU38CQIEBD',
      checkout_codigo: 'PPU38CQIEBD',
      checkout_url: 'https://go.centerpag.com/PPU38CQIEBD?upsell=true',
      tipo: 'upsell',
      plano: 'up1',
      nome: 'LoveTrack Gram EN Upsell 1',
      preco: 85.25,
      moeda: 'USD',
    },
    {
      id: 'lovetrack-zap-en-complete',
      funil_id: 'lovetrack-zap-en',
      codigo_perfectpay: 'PPU38CQIJ6R',
      checkout_codigo: 'PPU38CQIJ6R',
      checkout_url: 'https://go.centerpag.com/PPU38CQIJ6R?upsell=true',
      tipo: 'front',
      plano: 'complete',
      nome: 'LoveTrack Zap EN',
      preco: 47,
      moeda: 'USD',
    },
    {
      id: 'lovetrack-zap-en-full',
      funil_id: 'lovetrack-zap-en',
      codigo_perfectpay: 'PPU38CQIN99',
      checkout_codigo: 'PPU38CQIN99',
      checkout_url: 'https://go.centerpag.com/PPU38CQIN99?upsell=true',
      tipo: 'front',
      plano: 'full',
      nome: 'LoveTrack Zap EN Complete',
      preco: 67,
      moeda: 'USD',
    },
    {
      id: 'lovetrack-zap-en-backredirect',
      funil_id: 'lovetrack-zap-en',
      codigo_perfectpay: 'PPU38CQIJ6Q',
      checkout_codigo: 'PPU38CQIJ6Q',
      checkout_url: 'https://go.centerpag.com/PPU38CQIJ6Q?upsell=true',
      tipo: 'front',
      plano: 'backredirect',
      nome: 'LoveTrack Zap EN Backredirect',
      preco: 37,
      moeda: 'USD',
    },
    {
      id: 'lovetrack-zap-en-up1',
      funil_id: 'lovetrack-zap-en',
      codigo_perfectpay: 'PPU38CQIE95',
      checkout_codigo: 'PPU38CQIE95',
      checkout_url: 'https://go.centerpag.com/PPU38CQIE95?upsell=true',
      tipo: 'upsell',
      plano: 'up1',
      nome: 'LoveTrack Zap EN Upsell 1',
      preco: 79.3,
      moeda: 'USD',
    },
    {
      id: 'credits-en-front',
      funil_id: 'credits-en',
      codigo_perfectpay: 'PPU38CQIKR0',
      checkout_codigo: 'PPU38CQIKR0',
      checkout_url: 'https://go.centerpag.com/PPU38CQIKR0?upsell=true',
      tipo: 'front',
      plano: 'complete',
      nome: 'LoveTrack - Credit 32.90',
      preco: 32.9,
      moeda: 'USD',
    },
    {
      id: 'credits-en-cu1',
      funil_id: 'credits-en',
      codigo_perfectpay: 'PPU38CQIE9S',
      checkout_codigo: 'PPU38CQIE9S',
      checkout_url: 'https://go.centerpag.com/PPU38CQIE9S?upsell=true',
      tipo: 'upsell',
      plano: 'cu1',
      nome: 'LoveTrack - Credits Up1',
      preco: 69.7,
      moeda: 'USD',
    },
    {
      id: 'credits-en-cu2',
      funil_id: 'credits-en',
      codigo_perfectpay: 'PPU38CQIKR3',
      checkout_codigo: 'PPU38CQIKR3',
      checkout_url: 'https://go.centerpag.com/PPU38CQIKR3?upsell=true',
      tipo: 'upsell',
      plano: 'cu2',
      nome: 'LoveTrack - Credit 49.90',
      preco: 49.9,
      moeda: 'USD',
    },
    {
      id: 'credits-en-cu3',
      funil_id: 'credits-en',
      codigo_perfectpay: 'PPU38CQIKR7',
      checkout_codigo: 'PPU38CQIKR7',
      checkout_url: 'https://go.centerpag.com/PPU38CQIKR7?upsell=true',
      tipo: 'upsell',
      plano: 'cu3',
      nome: 'LoveTrack - Credit 99.90',
      preco: 99.9,
      moeda: 'USD',
    },
  ];

  const aliasesPerfectPay = {
    'whatsapp-en-complete': { codigo_perfectpay: 'PPPBFSJO', plano_perfectpay: 'PPLQQR8J2' },
    'whatsapp-en-up1': { codigo_perfectpay: 'PPPBFSJP', plano_perfectpay: 'PPLQQR8J7' },
    'instagram-en-complete': { codigo_perfectpay: 'PPPBFSK2', plano_perfectpay: 'PPLQQRAHO' },
    'instagram-en-backredirect': { codigo_perfectpay: 'PPPBFSK2', plano_perfectpay: 'PPLQQR8KQ' },
    'instagram-en-up1': { codigo_perfectpay: 'PPPBFSK3', plano_perfectpay: 'PPLQQR8KS' },
    'cash-club-en-front': { codigo_perfectpay: 'PPPBFSJS', plano_perfectpay: 'PPLQQR8K0' },
    'cash-club-en-up1': { codigo_perfectpay: 'PPPBFSJT', plano_perfectpay: 'PPLQQR8KB' },
    'cash-club-en-up2': { codigo_perfectpay: 'PPPBFSK0', plano_perfectpay: 'PPLQQR8KE' },
    'cash-club-en-up3': { codigo_perfectpay: 'PPPBFSK1', plano_perfectpay: 'PPLQQR8KG' },
    'cash-club-pt-front': { plano_perfectpay: 'PPLQQR8K0' },
    'cash-club-pt-up1': { plano_perfectpay: 'PPLQQR8KB' },
    'cash-club-pt-up2': { plano_perfectpay: 'PPLQQR8KE' },
    'cash-club-pt-up3': { plano_perfectpay: 'PPLQQR8KG' },
    'lovetrack-gram-en-basic': { codigo_perfectpay: 'PPPBFSK2', plano_perfectpay: 'PPLQQRAHO' },
    'lovetrack-gram-en-backredirect': { codigo_perfectpay: 'PPPBFSK2', plano_perfectpay: 'PPLQQR8KQ' },
    'lovetrack-gram-en-up1': { codigo_perfectpay: 'PPPBFSK3', plano_perfectpay: 'PPLQQR8KS' },
    'lovetrack-zap-en-complete': { codigo_perfectpay: 'PPPBFSJO', plano_perfectpay: 'PPLQQR8J2' },
    'lovetrack-zap-en-up1': { codigo_perfectpay: 'PPPBFSJP', plano_perfectpay: 'PPLQQR8J7' },
    // LoveTrack - Credits (recorrente, 01/2027): os checkouts IKR0/IKR3/IKR7
    // são os mesmos planos [R] 1050/2700/9000; o postback traz plan.code PPL…
    'credits-en-front': { plano_perfectpay: 'PPLQQRBAI' },
    'credits-en-cu1': { plano_perfectpay: 'PPLQQR8JS' },
    'credits-en-cu2': { plano_perfectpay: 'PPLQQRBAL' },
    'credits-en-cu3': { plano_perfectpay: 'PPLQQRBAP' },
  };
  produtos.forEach((p) => {
    const alias = aliasesPerfectPay[p.id];
    if (alias) Object.assign(p, alias);
  });

  return { funis, produtos };
}

async function semearCatalogo() {
  const { funis, produtos } = catalogoBase();
  if (!temBanco()) {
    funis.forEach((f) => {
      const atual = memoria.funis.get(f.id);
      if (atual && atual.editado_admin) return;
      memoria.funis.set(f.id, { ...(atual || {}), ...f, editado_admin: Boolean(atual && atual.editado_admin) });
    });
    const idsSeed = new Set(produtos.map((p) => p.id));
    produtos.forEach((p) => {
      const atual = memoria.produtos.get(p.id);
      if (atual && atual.editado_admin) return;
      memoria.produtos.set(p.id, { ...(atual || {}), ...p, ativo: true, editado_admin: Boolean(atual && atual.editado_admin) });
    });
    for (const [id, atual] of memoria.produtos) {
      if (!idsSeed.has(id) && !(atual && atual.editado_admin)) memoria.produtos.delete(id);
    }
    await semearAfiliadoLocal();
    await semearAdminLocal();
    await semearMembroCashClubLocal();
    return;
  }

  for (const f of funis) {
    await query(
      `INSERT INTO funis (id, slug, nome, canal, idioma, dominio, caminho_entrada, pixel_id, capi_token_env, ativo)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10)
       ON CONFLICT (id) DO UPDATE SET
         nome = CASE WHEN funis.editado_admin THEN funis.nome ELSE EXCLUDED.nome END,
         dominio = CASE WHEN funis.editado_admin THEN funis.dominio ELSE COALESCE(NULLIF(EXCLUDED.dominio, ''), funis.dominio) END,
         caminho_entrada = CASE WHEN funis.editado_admin THEN funis.caminho_entrada ELSE EXCLUDED.caminho_entrada END,
         pixel_id = CASE WHEN funis.editado_admin THEN funis.pixel_id ELSE COALESCE(NULLIF(EXCLUDED.pixel_id, ''), funis.pixel_id) END,
         capi_token_env = CASE WHEN funis.editado_admin THEN funis.capi_token_env ELSE EXCLUDED.capi_token_env END,
         ativo = CASE WHEN funis.editado_admin THEN funis.ativo ELSE EXCLUDED.ativo END,
         atualizado_em = NOW()`,
      [f.id, f.slug, f.nome, f.canal, f.idioma, f.dominio || null, f.caminho_entrada, f.pixel_id || null, f.capi_token_env, f.ativo]
    );
  }

  for (const p of produtos) {
    await query(
      `UPDATE produtos
       SET checkout_codigo = checkout_codigo || '-migrado-' || id,
           codigo_perfectpay = CASE
             WHEN UPPER(codigo_perfectpay) = UPPER($2) THEN codigo_perfectpay || '-migrado-' || id
             ELSE codigo_perfectpay
           END
       WHERE funil_id = $1
         AND UPPER(checkout_codigo) = UPPER($2)
         AND id <> $3
         AND editado_admin IS NOT TRUE`,
      [p.funil_id, p.checkout_codigo, p.id]
    );
  }

  for (const p of produtos) {
    await query(
      `INSERT INTO produtos (id, funil_id, codigo_perfectpay, checkout_codigo, checkout_url, tipo, plano, nome, preco, moeda, ativo, plano_perfectpay)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10, TRUE, $11)
       ON CONFLICT (id) DO UPDATE SET
         codigo_perfectpay = CASE WHEN produtos.editado_admin THEN produtos.codigo_perfectpay ELSE EXCLUDED.codigo_perfectpay END,
         checkout_codigo = CASE WHEN produtos.editado_admin THEN produtos.checkout_codigo ELSE EXCLUDED.checkout_codigo END,
         checkout_url = CASE WHEN produtos.editado_admin THEN produtos.checkout_url ELSE EXCLUDED.checkout_url END,
         tipo = CASE WHEN produtos.editado_admin THEN produtos.tipo ELSE EXCLUDED.tipo END,
         plano = CASE WHEN produtos.editado_admin THEN produtos.plano ELSE EXCLUDED.plano END,
         preco = CASE WHEN produtos.editado_admin THEN produtos.preco ELSE EXCLUDED.preco END,
         nome = CASE WHEN produtos.editado_admin THEN produtos.nome ELSE EXCLUDED.nome END,
         plano_perfectpay = CASE WHEN produtos.editado_admin THEN produtos.plano_perfectpay ELSE EXCLUDED.plano_perfectpay END,
         ativo = CASE WHEN produtos.editado_admin THEN produtos.ativo ELSE TRUE END`,
      [p.id, p.funil_id, p.codigo_perfectpay, p.checkout_codigo, p.checkout_url, p.tipo, p.plano, p.nome, p.preco, p.moeda, p.plano_perfectpay || null]
    );
  }

  const idsSeed = produtos.map((p) => p.id);
  await query(
    `UPDATE produtos SET ativo = FALSE
     WHERE editado_admin IS NOT TRUE
       AND NOT (id = ANY($1::text[]))`,
    [idsSeed]
  );

  await semearAfiliadoLocal();
  await semearAdminLocal();
  await semearMembroCashClubLocal();
}

async function semearAfiliadoLocal() {
  const email = process.env.AFILIADO_LOCAL_EMAIL;
  const wa = process.env.AFILIADO_LOCAL_PPA_WHATSAPP;
  const ig = process.env.AFILIADO_LOCAL_PPA_INSTAGRAM;
  const vr = process.env.AFILIADO_LOCAL_PPA_VIREON;
  const cc = process.env.AFILIADO_LOCAL_PPA_CASHCLUB;
  if (!email || (!wa && !ig && !vr && !cc)) return;
  if (wa) {
    await gravarAfiliado({
      email,
      nome: process.env.AFILIADO_LOCAL_NOME || 'Afiliado',
      codigo: wa,
      produtoId: 'whatsapp-en-complete',
    });
  }
  if (ig) {
    await gravarAfiliado({
      email,
      nome: process.env.AFILIADO_LOCAL_NOME || 'Afiliado',
      codigo: ig,
      produtoId: 'instagram-en-complete',
    });
  }
  if (vr) {
    await gravarAfiliado({
      email,
      nome: process.env.AFILIADO_LOCAL_NOME || 'Afiliado',
      codigo: vr,
      produtoId: 'vireon-en-complete',
    });
  }
  if (cc) {
    await gravarAfiliado({
      email,
      nome: process.env.AFILIADO_LOCAL_NOME || 'Afiliado',
      codigo: cc,
      produtoId: 'cash-club-en-front',
    });
  }
  if (process.env.AFILIADO_LOCAL_SENHA) {
    await gravarSenha(email, await hashSenha(process.env.AFILIADO_LOCAL_SENHA));
  }
}

async function semearMembroCashClubLocal() {
  const email = emailNorm(process.env.MEMBRO_CASHCLUB_LOCAL_EMAIL);
  if (!email) return;
  const { ativarMembro } = require('../membros/store');
  const venda = {
    transaction_id: 'LOCAL-CASHCLUB-TEST',
    status: 'approved',
    status_enum: '2',
    produto_codigo: 'PPPBFSJS',
    plano_codigo: 'PPLQQR8K0',
    valor: 29.9,
    moeda: 'USD',
    email_comprador: email,
    nome_comprador: 'Teste Local',
    telefone_comprador: null,
    affiliate_code: null,
    src: null,
    sck: null,
    funil_id: 'cash-club-en',
    raw_json: { local: true },
  };
  if (!temBanco()) {
    memoria.vendas.set(venda.transaction_id, {
      ...venda,
      criado_em: new Date().toISOString(),
      atualizado_em: new Date().toISOString(),
    });
  } else {
    await query(
      `INSERT INTO vendas (
          transaction_id, status, status_enum, produto_codigo, plano_codigo, valor, moeda,
          email_comprador, nome_comprador, telefone_comprador, affiliate_code, src, sck, funil_id, raw_json
       ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15)
       ON CONFLICT (transaction_id) DO UPDATE SET
          status = EXCLUDED.status,
          email_comprador = EXCLUDED.email_comprador,
          funil_id = EXCLUDED.funil_id,
          plano_codigo = EXCLUDED.plano_codigo,
          produto_codigo = EXCLUDED.produto_codigo,
          atualizado_em = NOW()`,
      [
        venda.transaction_id, venda.status, venda.status_enum, venda.produto_codigo, venda.plano_codigo,
        venda.valor, venda.moeda, venda.email_comprador, venda.nome_comprador, venda.telefone_comprador,
        venda.affiliate_code, venda.src, venda.sck, venda.funil_id, venda.raw_json,
      ]
    );
  }
  await ativarMembro({
    email,
    funilId: 'cash-club-en',
    nome: venda.nome_comprador,
    vendaId: venda.transaction_id,
  });
}

async function semearAdminLocal() {
  const email = emailNorm(process.env.ADMIN_EMAIL);
  const senha = process.env.ADMIN_SENHA;
  if (!email || !senha) return;
  const hash = await hashSenha(senha);
  if (!temBanco()) {
    if (!memoria.admins.has(email)) {
      memoria.admins.set(email, {
        email,
        nome: process.env.ADMIN_NOME || 'Admin',
        senha_hash: hash,
        ativo: true,
        criado_em: new Date().toISOString(),
      });
    }
    return;
  }
  await query(
    `INSERT INTO admins (email, nome, senha_hash, ativo)
     VALUES ($1, $2, $3, TRUE)
     ON CONFLICT (email) DO NOTHING`,
    [email, process.env.ADMIN_NOME || 'Admin', hash]
  );
}

module.exports = { catalogoBase, semearCatalogo };
