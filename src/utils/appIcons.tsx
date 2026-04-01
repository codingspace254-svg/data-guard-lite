import React from 'react';
import { Youtube, Facebook, Instagram, Twitter, MessageCircle, Chrome, Music, Video, Smartphone, Map, Mail, Camera, Gamepad2, ShoppingBag, Briefcase, Coffee } from 'lucide-react';

export function getAppIcon(appName: string) {
  const name = appName.toLowerCase();
  
  if (name.includes('youtube') || name.includes('yt')) return <Youtube className="w-5 h-5 text-red-500" />;
  if (name.includes('facebook') || name.includes('fb')) return <Facebook className="w-5 h-5 text-blue-600" />;
  if (name.includes('instagram') || name.includes('ig')) return <Instagram className="w-5 h-5 text-pink-600" />;
  if (name.includes('twitter') || name === 'x') return <Twitter className="w-5 h-5 text-zinc-800 dark:text-zinc-200" />;
  if (name.includes('whatsapp') || name.includes('message') || name.includes('chat') || name.includes('telegram') || name.includes('sms')) return <MessageCircle className="w-5 h-5 text-green-500" />;
  if (name.includes('chrome') || name.includes('browser') || name.includes('safari') || name.includes('firefox') || name.includes('opera')) return <Chrome className="w-5 h-5 text-blue-400" />;
  if (name.includes('spotify') || name.includes('music') || name.includes('podcast') || name.includes('audio')) return <Music className="w-5 h-5 text-emerald-500" />;
  if (name.includes('netflix') || name.includes('tiktok') || name.includes('video') || name.includes('hulu') || name.includes('prime')) return <Video className="w-5 h-5 text-purple-500" />;
  if (name.includes('map') || name.includes('uber') || name.includes('bolt') || name.includes('lyft') || name.includes('nav')) return <Map className="w-5 h-5 text-amber-500" />;
  if (name.includes('mail') || name.includes('gmail') || name.includes('outlook') || name.includes('yahoo')) return <Mail className="w-5 h-5 text-red-400" />;
  if (name.includes('snapchat') || name.includes('camera') || name.includes('photo')) return <Camera className="w-5 h-5 text-yellow-400" />;
  if (name.includes('game') || name.includes('pubg') || name.includes('cod') || name.includes('roblox') || name.includes('play')) return <Gamepad2 className="w-5 h-5 text-indigo-500" />;
  if (name.includes('shop') || name.includes('amazon') || name.includes('ebay') || name.includes('cart')) return <ShoppingBag className="w-5 h-5 text-orange-500" />;
  if (name.includes('work') || name.includes('slack') || name.includes('teams') || name.includes('zoom') || name.includes('meet')) return <Briefcase className="w-5 h-5 text-blue-500" />;
  if (name.includes('food') || name.includes('eat') || name.includes('delivery') || name.includes('doordash')) return <Coffee className="w-5 h-5 text-amber-600" />;
  
  return <Smartphone className="w-5 h-5 text-zinc-500" />;
}
